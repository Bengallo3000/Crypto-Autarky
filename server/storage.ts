import {
  type Product, type InsertProduct, products,
  type Order, type InsertOrder, orders,
  type Wallet, type InsertWallet, wallets,
  type Page, type InsertPage, pages,
  type Design, settings,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, ilike } from "drizzle-orm";
import { randomUUID } from "crypto";

export interface IStorage {
  getProducts(): Promise<Product[]>;
  getProduct(id: string): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: string, product: Partial<InsertProduct>): Promise<Product | undefined>;
  deleteProduct(id: string): Promise<boolean>;

  getOrders(): Promise<Order[]>;
  getOrder(id: string): Promise<Order | undefined>;
  createOrder(order: InsertOrder): Promise<Order>;
  updateOrder(id: string, data: Partial<Order>): Promise<Order | undefined>;
  getRecentOrders(limit: number): Promise<Order[]>;

  getWallets(): Promise<Wallet[]>;
  getWallet(id: string): Promise<Wallet | undefined>;
  getWalletByCurrency(currency: string): Promise<Wallet | undefined>;
  createWallet(wallet: InsertWallet): Promise<Wallet>;
  updateWallet(id: string, wallet: Partial<InsertWallet>): Promise<Wallet | undefined>;
  deleteWallet(id: string): Promise<boolean>;

  getPages(): Promise<Page[]>;
  getPage(slug: string): Promise<Page | undefined>;
  upsertPage(slug: string, data: Omit<InsertPage, "slug">): Promise<Page>;
  deletePage(slug: string): Promise<boolean>;

  getDesign(): Promise<Design>;
  updateDesign(design: Partial<Design>): Promise<Design>;
}

const defaultDesign: Design = {
  logoUrl: "",
  headerBg: "#0088cc",
  headerText: "#ffffff",
  bodyBg: "#f0f0f0",
  bodyText: "#1c1e21",
  footerBg: "#ffffff",
  footerText: "#707579",
  primaryColor: "#0088cc",
  fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  popup: {
    isEnabled: false,
    title: "Notice",
    message: "Welcome!",
    bgColor: "#e6f2fa",
    textColor: "#0088cc",
  },
  isMaintenance: false,
  shopName: "Crypto Store",
  telegramBotToken: "",
  telegramChatId: "",
};

export class DatabaseStorage implements IStorage {
  async getProducts(): Promise<Product[]> {
    return db.select().from(products);
  }

  async getProduct(id: string): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product || undefined;
  }

  async createProduct(product: InsertProduct): Promise<Product> {
    const id = randomUUID();
    const [newProduct] = await db.insert(products).values({ ...product, id }).returning();
    return newProduct;
  }

  async updateProduct(id: string, data: Partial<InsertProduct>): Promise<Product | undefined> {
    const [updated] = await db.update(products).set(data).where(eq(products.id, id)).returning();
    return updated || undefined;
  }

  async deleteProduct(id: string): Promise<boolean> {
    const result = await db.delete(products).where(eq(products.id, id)).returning();
    return result.length > 0;
  }

  async getOrders(): Promise<Order[]> {
    return db.select().from(orders).orderBy(desc(orders.createdAt));
  }

  async getOrder(id: string): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order || undefined;
  }

  async createOrder(order: InsertOrder): Promise<Order> {
    const id = randomUUID();
    const [newOrder] = await db.insert(orders).values({
      ...order,
      id,
      createdAt: new Date().toISOString(),
    }).returning();
    return newOrder;
  }

  async updateOrder(id: string, data: Partial<Order>): Promise<Order | undefined> {
    const [updated] = await db.update(orders).set(data).where(eq(orders.id, id)).returning();
    return updated || undefined;
  }

  async getRecentOrders(limit: number): Promise<Order[]> {
    return db.select().from(orders).orderBy(desc(orders.createdAt)).limit(limit);
  }

  async getWallets(): Promise<Wallet[]> {
    return db.select().from(wallets);
  }

  async getWallet(id: string): Promise<Wallet | undefined> {
    const [wallet] = await db.select().from(wallets).where(eq(wallets.id, id));
    return wallet || undefined;
  }

  async getWalletByCurrency(currency: string): Promise<Wallet | undefined> {
    const [wallet] = await db.select().from(wallets).where(
      eq(wallets.currency, currency.toUpperCase())
    );
    return wallet && wallet.isActive ? wallet : undefined;
  }

  async createWallet(wallet: InsertWallet): Promise<Wallet> {
    const id = randomUUID();
    const normalizedWallet = {
      ...wallet,
      currency: wallet.currency.toUpperCase(),
      id,
    };
    const [newWallet] = await db.insert(wallets).values(normalizedWallet).returning();
    return newWallet;
  }

  async updateWallet(id: string, data: Partial<InsertWallet>): Promise<Wallet | undefined> {
    const normalizedData = data.currency 
      ? { ...data, currency: data.currency.toUpperCase() }
      : data;
    const [updated] = await db.update(wallets).set(normalizedData).where(eq(wallets.id, id)).returning();
    return updated || undefined;
  }

  async deleteWallet(id: string): Promise<boolean> {
    const result = await db.delete(wallets).where(eq(wallets.id, id)).returning();
    return result.length > 0;
  }

  async getPages(): Promise<Page[]> {
    return db.select().from(pages);
  }

  async getPage(slug: string): Promise<Page | undefined> {
    const [page] = await db.select().from(pages).where(eq(pages.slug, slug));
    return page || undefined;
  }

  async upsertPage(slug: string, data: Omit<InsertPage, "slug">): Promise<Page> {
    const existing = await this.getPage(slug);
    if (existing) {
      const [updated] = await db.update(pages).set(data).where(eq(pages.slug, slug)).returning();
      return updated;
    }
    const id = randomUUID();
    const [newPage] = await db.insert(pages).values({ id, slug, ...data }).returning();
    return newPage;
  }

  async deletePage(slug: string): Promise<boolean> {
    const result = await db.delete(pages).where(eq(pages.slug, slug)).returning();
    return result.length > 0;
  }

  async getDesign(): Promise<Design> {
    const [setting] = await db.select().from(settings).where(eq(settings.key, "design"));
    if (setting && setting.value) {
      return { ...defaultDesign, ...setting.value };
    }
    return defaultDesign;
  }

  async updateDesign(data: Partial<Design>): Promise<Design> {
    const current = await this.getDesign();
    const updated = { ...current, ...data };
    
    const [existing] = await db.select().from(settings).where(eq(settings.key, "design"));
    if (existing) {
      await db.update(settings).set({ value: updated }).where(eq(settings.key, "design"));
    } else {
      const id = randomUUID();
      await db.insert(settings).values({ id, key: "design", value: updated });
    }
    return updated;
  }
}

export const storage = new DatabaseStorage();

export async function seedDatabase() {
  const existingProducts = await db.select().from(products).limit(1);
  if (existingProducts.length > 0) {
    console.log("Database already seeded, skipping...");
    return;
  }

  console.log("Seeding database with initial data...");

  const sampleProducts: InsertProduct[] = [
    {
      name: "Hardware Wallet Pro",
      description: "Secure cold storage for your crypto assets. Military-grade encryption.",
      basePrice: 149.99,
      image: "",
      stock: 50,
      isActive: true,
    },
    {
      name: "Privacy Phone",
      description: "De-Googled smartphone with GrapheneOS. Maximum privacy protection.",
      basePrice: 599.00,
      image: "",
      stock: 25,
      isActive: true,
    },
    {
      name: "VPN Router",
      description: "Pre-configured router with built-in VPN. Protect your entire network.",
      basePrice: 199.99,
      image: "",
      stock: 30,
      isActive: true,
    },
    {
      name: "Faraday Bag",
      description: "Signal-blocking pouch for phones and cards. Military-grade shielding.",
      basePrice: 39.99,
      image: "",
      stock: 100,
      isActive: true,
    },
    {
      name: "Encrypted USB Drive",
      description: "256-bit AES hardware encryption. Self-destruct feature on wrong password.",
      basePrice: 79.99,
      image: "",
      stock: 75,
      isActive: true,
    },
    {
      name: "Privacy Screen Protector",
      description: "Anti-spy screen filter for laptops. 60-degree viewing angle restriction.",
      basePrice: 29.99,
      image: "",
      stock: 200,
      isActive: true,
    },
  ];

  for (const product of sampleProducts) {
    await db.insert(products).values({ ...product, id: randomUUID() });
  }

  const sampleWallets: InsertWallet[] = [
    {
      currency: "BTC",
      address: "bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh",
      label: "Main Bitcoin Wallet",
      isActive: true,
    },
    {
      currency: "ETH",
      address: "0x71C7656EC7ab88b098defB751B7401B5f6d8976F",
      label: "Main Ethereum Wallet",
      isActive: true,
    },
    {
      currency: "USDT",
      address: "0x71C7656EC7ab88b098defB751B7401B5f6d8976F",
      label: "USDT Wallet (ERC-20)",
      isActive: true,
    },
  ];

  for (const wallet of sampleWallets) {
    await db.insert(wallets).values({ ...wallet, id: randomUUID() });
  }

  const samplePages = [
    {
      slug: "terms",
      title: "Terms & Conditions",
      content: `<h2>General Terms</h2>
<p>By placing an order through our store, you agree to the following terms:</p>
<ul>
  <li>All sales are final. No refunds or exchanges.</li>
  <li>We ship worldwide. Shipping times vary by location.</li>
  <li>You are responsible for any customs duties or import taxes.</li>
  <li>We do not store or share your personal data beyond order fulfillment.</li>
</ul>
<h2>Crypto Payments</h2>
<p>We accept Bitcoin (BTC), Ethereum (ETH), and Tether (USDT). Payments must be sent to the exact address provided. Incorrect payments cannot be recovered.</p>`,
    },
    {
      slug: "faq",
      title: "Frequently Asked Questions",
      content: `<h3>How do I pay with crypto?</h3>
<p>After checkout, you'll receive a wallet address to send your payment. Once the transaction is confirmed on the blockchain, we'll process your order.</p>

<h3>How long does shipping take?</h3>
<p>Standard shipping takes 5-10 business days. Express shipping is available for select locations.</p>

<h3>Do you store my data?</h3>
<p>We only collect the minimum data needed to fulfill your order (email and shipping address). We never send marketing emails or share your information.</p>

<h3>What if my transaction is stuck?</h3>
<p>If your transaction is pending for more than 24 hours, please contact us with your order ID and transaction hash.</p>`,
    },
    {
      slug: "contact",
      title: "Contact Us",
      content: `<p>For order inquiries or support, please use the following methods:</p>

<h3>Email</h3>
<p>support@cryptoautarkystore.com</p>

<h3>Telegram</h3>
<p>@CryptoAutarkySupport</p>

<p><strong>Note:</strong> We typically respond within 24-48 hours. For urgent matters, Telegram is faster.</p>

<p>Please include your Order ID in all communications for faster resolution.</p>`,
    },
  ];

  for (const page of samplePages) {
    await db.insert(pages).values({ ...page, id: randomUUID() });
  }

  await db.insert(settings).values({
    id: randomUUID(),
    key: "design",
    value: defaultDesign,
  });

  console.log("Database seeded successfully!");
}

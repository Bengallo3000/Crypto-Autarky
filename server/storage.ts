import {
  type Product, type InsertProduct,
  type Order, type InsertOrder,
  type Wallet, type InsertWallet,
  type Page, type InsertPage,
  type Design,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Products
  getProducts(): Promise<Product[]>;
  getProduct(id: string): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: string, product: Partial<InsertProduct>): Promise<Product | undefined>;
  deleteProduct(id: string): Promise<boolean>;

  // Orders
  getOrders(): Promise<Order[]>;
  getOrder(id: string): Promise<Order | undefined>;
  createOrder(order: InsertOrder): Promise<Order>;
  updateOrder(id: string, data: Partial<Order>): Promise<Order | undefined>;
  getRecentOrders(limit: number): Promise<Order[]>;

  // Wallets
  getWallets(): Promise<Wallet[]>;
  getWallet(id: string): Promise<Wallet | undefined>;
  getWalletByCurrency(currency: string): Promise<Wallet | undefined>;
  createWallet(wallet: InsertWallet): Promise<Wallet>;
  updateWallet(id: string, wallet: Partial<InsertWallet>): Promise<Wallet | undefined>;
  deleteWallet(id: string): Promise<boolean>;

  // Pages
  getPages(): Promise<Page[]>;
  getPage(slug: string): Promise<Page | undefined>;
  upsertPage(slug: string, data: Omit<InsertPage, "slug">): Promise<Page>;
  deletePage(slug: string): Promise<boolean>;

  // Design
  getDesign(): Promise<Design>;
  updateDesign(design: Partial<Design>): Promise<Design>;
}

export class MemStorage implements IStorage {
  private products: Map<string, Product>;
  private orders: Map<string, Order>;
  private wallets: Map<string, Wallet>;
  private pages: Map<string, Page>;
  private design: Design;

  constructor() {
    this.products = new Map();
    this.orders = new Map();
    this.wallets = new Map();
    this.pages = new Map();
    this.design = {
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

    // Add sample products
    this.seedData();
  }

  private seedData() {
    // Sample products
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

    sampleProducts.forEach((product) => {
      const id = randomUUID();
      this.products.set(id, { ...product, id });
    });

    // Sample wallets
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

    sampleWallets.forEach((wallet) => {
      const id = randomUUID();
      this.wallets.set(id, { ...wallet, id });
    });

    // Sample pages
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

    samplePages.forEach((page) => {
      const id = randomUUID();
      this.pages.set(page.slug, { ...page, id });
    });
  }

  // Products
  async getProducts(): Promise<Product[]> {
    return Array.from(this.products.values());
  }

  async getProduct(id: string): Promise<Product | undefined> {
    return this.products.get(id);
  }

  async createProduct(product: InsertProduct): Promise<Product> {
    const id = randomUUID();
    const newProduct: Product = { ...product, id };
    this.products.set(id, newProduct);
    return newProduct;
  }

  async updateProduct(id: string, data: Partial<InsertProduct>): Promise<Product | undefined> {
    const product = this.products.get(id);
    if (!product) return undefined;
    const updated = { ...product, ...data };
    this.products.set(id, updated);
    return updated;
  }

  async deleteProduct(id: string): Promise<boolean> {
    return this.products.delete(id);
  }

  // Orders
  async getOrders(): Promise<Order[]> {
    return Array.from(this.orders.values()).sort((a, b) => {
      const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return dateB - dateA;
    });
  }

  async getOrder(id: string): Promise<Order | undefined> {
    return this.orders.get(id);
  }

  async createOrder(order: InsertOrder): Promise<Order> {
    const id = randomUUID();
    const newOrder: Order = {
      ...order,
      id,
      createdAt: new Date().toISOString(),
    };
    this.orders.set(id, newOrder);
    return newOrder;
  }

  async updateOrder(id: string, data: Partial<Order>): Promise<Order | undefined> {
    const order = this.orders.get(id);
    if (!order) return undefined;
    const updated = { ...order, ...data };
    this.orders.set(id, updated);
    return updated;
  }

  async getRecentOrders(limit: number): Promise<Order[]> {
    return (await this.getOrders()).slice(0, limit);
  }

  // Wallets
  async getWallets(): Promise<Wallet[]> {
    return Array.from(this.wallets.values());
  }

  async getWallet(id: string): Promise<Wallet | undefined> {
    return this.wallets.get(id);
  }

  async getWalletByCurrency(currency: string): Promise<Wallet | undefined> {
    return Array.from(this.wallets.values()).find(
      (w) => w.currency.toLowerCase() === currency.toLowerCase() && w.isActive
    );
  }

  async createWallet(wallet: InsertWallet): Promise<Wallet> {
    const id = randomUUID();
    const newWallet: Wallet = { ...wallet, id };
    this.wallets.set(id, newWallet);
    return newWallet;
  }

  async updateWallet(id: string, data: Partial<InsertWallet>): Promise<Wallet | undefined> {
    const wallet = this.wallets.get(id);
    if (!wallet) return undefined;
    const updated = { ...wallet, ...data };
    this.wallets.set(id, updated);
    return updated;
  }

  async deleteWallet(id: string): Promise<boolean> {
    return this.wallets.delete(id);
  }

  // Pages
  async getPages(): Promise<Page[]> {
    return Array.from(this.pages.values());
  }

  async getPage(slug: string): Promise<Page | undefined> {
    return this.pages.get(slug);
  }

  async upsertPage(slug: string, data: Omit<InsertPage, "slug">): Promise<Page> {
    const existing = this.pages.get(slug);
    const id = existing?.id || randomUUID();
    const page: Page = { id, slug, ...data };
    this.pages.set(slug, page);
    return page;
  }

  async deletePage(slug: string): Promise<boolean> {
    return this.pages.delete(slug);
  }

  // Design
  async getDesign(): Promise<Design> {
    return this.design;
  }

  async updateDesign(data: Partial<Design>): Promise<Design> {
    this.design = { ...this.design, ...data };
    return this.design;
  }
}

export const storage = new MemStorage();

import { pgTable, text, varchar, integer, boolean, real, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Product schema
export const products = pgTable("products", {
  id: varchar("id", { length: 36 }).primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  basePrice: real("base_price").notNull(),
  image: text("image"),
  stock: integer("stock").default(0),
  isActive: boolean("is_active").default(true),
});

export const insertProductSchema = createInsertSchema(products).omit({ id: true });
export type InsertProduct = z.infer<typeof insertProductSchema>;
export type Product = typeof products.$inferSelect;

// Order item type
export const orderItemSchema = z.object({
  productId: z.string(),
  name: z.string(),
  quantity: z.number(),
  unitPrice: z.number(),
});
export type OrderItem = z.infer<typeof orderItemSchema>;

// Order schema
export const orders = pgTable("orders", {
  id: varchar("id", { length: 36 }).primaryKey(),
  email: text("email").notNull(),
  shippingAddress: text("shipping_address").notNull(),
  items: jsonb("items").$type<OrderItem[]>().notNull(),
  total: real("total").notNull(),
  status: text("status").default("pending"),
  txHash: text("tx_hash"),
  walletUsed: text("wallet_used"),
  cryptoCurrency: text("crypto_currency"),
  createdAt: text("created_at"),
});

export const insertOrderSchema = createInsertSchema(orders).omit({ id: true, createdAt: true });
export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type Order = typeof orders.$inferSelect;

// Wallet schema
export const wallets = pgTable("wallets", {
  id: varchar("id", { length: 36 }).primaryKey(),
  currency: text("currency").notNull(), // BTC, ETH, USDT
  address: text("address").notNull(),
  label: text("label"),
  isActive: boolean("is_active").default(true),
});

export const insertWalletSchema = createInsertSchema(wallets).omit({ id: true });
export type InsertWallet = z.infer<typeof insertWalletSchema>;
export type Wallet = typeof wallets.$inferSelect;

// Design schema (store settings)
export const designSchema = z.object({
  logoUrl: z.string().default(""),
  headerBg: z.string().default("#0088cc"),
  headerText: z.string().default("#ffffff"),
  bodyBg: z.string().default("#f0f0f0"),
  bodyText: z.string().default("#1c1e21"),
  footerBg: z.string().default("#ffffff"),
  footerText: z.string().default("#707579"),
  primaryColor: z.string().default("#0088cc"),
  fontFamily: z.string().default("-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"),
  popup: z.object({
    isEnabled: z.boolean().default(false),
    title: z.string().default("Notice"),
    message: z.string().default("Welcome!"),
    bgColor: z.string().default("#e6f2fa"),
    textColor: z.string().default("#0088cc"),
  }).optional(),
  isMaintenance: z.boolean().default(false),
  shopName: z.string().default("Crypto Store"),
  telegramBotToken: z.string().default(""),
  telegramChatId: z.string().default(""),
});
export type Design = z.infer<typeof designSchema>;

// Page schema (static pages: terms, faq, contact)
export const pages = pgTable("pages", {
  id: varchar("id", { length: 36 }).primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  content: text("content").notNull(),
});

// Settings table for storing design and Telegram credentials
export const settings = pgTable("settings", {
  id: varchar("id", { length: 36 }).primaryKey(),
  key: text("key").notNull().unique(),
  value: jsonb("value").$type<Design>().notNull(),
});

export const insertSettingSchema = createInsertSchema(settings).omit({ id: true });
export type InsertSetting = z.infer<typeof insertSettingSchema>;
export type Setting = typeof settings.$inferSelect;

export const insertPageSchema = createInsertSchema(pages).omit({ id: true });
export type InsertPage = z.infer<typeof insertPageSchema>;
export type Page = typeof pages.$inferSelect;

// Crypto rates type
export interface CryptoRates {
  btc: number;
  eth: number;
  usdt: number;
}

// Ticker item type
export interface TickerItem {
  message: string;
  timeAgo: number;
}

// Admin credentials (for JWT auth)
export const adminLoginSchema = z.object({
  password: z.string().min(1),
});
export type AdminLogin = z.infer<typeof adminLoginSchema>;

// Cart item (frontend)
export interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
}

import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage, seedDatabase } from "./storage";
import { insertProductSchema, insertOrderSchema, insertWalletSchema, adminLoginSchema, type CryptoRates, type TickerItem } from "@shared/schema";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import multer from "multer";
import path from "path";
import fs from "fs";

const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const uploadStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage: uploadStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif|webp/;
    const ext = allowed.test(path.extname(file.originalname).toLowerCase());
    const mime = allowed.test(file.mimetype);
    if (ext && mime) {
      cb(null, true);
    } else {
      cb(new Error("Only images allowed"));
    }
  },
});

const JWT_SECRET = process.env.JWT_SECRET || process.env.SESSION_SECRET || "crypto-autarky-secret-key";
const ADMIN_PASSWORD_HASH = process.env.ADMIN_PASSWORD_HASH || "$2b$10$JpSN6UBn6zICg3OyNKQUFO6/.lkhHmR1RoSGI3/TsOhQ8Zw4CFZRK"; // Default: "admin123"

// Telegram notification - uses stored settings
async function sendTelegramMessage(text: string): Promise<void> {
  const design = await storage.getDesign();
  const botToken = design.telegramBotToken;
  const chatId = design.telegramChatId;
  
  if (!botToken || !chatId) {
    console.log("[Telegram] Not configured, skipping notification");
    return;
  }

  try {
    await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: text,
        parse_mode: "HTML",
      }),
    });
    console.log("[Telegram] Message sent successfully");
  } catch (error) {
    console.error("[Telegram] Error sending message:", error);
  }
}

// Crypto rates (using CoinGecko or fallback)
async function fetchCryptoRates(): Promise<CryptoRates> {
  try {
    const res = await fetch(
      "https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,tether&vs_currencies=eur"
    );
    const data = await res.json();
    return {
      btc: data.bitcoin?.eur || 45000,
      eth: data.ethereum?.eur || 2500,
      usdt: data.tether?.eur || 0.92,
    };
  } catch (error) {
    console.error("[CryptoRates] Fetch failed, using fallback rates");
    return {
      btc: 45000,
      eth: 2500,
      usdt: 0.92,
    };
  }
}

// Auth middleware
function authenticateAdmin(req: any, res: any, next: any) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const token = authHeader.substring(7);
  try {
    jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ message: "Invalid token" });
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // Seed database with initial data if empty
  await seedDatabase();

  // ========== PRODUCTS ==========
  app.get("/api/products", async (req, res) => {
    const products = await storage.getProducts();
    res.json(products);
  });

  app.get("/api/products/:id", async (req, res) => {
    const product = await storage.getProduct(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.json(product);
  });

  app.post("/api/products", async (req, res) => {
    try {
      const data = insertProductSchema.parse(req.body);
      const product = await storage.createProduct(data);
      res.status(201).json(product);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.patch("/api/products/:id", async (req, res) => {
    const product = await storage.updateProduct(req.params.id, req.body);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.json(product);
  });

  app.delete("/api/products/:id", async (req, res) => {
    const deleted = await storage.deleteProduct(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.status(204).send();
  });

  // ========== ORDERS ==========
  app.get("/api/orders", async (req, res) => {
    const orders = await storage.getOrders();
    res.json(orders);
  });

  app.get("/api/orders/ticker", async (req, res) => {
    const orders = await storage.getRecentOrders(5);
    const ticker: TickerItem[] = orders.map((order) => {
      const timeAgo = order.createdAt
        ? Math.floor((Date.now() - new Date(order.createdAt).getTime()) / 1000)
        : 0;
      return {
        message: `New order placed: ${order.total.toFixed(2)} €`,
        timeAgo,
      };
    });
    res.json(ticker);
  });

  app.get("/api/orders/:id", async (req, res) => {
    const order = await storage.getOrder(req.params.id);
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }
    res.json(order);
  });

  app.get("/api/orders/:id/status", async (req, res) => {
    const order = await storage.getOrder(req.params.id);
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }
    // Return only public info (no customer data)
    res.json({
      id: order.id,
      status: order.status,
      total: order.total,
      cryptoCurrency: order.cryptoCurrency,
      createdAt: order.createdAt,
    });
  });

  app.post("/api/orders", async (req, res) => {
    try {
      const { email, shippingAddress, items, total, cryptoCurrency } = req.body;
      
      const order = await storage.createOrder({
        email,
        shippingAddress,
        items,
        total,
        status: "pending",
        cryptoCurrency,
      });

      // Build product list for Telegram
      const productList = items.map((item: any) => 
        `  • ${item.name} x${item.quantity} - ${item.price.toFixed(2)} €`
      ).join("\n");

      // Send Telegram notification
      const message = `
🛒 <b>New Order!</b>
🆔 <code>${order.id}</code>
📧 ${email}
💶 ${total.toFixed(2)} €
💰 ${cryptoCurrency}

📦 <b>Products:</b>
${productList}

📍 <b>Shipping Address:</b>
${shippingAddress.replace(/</g, "&lt;").replace(/>/g, "&gt;")}

🕒 ${new Date().toLocaleString("en-GB", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
})}
      `.trim();

      await sendTelegramMessage(message);

      res.status(201).json({ orderId: order.id, total: order.total });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.patch("/api/orders/:id/tx", async (req, res) => {
    const { txHash } = req.body;
    const order = await storage.updateOrder(req.params.id, { txHash });
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    // Notify admin of transaction hash submission
    await sendTelegramMessage(`
📝 <b>TX Hash Submitted</b>
🆔 Order: <code>${order.id}</code>
🔗 Hash: <code>${txHash}</code>
    `.trim());

    res.json(order);
  });

  app.patch("/api/orders/:id/status", async (req, res) => {
    const { status } = req.body;
    const order = await storage.updateOrder(req.params.id, { status });
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }
    res.json(order);
  });

  // ========== WALLETS ==========
  app.get("/api/wallets", async (req, res) => {
    const wallets = await storage.getWallets();
    res.json(wallets);
  });

  app.post("/api/wallets", async (req, res) => {
    try {
      const data = insertWalletSchema.parse(req.body);
      const wallet = await storage.createWallet(data);
      res.status(201).json(wallet);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.delete("/api/wallets/:id", async (req, res) => {
    const deleted = await storage.deleteWallet(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Wallet not found" });
    }
    res.status(204).send();
  });

  // ========== CRYPTO RATES ==========
  app.get("/api/crypto/rates", async (req, res) => {
    const rates = await fetchCryptoRates();
    res.json(rates);
  });

  // ========== PAGES ==========
  app.get("/api/pages", async (req, res) => {
    const pages = await storage.getPages();
    res.json(pages);
  });

  app.get("/api/pages/:slug", async (req, res) => {
    const page = await storage.getPage(req.params.slug);
    if (!page) {
      return res.status(404).json({ message: "Page not found" });
    }
    res.json(page);
  });

  app.put("/api/pages/:slug", async (req, res) => {
    const { title, content } = req.body;
    const page = await storage.upsertPage(req.params.slug, { title, content });
    res.json(page);
  });

  app.delete("/api/pages/:slug", async (req, res) => {
    const deleted = await storage.deletePage(req.params.slug);
    if (!deleted) {
      return res.status(404).json({ message: "Page not found" });
    }
    res.status(204).send();
  });

  // ========== DESIGN ==========
  app.get("/api/design", async (req, res) => {
    const design = await storage.getDesign();
    res.json(design);
  });

  app.put("/api/design", async (req, res) => {
    const design = await storage.updateDesign(req.body);
    res.json(design);
  });

  // ========== ADMIN AUTH ==========
  app.post("/api/admin/login", async (req, res) => {
    try {
      const { password } = adminLoginSchema.parse(req.body);
      
      // Check against environment hash
      const isValid = await bcrypt.compare(password, ADMIN_PASSWORD_HASH);
      
      if (!isValid) {
        return res.status(401).json({ message: "Invalid password" });
      }

      const token = jwt.sign({ admin: true }, JWT_SECRET, { expiresIn: "24h" });
      res.json({ token });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.post("/api/admin/backup", async (req, res) => {
    const products = await storage.getProducts();
    const orders = await storage.getOrders();
    const wallets = await storage.getWallets();
    const pages = await storage.getPages();
    const design = await storage.getDesign();

    const backup = {
      products,
      orders,
      wallets,
      pages,
      design,
      timestamp: new Date().toISOString(),
    };

    const filename = `backup_${new Date().toISOString().split("T")[0]}.json`;
    res.json({ filename, data: backup });
  });

  app.post("/api/admin/save-telegram", async (req, res) => {
    const { botToken, chatId } = req.body;
    
    if (!botToken || !chatId) {
      return res.json({ success: false, message: "Both Bot Token and Chat ID are required." });
    }

    await storage.updateDesign({
      telegramBotToken: botToken,
      telegramChatId: chatId,
    });
    
    res.json({ success: true });
  });

  app.post("/api/admin/test-telegram", async (req, res) => {
    const design = await storage.getDesign();
    const botToken = design.telegramBotToken;
    const chatId = design.telegramChatId;
    
    if (!botToken || !chatId) {
      return res.json({ success: false, message: "Telegram not configured. Enter Bot Token and Chat ID above." });
    }

    try {
      const response = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text: "Test message from Crypto Store - Notifications are working!",
          parse_mode: "HTML",
        }),
      });
      
      if (response.ok) {
        res.json({ success: true });
      } else {
        const error = await response.json();
        res.json({ success: false, message: error.description || "Failed to send" });
      }
    } catch (error: any) {
      res.json({ success: false, message: error.message });
    }
  });

  // ========== UPLOADS ==========
  app.use("/uploads", (await import("express")).default.static(uploadDir));

  app.get("/api/uploads", async (req, res) => {
    try {
      const files = fs.readdirSync(uploadDir);
      const uploads = files
        .filter((f) => /\.(jpg|jpeg|png|gif|webp)$/i.test(f))
        .map((filename) => {
          const stats = fs.statSync(path.join(uploadDir, filename));
          return {
            filename,
            url: `/uploads/${filename}`,
            size: stats.size,
            createdAt: stats.birthtime.toISOString(),
          };
        })
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      res.json(uploads);
    } catch (error) {
      res.json([]);
    }
  });

  app.post("/api/uploads", upload.single("image"), (req, res) => {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }
    res.json({
      filename: req.file.filename,
      url: `/uploads/${req.file.filename}`,
    });
  });

  app.delete("/api/uploads/:filename", (req, res) => {
    const filepath = path.join(uploadDir, req.params.filename);
    if (fs.existsSync(filepath)) {
      fs.unlinkSync(filepath);
      res.status(204).send();
    } else {
      res.status(404).json({ message: "File not found" });
    }
  });

  return httpServer;
}

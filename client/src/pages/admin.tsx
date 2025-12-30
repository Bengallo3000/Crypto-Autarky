import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  Settings,
  Package,
  ShoppingCart,
  Wallet,
  FileText,
  Palette,
  Lock,
  Loader2,
  Plus,
  Trash2,
  Save,
  Download,
  Upload,
  Wrench,
  Send,
} from "lucide-react";
import type { Product, Order, Wallet as WalletType, Page, Design } from "@shared/schema";

export default function Admin() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [token, setToken] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const savedToken = localStorage.getItem("adminToken");
    if (savedToken) {
      setToken(savedToken);
      setIsAuthenticated(true);
    }
  }, []);

  const loginMutation = useMutation({
    mutationFn: async (password: string) => {
      const res = await apiRequest("POST", "/api/admin/login", { password });
      return res.json();
    },
    onSuccess: (data) => {
      setToken(data.token);
      localStorage.setItem("adminToken", data.token);
      setIsAuthenticated(true);
      toast({ title: "Logged in successfully" });
    },
    onError: () => {
      toast({ title: "Invalid password", variant: "destructive" });
    },
  });

  const handleLogin = () => {
    if (password) {
      loginMutation.mutate(password);
    }
  };

  const handleLogout = () => {
    setToken(null);
    setIsAuthenticated(false);
    localStorage.removeItem("adminToken");
  };

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-md p-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lock className="h-5 w-5" />
              Admin Login
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                placeholder="Enter admin password"
                data-testid="input-admin-password"
              />
            </div>
            <Button
              onClick={handleLogin}
              disabled={loginMutation.isPending}
              className="w-full"
              data-testid="button-admin-login"
            >
              {loginMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Login
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-4">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold" data-testid="text-admin-title">
          Admin Panel
        </h1>
        <Button variant="outline" onClick={handleLogout} data-testid="button-admin-logout">
          Logout
        </Button>
      </div>

      <TelegramConfigCard />

      <Tabs defaultValue="products" className="space-y-4">
        <TabsList className="flex-wrap">
          <TabsTrigger value="products" className="gap-2">
            <Package className="h-4 w-4" />
            Products
          </TabsTrigger>
          <TabsTrigger value="orders" className="gap-2">
            <ShoppingCart className="h-4 w-4" />
            Orders
          </TabsTrigger>
          <TabsTrigger value="wallets" className="gap-2">
            <Wallet className="h-4 w-4" />
            Wallets
          </TabsTrigger>
          <TabsTrigger value="pages" className="gap-2">
            <FileText className="h-4 w-4" />
            Pages
          </TabsTrigger>
          <TabsTrigger value="design" className="gap-2">
            <Palette className="h-4 w-4" />
            Design
          </TabsTrigger>
          <TabsTrigger value="settings" className="gap-2">
            <Settings className="h-4 w-4" />
            Settings
          </TabsTrigger>
          <TabsTrigger value="uploads" className="gap-2">
            <Upload className="h-4 w-4" />
            Uploads
          </TabsTrigger>
        </TabsList>

        <TabsContent value="products">
          <ProductsTab token={token} />
        </TabsContent>

        <TabsContent value="orders">
          <OrdersTab token={token} />
        </TabsContent>

        <TabsContent value="wallets">
          <WalletsTab token={token} />
        </TabsContent>

        <TabsContent value="pages">
          <PagesTab token={token} />
        </TabsContent>

        <TabsContent value="design">
          <DesignTab token={token} />
        </TabsContent>

        <TabsContent value="settings">
          <SettingsTab token={token} />
        </TabsContent>

        <TabsContent value="uploads">
          <UploadsTab token={token} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function TelegramConfigCard() {
  const { toast } = useToast();
  const [botToken, setBotToken] = useState("");
  const [chatId, setChatId] = useState("");

  const { data: design } = useQuery<Design>({
    queryKey: ["/api/design"],
  });

  useEffect(() => {
    if (design?.telegramBotToken) setBotToken(design.telegramBotToken);
    if (design?.telegramChatId) setChatId(design.telegramChatId);
  }, [design]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/admin/save-telegram", { botToken, chatId });
      return res.json();
    },
    onSuccess: (data) => {
      if (data.success) {
        queryClient.invalidateQueries({ queryKey: ["/api/design"] });
        toast({ title: "Telegram settings saved" });
      } else {
        toast({ title: "Save failed", description: data.message, variant: "destructive" });
      }
    },
  });

  const testMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/admin/test-telegram", undefined);
      return res.json();
    },
    onSuccess: (data) => {
      if (data.success) {
        toast({ title: "Test message sent!", description: "Check your Telegram" });
      } else {
        toast({ title: "Test failed", description: data.message, variant: "destructive" });
      }
    },
  });

  return (
    <Card className="mb-4">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Send className="h-5 w-5" />
          Telegram Bot Configuration
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Enter your Telegram bot credentials to receive order notifications:
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="bot-token">Bot Token</Label>
            <Input
              id="bot-token"
              value={botToken}
              onChange={(e) => setBotToken(e.target.value)}
              placeholder="123456789:ABCdefGHI..."
              data-testid="input-telegram-token"
            />
            <p className="text-xs text-muted-foreground">Get from @BotFather on Telegram</p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="chat-id">Chat ID</Label>
            <Input
              id="chat-id"
              value={chatId}
              onChange={(e) => setChatId(e.target.value)}
              placeholder="Your chat ID"
              data-testid="input-telegram-chat-id"
            />
            <p className="text-xs text-muted-foreground">Your Telegram user/group ID</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            onClick={() => saveMutation.mutate()}
            disabled={saveMutation.isPending || !botToken || !chatId}
            data-testid="button-save-telegram"
          >
            {saveMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            <Save className="mr-2 h-4 w-4" />
            Save Settings
          </Button>
          <Button
            variant="outline"
            onClick={() => testMutation.mutate()}
            disabled={testMutation.isPending}
            data-testid="button-test-telegram-top"
          >
            {testMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            <Send className="mr-2 h-4 w-4" />
            Send Test Message
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function ProductsTab({ token }: { token: string | null }) {
  const { toast } = useToast();
  const [newProduct, setNewProduct] = useState({
    name: "",
    description: "",
    basePrice: 0,
    image: "",
    stock: 0,
    isActive: true,
  });

  const { data: products, isLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof newProduct) => {
      const res = await apiRequest("POST", "/api/products", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      setNewProduct({ name: "", description: "", basePrice: 0, image: "", stock: 0, isActive: true });
      toast({ title: "Product created" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/products/${id}`, undefined);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      toast({ title: "Product deleted" });
    },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Package className="h-5 w-5" />
          Products
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-2">
            <Label>Name</Label>
            <Input
              value={newProduct.name}
              onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
              placeholder="Product name"
              data-testid="input-product-name"
            />
          </div>
          <div className="space-y-2">
            <Label>Price (€)</Label>
            <Input
              type="number"
              value={newProduct.basePrice}
              onChange={(e) => setNewProduct({ ...newProduct, basePrice: Number(e.target.value) })}
              placeholder="0.00"
              data-testid="input-product-price"
            />
          </div>
          <div className="space-y-2">
            <Label>Stock</Label>
            <Input
              type="number"
              value={newProduct.stock}
              onChange={(e) => setNewProduct({ ...newProduct, stock: Number(e.target.value) })}
              placeholder="0"
              data-testid="input-product-stock"
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label>Description</Label>
            <Textarea
              value={newProduct.description}
              onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
              placeholder="Product description"
              data-testid="input-product-description"
            />
          </div>
          <div className="space-y-2">
            <Label>Image URL</Label>
            <Input
              value={newProduct.image}
              onChange={(e) => setNewProduct({ ...newProduct, image: e.target.value })}
              placeholder="/uploads/product.jpg"
              data-testid="input-product-image"
            />
          </div>
        </div>
        <Button
          onClick={() => createMutation.mutate(newProduct)}
          disabled={createMutation.isPending || !newProduct.name}
          data-testid="button-add-product"
        >
          {createMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          <Plus className="mr-2 h-4 w-4" />
          Add Product
        </Button>

        <Separator />

        {isLoading ? (
          <p>Loading products...</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Stock</TableHead>
                <TableHead>Active</TableHead>
                <TableHead className="w-20">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products?.map((product) => (
                <TableRow key={product.id} data-testid={`row-product-${product.id}`}>
                  <TableCell className="font-medium">{product.name}</TableCell>
                  <TableCell>{product.basePrice.toFixed(2)} €</TableCell>
                  <TableCell>{product.stock}</TableCell>
                  <TableCell>
                    <Badge variant={product.isActive ? "default" : "secondary"}>
                      {product.isActive ? "Yes" : "No"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => deleteMutation.mutate(product.id)}
                      data-testid={`button-delete-product-${product.id}`}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}

function OrdersTab({ token }: { token: string | null }) {
  const { toast } = useToast();

  const { data: orders, isLoading } = useQuery<Order[]>({
    queryKey: ["/api/orders"],
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const res = await apiRequest("PATCH", `/api/orders/${id}/status`, { status });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      toast({ title: "Order status updated" });
    },
  });

  const statusOptions = ["pending", "verified", "processing", "shipped", "completed", "cancelled"];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ShoppingCart className="h-5 w-5" />
          Orders
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <p>Loading orders...</p>
        ) : orders?.length === 0 ? (
          <p className="text-muted-foreground">No orders yet.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Crypto</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders?.map((order) => (
                <TableRow key={order.id} data-testid={`row-order-${order.id}`}>
                  <TableCell className="font-mono text-xs">{order.id.slice(0, 8)}...</TableCell>
                  <TableCell>{order.email}</TableCell>
                  <TableCell>{order.total.toFixed(2)} €</TableCell>
                  <TableCell>{order.cryptoCurrency || "N/A"}</TableCell>
                  <TableCell>
                    <Select
                      value={order.status || "pending"}
                      onValueChange={(value) =>
                        updateStatusMutation.mutate({ id: order.id, status: value })
                      }
                    >
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {statusOptions.map((status) => (
                          <SelectItem key={status} value={status}>
                            {status.charAt(0).toUpperCase() + status.slice(1)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {order.createdAt
                      ? new Date(order.createdAt).toLocaleDateString()
                      : "N/A"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}

function WalletsTab({ token }: { token: string | null }) {
  const { toast } = useToast();
  const [newWallet, setNewWallet] = useState({
    currency: "BTC",
    address: "",
    label: "",
    isActive: true,
  });

  const { data: wallets, isLoading } = useQuery<WalletType[]>({
    queryKey: ["/api/wallets"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof newWallet) => {
      const res = await apiRequest("POST", "/api/wallets", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/wallets"] });
      setNewWallet({ currency: "BTC", address: "", label: "", isActive: true });
      toast({ title: "Wallet added" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/wallets/${id}`, undefined);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/wallets"] });
      toast({ title: "Wallet deleted" });
    },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Wallet className="h-5 w-5" />
          Crypto Wallets
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-2">
            <Label>Currency</Label>
            <Select
              value={newWallet.currency}
              onValueChange={(value) => setNewWallet({ ...newWallet, currency: value })}
            >
              <SelectTrigger data-testid="select-wallet-currency">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="BTC">Bitcoin (BTC)</SelectItem>
                <SelectItem value="ETH">Ethereum (ETH)</SelectItem>
                <SelectItem value="USDT">Tether (USDT)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label>Address</Label>
            <Input
              value={newWallet.address}
              onChange={(e) => setNewWallet({ ...newWallet, address: e.target.value })}
              placeholder="Wallet address"
              data-testid="input-wallet-address"
            />
          </div>
          <div className="space-y-2">
            <Label>Label (optional)</Label>
            <Input
              value={newWallet.label}
              onChange={(e) => setNewWallet({ ...newWallet, label: e.target.value })}
              placeholder="e.g., Cold wallet"
              data-testid="input-wallet-label"
            />
          </div>
        </div>
        <Button
          onClick={() => createMutation.mutate(newWallet)}
          disabled={createMutation.isPending || !newWallet.address}
          data-testid="button-add-wallet"
        >
          {createMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          <Plus className="mr-2 h-4 w-4" />
          Add Wallet
        </Button>

        <Separator />

        {isLoading ? (
          <p>Loading wallets...</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Currency</TableHead>
                <TableHead>Address</TableHead>
                <TableHead>Label</TableHead>
                <TableHead>Active</TableHead>
                <TableHead className="w-20">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {wallets?.map((wallet) => (
                <TableRow key={wallet.id} data-testid={`row-wallet-${wallet.id}`}>
                  <TableCell>
                    <Badge>{wallet.currency}</Badge>
                  </TableCell>
                  <TableCell className="max-w-xs truncate font-mono text-xs">
                    {wallet.address}
                  </TableCell>
                  <TableCell>{wallet.label || "-"}</TableCell>
                  <TableCell>
                    <Badge variant={wallet.isActive ? "default" : "secondary"}>
                      {wallet.isActive ? "Yes" : "No"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => deleteMutation.mutate(wallet.id)}
                      data-testid={`button-delete-wallet-${wallet.id}`}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}

function PagesTab({ token }: { token: string | null }) {
  const { toast } = useToast();
  const [selectedPage, setSelectedPage] = useState<string | null>(null);
  const [content, setContent] = useState("");
  const [title, setTitle] = useState("");
  const [newSlug, setNewSlug] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  const { data: pages, isLoading: pagesLoading } = useQuery<Page[]>({
    queryKey: ["/api/pages"],
  });

  const { data: page } = useQuery<Page>({
    queryKey: ["/api/pages", selectedPage],
    enabled: !!selectedPage,
  });

  useEffect(() => {
    if (page) {
      setTitle(page.title);
      setContent(page.content);
    }
  }, [page]);

  useEffect(() => {
    if (pages && pages.length > 0 && !selectedPage) {
      setSelectedPage(pages[0].slug);
    }
  }, [pages, selectedPage]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      const slug = isCreating ? newSlug.toLowerCase().replace(/\s+/g, "-") : selectedPage;
      const res = await apiRequest("PUT", `/api/pages/${slug}`, { title, content });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pages"] });
      if (isCreating) {
        const slug = newSlug.toLowerCase().replace(/\s+/g, "-");
        setSelectedPage(slug);
        setNewSlug("");
        setIsCreating(false);
      }
      queryClient.invalidateQueries({ queryKey: ["/api/pages", selectedPage] });
      toast({ title: "Page saved" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (slug: string) => {
      await apiRequest("DELETE", `/api/pages/${slug}`, undefined);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pages"] });
      setSelectedPage(null);
      setTitle("");
      setContent("");
      toast({ title: "Page deleted" });
    },
  });

  const startCreating = () => {
    setIsCreating(true);
    setSelectedPage(null);
    setTitle("");
    setContent("");
    setNewSlug("");
  };

  const cancelCreating = () => {
    setIsCreating(false);
    if (pages && pages.length > 0) {
      setSelectedPage(pages[0].slug);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5" />
          Static Pages
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {pagesLoading ? (
            <p>Loading pages...</p>
          ) : (
            pages?.map((p) => (
              <Button
                key={p.slug}
                variant={selectedPage === p.slug && !isCreating ? "default" : "outline"}
                onClick={() => {
                  setIsCreating(false);
                  setSelectedPage(p.slug);
                }}
                data-testid={`button-page-${p.slug}`}
              >
                {p.title || p.slug}
              </Button>
            ))
          )}
          <Button
            variant={isCreating ? "default" : "outline"}
            onClick={startCreating}
            data-testid="button-add-page"
          >
            <Plus className="mr-2 h-4 w-4" />
            New Page
          </Button>
        </div>

        {isCreating && (
          <div className="space-y-2">
            <Label>Page Slug (URL path)</Label>
            <Input
              value={newSlug}
              onChange={(e) => setNewSlug(e.target.value)}
              placeholder="e.g., about, shipping, returns"
              data-testid="input-page-slug"
            />
            <p className="text-xs text-muted-foreground">
              This will be the URL: /page/{newSlug.toLowerCase().replace(/\s+/g, "-") || "slug"}
            </p>
          </div>
        )}

        <div className="space-y-2">
          <Label>Title</Label>
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Page title"
            data-testid="input-page-title"
          />
        </div>

        <div className="space-y-2">
          <Label>Content (HTML supported)</Label>
          <Textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Page content..."
            rows={10}
            className="resize-none font-mono text-sm"
            data-testid="input-page-content"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            onClick={() => saveMutation.mutate()}
            disabled={saveMutation.isPending || (isCreating && !newSlug)}
            data-testid="button-save-page"
          >
            {saveMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            <Save className="mr-2 h-4 w-4" />
            {isCreating ? "Create Page" : "Save Page"}
          </Button>
          {isCreating && (
            <Button variant="outline" onClick={cancelCreating}>
              Cancel
            </Button>
          )}
          {!isCreating && selectedPage && (
            <Button
              variant="destructive"
              onClick={() => deleteMutation.mutate(selectedPage)}
              disabled={deleteMutation.isPending}
              data-testid="button-delete-page"
            >
              {deleteMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              <Trash2 className="mr-2 h-4 w-4" />
              Delete Page
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function DesignTab({ token }: { token: string | null }) {
  const { toast } = useToast();
  const [design, setDesign] = useState<Partial<Design>>({});

  const { data: currentDesign, isLoading } = useQuery<Design>({
    queryKey: ["/api/design"],
  });

  useEffect(() => {
    if (currentDesign) {
      setDesign(currentDesign);
    }
  }, [currentDesign]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("PUT", "/api/design", design);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/design"] });
      toast({ title: "Design saved" });
    },
  });

  const colorFields = [
    { key: "headerBg", label: "Header Background" },
    { key: "headerText", label: "Header Text" },
    { key: "bodyBg", label: "Body Background" },
    { key: "bodyText", label: "Body Text" },
    { key: "footerBg", label: "Footer Background" },
    { key: "footerText", label: "Footer Text" },
    { key: "primaryColor", label: "Primary Color" },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Palette className="h-5 w-5" />
          Design Settings
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>Shop Name</Label>
            <Input
              value={design.shopName || ""}
              onChange={(e) => setDesign({ ...design, shopName: e.target.value })}
              placeholder="Crypto Store"
              data-testid="input-shop-name"
            />
          </div>
          <div className="space-y-2">
            <Label>Logo URL</Label>
            <Input
              value={design.logoUrl || ""}
              onChange={(e) => setDesign({ ...design, logoUrl: e.target.value })}
              placeholder="/uploads/logo.png"
              data-testid="input-logo-url"
            />
          </div>
        </div>

        <Separator />

        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          {colorFields.map((field) => (
            <div key={field.key} className="space-y-2">
              <Label>{field.label}</Label>
              <div className="flex gap-2">
                <Input
                  type="color"
                  value={(design as any)[field.key] || "#000000"}
                  onChange={(e) => setDesign({ ...design, [field.key]: e.target.value })}
                  className="h-9 w-14 p-1"
                />
                <Input
                  value={(design as any)[field.key] || ""}
                  onChange={(e) => setDesign({ ...design, [field.key]: e.target.value })}
                  placeholder="#000000"
                  className="flex-1"
                />
              </div>
            </div>
          ))}
        </div>

        <Button
          onClick={() => saveMutation.mutate()}
          disabled={saveMutation.isPending}
          data-testid="button-save-design"
        >
          {saveMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          <Save className="mr-2 h-4 w-4" />
          Save Design
        </Button>
      </CardContent>
    </Card>
  );
}

function SettingsTab({ token }: { token: string | null }) {
  const { toast } = useToast();

  const { data: design } = useQuery<Design>({
    queryKey: ["/api/design"],
  });

  const maintenanceMutation = useMutation({
    mutationFn: async (isMaintenance: boolean) => {
      const res = await apiRequest("PUT", "/api/design", { isMaintenance });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/design"] });
      toast({ title: "Maintenance mode updated" });
    },
  });

  const testTelegramMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/admin/test-telegram", undefined);
      return res.json();
    },
    onSuccess: (data) => {
      if (data.success) {
        toast({ title: "Test message sent", description: "Check your Telegram!" });
      } else {
        toast({ title: "Test failed", description: data.message, variant: "destructive" });
      }
    },
    onError: () => {
      toast({ title: "Test failed", description: "Could not send test message", variant: "destructive" });
    },
  });

  const backupMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/admin/backup", undefined);
      return res.json();
    },
    onSuccess: (data) => {
      toast({ title: "Backup created", description: data.filename });
    },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="h-5 w-5" />
          Settings
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Send className="h-4 w-4" />
            <h3 className="font-medium">Telegram Notifications</h3>
          </div>
          <div className="rounded-lg border p-4 text-sm">
            <p className="mb-3">
              To receive order notifications via Telegram, add these to your .env file:
            </p>
            <ul className="mb-3 list-inside list-disc space-y-1 font-mono text-xs">
              <li>TELEGRAM_BOT_TOKEN</li>
              <li>TELEGRAM_ADMIN_CHAT_ID</li>
            </ul>
            <p className="text-muted-foreground">
              Create a bot with @BotFather on Telegram to get your token.
            </p>
          </div>
          <Button
            variant="outline"
            onClick={() => testTelegramMutation.mutate()}
            disabled={testTelegramMutation.isPending}
            data-testid="button-test-telegram"
          >
            {testTelegramMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            <Send className="mr-2 h-4 w-4" />
            Send Test Message
          </Button>
        </div>

        <Separator />

        <div className="flex items-center justify-between rounded-lg border p-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Wrench className="h-4 w-4" />
              <span className="font-medium">Maintenance Mode</span>
            </div>
            <p className="text-sm text-muted-foreground">
              When enabled, the store will show a maintenance message to visitors.
            </p>
          </div>
          <Switch
            checked={design?.isMaintenance || false}
            onCheckedChange={(checked) => maintenanceMutation.mutate(checked)}
            data-testid="switch-maintenance"
          />
        </div>

        <Separator />

        <div className="space-y-4">
          <h3 className="font-medium">Backup & Restore</h3>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => backupMutation.mutate()}
              disabled={backupMutation.isPending}
              data-testid="button-create-backup"
            >
              {backupMutation.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Download className="mr-2 h-4 w-4" />
              )}
              Create Backup
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

interface UploadFile {
  filename: string;
  url: string;
  size: number;
  createdAt: string;
}

function UploadsTab({ token }: { token: string | null }) {
  const { toast } = useToast();
  const [uploading, setUploading] = useState(false);

  const { data: uploads, isLoading } = useQuery<UploadFile[]>({
    queryKey: ["/api/uploads"],
  });

  const deleteMutation = useMutation({
    mutationFn: async (filename: string) => {
      await apiRequest("DELETE", `/api/uploads/${filename}`, undefined);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/uploads"] });
      toast({ title: "Image deleted" });
    },
  });

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append("image", file);

    try {
      const res = await fetch("/api/uploads", {
        method: "POST",
        body: formData,
      });

      if (res.ok) {
        queryClient.invalidateQueries({ queryKey: ["/api/uploads"] });
        toast({ title: "Image uploaded successfully" });
      } else {
        const data = await res.json();
        toast({ title: "Upload failed", description: data.message, variant: "destructive" });
      }
    } catch (error) {
      toast({ title: "Upload failed", variant: "destructive" });
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const copyUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    toast({ title: "URL copied to clipboard" });
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Upload className="h-5 w-5" />
          Image Uploads
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-center gap-4">
          <Input
            type="file"
            accept="image/jpeg,image/png,image/gif,image/webp"
            onChange={handleUpload}
            disabled={uploading}
            className="max-w-xs"
            data-testid="input-upload-file"
          />
          {uploading && <Loader2 className="h-5 w-5 animate-spin" />}
        </div>
        <p className="text-sm text-muted-foreground">
          Uploaded images will be saved to /uploads folder. Use the URL in product images.
        </p>

        <Separator />

        {isLoading ? (
          <p>Loading uploads...</p>
        ) : uploads?.length === 0 ? (
          <p className="text-muted-foreground">No images uploaded yet.</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {uploads?.map((upload) => (
              <div
                key={upload.filename}
                className="group relative overflow-hidden rounded-md border bg-muted/50"
                data-testid={`card-upload-${upload.filename}`}
              >
                <img
                  src={upload.url}
                  alt={upload.filename}
                  className="aspect-square w-full object-cover"
                />
                <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/80 to-transparent p-2 opacity-0 transition-opacity group-hover:opacity-100">
                  <p className="truncate text-xs text-white">{upload.filename}</p>
                  <p className="text-xs text-white/70">{formatSize(upload.size)}</p>
                  <div className="mt-2 flex gap-1">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => copyUrl(upload.url)}
                      className="flex-1"
                    >
                      Copy URL
                    </Button>
                    <Button
                      size="icon"
                      variant="destructive"
                      onClick={() => deleteMutation.mutate(upload.filename)}
                      disabled={deleteMutation.isPending}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

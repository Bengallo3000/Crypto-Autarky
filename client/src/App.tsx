import { useState } from "react";
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/lib/theme";
import { CartProvider } from "@/lib/cart";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { LiveTicker } from "@/components/liveticker";
import { CartModal } from "@/components/cart-modal";
import { CheckoutModal } from "@/components/checkout-modal";
import Home from "@/pages/home";
import OrderStatus from "@/pages/order-status";
import StaticPage from "@/pages/static-page";
import Admin from "@/pages/admin";
import NotFound from "@/pages/not-found";
import { useQuery } from "@tanstack/react-query";
import type { Design } from "@shared/schema";
import { Wrench } from "lucide-react";

function MaintenancePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4 text-center">
      <Wrench className="mb-4 h-16 w-16 text-primary" />
      <h1 className="mb-2 text-2xl font-bold">Under Maintenance</h1>
      <p className="text-muted-foreground">
        We're currently performing scheduled maintenance. Please check back soon.
      </p>
    </div>
  );
}

function AppContent() {
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const { data: design } = useQuery<Design>({
    queryKey: ["/api/design"],
  });

  const handleCheckout = () => {
    setCheckoutOpen(true);
  };

  if (design?.isMaintenance) {
    return (
      <Switch>
        <Route path="/admin" component={Admin} />
        <Route component={MaintenancePage} />
      </Switch>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header
        shopName={design?.shopName}
        logoUrl={design?.logoUrl}
        onCartClick={() => setCartOpen(true)}
      />
      <LiveTicker />
      <main className="flex-1">
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/order-status" component={OrderStatus} />
          <Route path="/terms">
            <StaticPage slug="terms" />
          </Route>
          <Route path="/faq">
            <StaticPage slug="faq" />
          </Route>
          <Route path="/contact">
            <StaticPage slug="contact" />
          </Route>
          <Route path="/admin" component={Admin} />
          <Route component={NotFound} />
        </Switch>
      </main>
      <Footer />

      <CartModal
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        onCheckout={handleCheckout}
      />
      <CheckoutModal open={checkoutOpen} onClose={() => setCheckoutOpen(false)} />
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <CartProvider>
          <TooltipProvider>
            <Toaster />
            <AppContent />
          </TooltipProvider>
        </CartProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;

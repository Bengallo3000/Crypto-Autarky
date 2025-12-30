import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import { useCart } from "@/lib/cart";
import { useQuery } from "@tanstack/react-query";
import type { CryptoRates } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";

interface CartModalProps {
  open: boolean;
  onClose: () => void;
  onCheckout: () => void;
}

export function CartModal({ open, onClose, onCheckout }: CartModalProps) {
  const { cart, removeFromCart, updateQuantity, cartTotal, clearCart } = useCart();

  const { data: rates, isLoading: ratesLoading } = useQuery<CryptoRates>({
    queryKey: ["/api/crypto/rates"],
    enabled: open,
  });

  const handleCheckout = () => {
    onClose();
    onCheckout();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5" />
            Your Cart
          </DialogTitle>
        </DialogHeader>

        {cart.length === 0 ? (
          <div className="py-8 text-center">
            <ShoppingBag className="mx-auto mb-4 h-12 w-12 text-muted-foreground/50" />
            <p className="text-muted-foreground" data-testid="text-cart-empty">
              Your cart is empty
            </p>
          </div>
        ) : (
          <>
            <div className="space-y-3">
              {cart.map((item) => (
                <div
                  key={item.productId}
                  className="flex items-center justify-between gap-3 rounded-md bg-muted/50 p-3"
                  data-testid={`cart-item-${item.productId}`}
                >
                  <div className="min-w-0 flex-1">
                    <p
                      className="truncate font-medium"
                      data-testid={`text-cart-item-name-${item.productId}`}
                    >
                      {item.name}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {item.price.toFixed(2)} € each
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                      data-testid={`button-decrease-${item.productId}`}
                    >
                      <Minus className="h-3 w-3" />
                    </Button>
                    <span
                      className="w-8 text-center font-medium"
                      data-testid={`text-cart-item-qty-${item.productId}`}
                    >
                      {item.quantity}
                    </span>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                      data-testid={`button-increase-${item.productId}`}
                    >
                      <Plus className="h-3 w-3" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive hover:text-destructive"
                      onClick={() => removeFromCart(item.productId)}
                      data-testid={`button-remove-${item.productId}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            <Separator className="my-4" />

            <div className="space-y-2">
              <div className="flex justify-between text-lg font-semibold">
                <span>Total:</span>
                <span data-testid="text-cart-total">{cartTotal.toFixed(2)} €</span>
              </div>

              {ratesLoading ? (
                <div className="space-y-1">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-4 w-28" />
                </div>
              ) : rates ? (
                <div className="text-sm text-muted-foreground" data-testid="text-crypto-totals">
                  <p>≈ {(cartTotal / rates.btc).toFixed(6)} BTC</p>
                  <p>≈ {(cartTotal / rates.eth).toFixed(4)} ETH</p>
                  <p>≈ {(cartTotal / rates.usdt).toFixed(2)} USDT</p>
                </div>
              ) : null}
            </div>

            <div className="mt-4 flex gap-2">
              <Button variant="outline" onClick={clearCart} className="flex-1" data-testid="button-clear-cart">
                Clear Cart
              </Button>
              <Button onClick={handleCheckout} className="flex-1" data-testid="button-checkout">
                Checkout
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

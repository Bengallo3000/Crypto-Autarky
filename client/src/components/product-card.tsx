import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { ShoppingCart } from "lucide-react";
import type { Product } from "@shared/schema";
import { useCart } from "@/lib/cart";
import { useToast } from "@/hooks/use-toast";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useCart();
  const { toast } = useToast();

  const handleAddToCart = () => {
    addToCart(product.id, product.name, product.basePrice);
    toast({
      title: "Added to cart",
      description: `${product.name} has been added to your cart.`,
    });
  };

  return (
    <Card
      className="flex w-full max-w-[300px] flex-col overflow-visible transition-transform hover:-translate-y-1"
      data-testid={`card-product-${product.id}`}
    >
      <div
        className="h-40 w-full rounded-t-md bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: product.image
            ? `url(${product.image})`
            : "linear-gradient(135deg, hsl(var(--muted)) 0%, hsl(var(--accent)) 100%)",
        }}
        data-testid={`img-product-${product.id}`}
      />
      <CardContent className="flex-1 p-4">
        <h3
          className="mb-1 text-base font-semibold leading-tight"
          data-testid={`text-product-name-${product.id}`}
        >
          {product.name}
        </h3>
        {product.description && (
          <p
            className="mb-2 line-clamp-2 text-sm text-muted-foreground"
            data-testid={`text-product-desc-${product.id}`}
          >
            {product.description}
          </p>
        )}
        <p
          className="text-lg font-bold text-primary"
          data-testid={`text-product-price-${product.id}`}
        >
          {product.basePrice.toFixed(2)} €
        </p>
      </CardContent>
      <CardFooter className="p-4 pt-0">
        <Button
          onClick={handleAddToCart}
          className="w-full gap-2"
          data-testid={`button-add-to-cart-${product.id}`}
        >
          <ShoppingCart className="h-4 w-4" />
          Add to Cart
        </Button>
      </CardFooter>
    </Card>
  );
}

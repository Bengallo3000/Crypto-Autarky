import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { Search, Package, Clock, CheckCircle, XCircle, Loader2, Truck, RefreshCw } from "lucide-react";
import type { Order } from "@shared/schema";

type OrderStatus = "pending" | "verified" | "processing" | "shipped" | "completed" | "cancelled";

const statusConfig: Record<OrderStatus, { label: string; icon: typeof Clock; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  pending: { label: "Pending Verification", icon: Clock, variant: "secondary" },
  verified: { label: "Payment Verified", icon: CheckCircle, variant: "default" },
  processing: { label: "Processing", icon: Package, variant: "default" },
  shipped: { label: "Shipped", icon: Truck, variant: "default" },
  completed: { label: "Completed", icon: CheckCircle, variant: "default" },
  cancelled: { label: "Cancelled", icon: XCircle, variant: "destructive" },
};

export default function OrderStatus() {
  const [orderId, setOrderId] = useState("");
  const [searchId, setSearchId] = useState("");

  const { data: order, isLoading, error } = useQuery<Pick<Order, "id" | "status" | "createdAt" | "total" | "cryptoCurrency">>({
    queryKey: ["/api/orders/status", searchId],
    queryFn: async () => {
      const res = await fetch(`/api/orders/${searchId}/status`);
      if (!res.ok) {
        throw new Error("Order not found");
      }
      return res.json();
    },
    enabled: !!searchId,
    retry: false,
  });

  const handleSearch = () => {
    if (orderId.trim()) {
      setSearchId(orderId.trim());
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  const status = (order?.status as OrderStatus) || "pending";
  const config = statusConfig[status] || statusConfig.pending;
  const StatusIcon = config.icon;

  return (
    <div className="mx-auto max-w-lg p-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Check Order Status
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Enter your order ID to check the current status. For privacy, no personal information is displayed.
          </p>

          <div className="flex gap-2">
            <Input
              placeholder="Enter Order ID"
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              onKeyDown={handleKeyDown}
              data-testid="input-order-id"
            />
            <Button
              onClick={handleSearch}
              disabled={!orderId.trim() || isLoading}
              data-testid="button-search-order"
            >
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            </Button>
          </div>

          {searchId && !isLoading && (
            <>
              {error || !order ? (
                <Card className="border-destructive/50 bg-destructive/10 p-4 text-center">
                  <XCircle className="mx-auto mb-2 h-8 w-8 text-destructive" />
                  <p className="font-medium" data-testid="text-order-not-found">
                    Order not found
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Please check your order ID and try again.
                  </p>
                </Card>
              ) : (
                <Card className="p-4">
                  <div className="mb-4 flex items-center justify-between gap-2">
                    <div>
                      <p className="text-sm text-muted-foreground">Order ID</p>
                      <code className="text-sm font-medium" data-testid="text-found-order-id">
                        {order.id}
                      </code>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={config.variant} data-testid="badge-order-status">
                        <StatusIcon className="mr-1 h-3 w-3" />
                        {config.label}
                      </Badge>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => queryClient.invalidateQueries({ queryKey: ["/api/orders/status", searchId] })}
                        data-testid="button-refresh-status"
                      >
                        <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
                      </Button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Total</p>
                      <p className="font-medium" data-testid="text-order-total">
                        {order.total?.toFixed(2)} €
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Payment</p>
                      <p className="font-medium" data-testid="text-order-crypto">
                        {order.cryptoCurrency || "N/A"}
                      </p>
                    </div>
                    {order.createdAt && (
                      <div className="col-span-2">
                        <p className="text-muted-foreground">Date</p>
                        <p className="font-medium" data-testid="text-order-date">
                          {new Date(order.createdAt).toLocaleDateString("en-GB", {
                            day: "2-digit",
                            month: "2-digit",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                    )}
                  </div>
                </Card>
              )}
            </>
          )}

          <p className="text-xs text-muted-foreground">
            For privacy reasons, we do not display shipping addresses or email on this page.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

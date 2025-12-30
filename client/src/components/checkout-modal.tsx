import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useCart } from "@/lib/cart";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { CryptoRates, Wallet } from "@shared/schema";
import { Loader2, Copy, Check, Package } from "lucide-react";
import { SiBitcoin, SiEthereum, SiTether } from "react-icons/si";

interface CheckoutModalProps {
  open: boolean;
  onClose: () => void;
}

type Step = "details" | "payment" | "confirm";

export function CheckoutModal({ open, onClose }: CheckoutModalProps) {
  const { cart, cartTotal, clearCart } = useCart();
  const { toast } = useToast();

  const [step, setStep] = useState<Step>("details");
  const [email, setEmail] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [selectedCrypto, setSelectedCrypto] = useState<string>("btc");
  const [txHash, setTxHash] = useState("");
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [orderId, setOrderId] = useState<string | null>(null);

  const { data: rates } = useQuery<CryptoRates>({
    queryKey: ["/api/crypto/rates"],
    enabled: open,
  });

  const { data: wallets } = useQuery<Wallet[]>({
    queryKey: ["/api/wallets"],
    enabled: open,
  });

  const createOrderMutation = useMutation({
    mutationFn: async (data: {
      email: string;
      shippingAddress: string;
      items: typeof cart;
      total: number;
      cryptoCurrency: string;
    }) => {
      const res = await apiRequest("POST", "/api/orders", data);
      return res.json();
    },
    onSuccess: (data) => {
      setOrderId(data.orderId);
      setStep("payment");
      queryClient.invalidateQueries({ queryKey: ["/api/orders/ticker"] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create order. Please try again.",
        variant: "destructive",
      });
    },
  });

  const submitTxHashMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("PATCH", `/api/orders/${orderId}/tx`, { txHash });
      return res.json();
    },
    onSuccess: () => {
      setStep("confirm");
      clearCart();
      queryClient.invalidateQueries({ queryKey: ["/api/orders/ticker"] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to submit transaction hash. Please try again.",
        variant: "destructive",
      });
    },
  });

  const selectedWallet = wallets?.find(
    (w) => w.currency.toLowerCase() === selectedCrypto && w.isActive
  );

  const cryptoAmount =
    rates && selectedCrypto === "btc"
      ? (cartTotal / rates.btc).toFixed(6)
      : rates && selectedCrypto === "eth"
        ? (cartTotal / rates.eth).toFixed(4)
        : rates && selectedCrypto === "usdt"
          ? (cartTotal / rates.usdt).toFixed(2)
          : "0";

  const handleCopyAddress = () => {
    if (selectedWallet?.address) {
      navigator.clipboard.writeText(selectedWallet.address);
      setCopiedAddress(true);
      setTimeout(() => setCopiedAddress(false), 2000);
    }
  };

  const handleCreateOrder = () => {
    if (!email || !shippingAddress) {
      toast({
        title: "Missing information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }
    createOrderMutation.mutate({
      email,
      shippingAddress,
      items: cart,
      total: cartTotal,
      cryptoCurrency: selectedCrypto.toUpperCase(),
    });
  };

  const handleSubmitTxHash = () => {
    if (!txHash) {
      toast({
        title: "Missing transaction hash",
        description: "Please enter your transaction hash.",
        variant: "destructive",
      });
      return;
    }
    submitTxHashMutation.mutate();
  };

  const handleClose = () => {
    if (step === "confirm") {
      setStep("details");
      setEmail("");
      setShippingAddress("");
      setSelectedCrypto("btc");
      setTxHash("");
      setOrderId(null);
    }
    onClose();
  };

  const cryptoOptions = [
    { value: "btc", label: "Bitcoin (BTC)", icon: SiBitcoin, color: "#f7931a" },
    { value: "eth", label: "Ethereum (ETH)", icon: SiEthereum, color: "#627eea" },
    { value: "usdt", label: "Tether (USDT)", icon: SiTether, color: "#26a17b" },
  ];

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            {step === "details" && "Shipping Details"}
            {step === "payment" && "Complete Payment"}
            {step === "confirm" && "Order Confirmed"}
          </DialogTitle>
        </DialogHeader>

        {step === "details" && (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              We need your details to fulfill your order.{" "}
              <strong>We never send emails or share your data.</strong>
            </p>

            <div className="space-y-2">
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                data-testid="input-email"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Shipping Address *</Label>
              <Textarea
                id="address"
                placeholder={`Full name\nStreet and number\nCity, Postal Code\nCountry\n\nAdditional instructions (optional)`}
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                rows={6}
                className="resize-none"
                data-testid="input-address"
              />
            </div>

            <Separator />

            <div className="space-y-2">
              <Label>Select Payment Method</Label>
              <RadioGroup value={selectedCrypto} onValueChange={setSelectedCrypto}>
                {cryptoOptions.map((option) => (
                  <div key={option.value} className="flex items-center space-x-3">
                    <RadioGroupItem
                      value={option.value}
                      id={option.value}
                      data-testid={`radio-${option.value}`}
                    />
                    <Label
                      htmlFor={option.value}
                      className="flex cursor-pointer items-center gap-2"
                    >
                      <option.icon style={{ color: option.color }} className="h-5 w-5" />
                      {option.label}
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            </div>

            <Card className="p-4">
              <div className="flex justify-between">
                <span>Total:</span>
                <span className="font-semibold">{cartTotal.toFixed(2)} €</span>
              </div>
              <div className="mt-1 flex justify-between text-sm text-muted-foreground">
                <span>≈ {cryptoAmount} {selectedCrypto.toUpperCase()}</span>
              </div>
            </Card>

            <Button
              onClick={handleCreateOrder}
              disabled={createOrderMutation.isPending}
              className="w-full"
              data-testid="button-continue-payment"
            >
              {createOrderMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Continue to Payment
            </Button>
          </div>
        )}

        {step === "payment" && (
          <div className="space-y-4">
            <Card className="p-4">
              <p className="mb-2 text-sm font-medium">Send exactly:</p>
              <p className="text-2xl font-bold text-primary" data-testid="text-crypto-amount">
                {cryptoAmount} {selectedCrypto.toUpperCase()}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                ({cartTotal.toFixed(2)} €)
              </p>
            </Card>

            {selectedWallet ? (
              <Card className="p-4">
                <p className="mb-2 text-sm font-medium">To this address:</p>
                <div className="flex items-center gap-2">
                  <code
                    className="flex-1 break-all rounded bg-muted p-2 text-sm"
                    data-testid="text-wallet-address"
                  >
                    {selectedWallet.address}
                  </code>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={handleCopyAddress}
                    data-testid="button-copy-address"
                  >
                    {copiedAddress ? (
                      <Check className="h-4 w-4 text-green-500" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
                {selectedWallet.label && (
                  <p className="mt-2 text-xs text-muted-foreground">{selectedWallet.label}</p>
                )}
              </Card>
            ) : (
              <Card className="p-4 text-center text-muted-foreground">
                No wallet configured for {selectedCrypto.toUpperCase()}
              </Card>
            )}

            <div className="space-y-2">
              <Label htmlFor="txHash">Transaction Hash *</Label>
              <Input
                id="txHash"
                placeholder="Enter your transaction hash after payment"
                value={txHash}
                onChange={(e) => setTxHash(e.target.value)}
                data-testid="input-tx-hash"
              />
              <p className="text-xs text-muted-foreground">
                After sending the payment, paste the transaction hash here for verification.
              </p>
            </div>

            <Button
              onClick={handleSubmitTxHash}
              disabled={submitTxHashMutation.isPending || !txHash}
              className="w-full"
              data-testid="button-submit-tx"
            >
              {submitTxHashMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Submit Transaction Hash
            </Button>

            {orderId && (
              <p className="text-center text-sm text-muted-foreground">
                Order ID: <code className="rounded bg-muted px-1">{orderId}</code>
              </p>
            )}
          </div>
        )}

        {step === "confirm" && (
          <div className="space-y-4 py-4 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
              <Check className="h-8 w-8 text-green-600 dark:text-green-400" />
            </div>
            <h3 className="text-xl font-semibold" data-testid="text-order-success">
              Order Submitted!
            </h3>
            <p className="text-muted-foreground">
              Your order has been received. We will verify your transaction and process your order.
            </p>
            {orderId && (
              <Card className="p-4 space-y-2">
                <p className="text-sm font-medium">Save your Order ID:</p>
                <div className="flex items-center justify-center gap-2">
                  <code className="text-lg font-mono bg-muted px-2 py-1 rounded" data-testid="text-order-id">
                    {orderId}
                  </code>
                  <Button 
                    size="icon" 
                    variant="outline"
                    onClick={() => {
                      navigator.clipboard.writeText(orderId);
                    }}
                    data-testid="button-copy-order-id"
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Use this ID to check your order status
                </p>
              </Card>
            )}
            <p className="text-sm text-muted-foreground">
              You can check your order status on the{" "}
              <a href="/order-status" className="text-primary underline">
                Order Status
              </a>{" "}
              page.
            </p>
            <Button onClick={handleClose} className="w-full" data-testid="button-close-checkout">
              Close
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

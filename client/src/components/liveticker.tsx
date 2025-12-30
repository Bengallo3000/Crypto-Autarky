import { useQuery } from "@tanstack/react-query";
import type { TickerItem } from "@shared/schema";

export function LiveTicker() {
  const { data: ticker } = useQuery<TickerItem[]>({
    queryKey: ["/api/orders/ticker"],
    refetchInterval: 10000,
  });

  if (!ticker || ticker.length === 0) {
    return null;
  }

  const item = ticker[0];

  return (
    <div
      className="bg-primary/90 py-2 text-center text-sm text-primary-foreground"
      data-testid="liveticker"
    >
      <span className="mr-2 inline-block h-2 w-2 animate-pulse rounded-full bg-green-400" />
      {item.message} (before {item.timeAgo}s)
    </div>
  );
}

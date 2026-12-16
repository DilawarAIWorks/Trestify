import type { Product } from "@/types/product";

// Only the trusted commerce adapter may supply a dated US snapshot.
export function MarketData({ data }: { data: Product["marketData"] }) {
  if (!data) return null;
  return (
    <div className="my-3 text-sm">
      {data.price != null && <p>US price · ${data.price.toFixed(2)}</p>}
      {data.rating != null && <p>{data.rating} / 5 {data.reviews != null && `(${data.reviews} reviews)`}</p>}
      <p className="text-xs text-muted">
        Amazon US · <time dateTime={data.checkedAt}>{new Date(data.checkedAt).toUTCString()}</time>
        {" "}· Check Amazon for the current price.
      </p>
    </div>
  );
}

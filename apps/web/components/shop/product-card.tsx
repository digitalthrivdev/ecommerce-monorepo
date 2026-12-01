import Link from "next/link";
import { Package } from "lucide-react";

import { productPath } from "@/lib/paths";
import type { CatalogProduct } from "@/lib/types";
import { cardOffer, cn, formatMoney } from "@/lib/utils";

function discountPercent(price: string, compareAtPrice: string | null | undefined): number | null {
  if (!compareAtPrice) return null;
  const p = Number(price);
  const c = Number(compareAtPrice);
  if (!Number.isFinite(p) || !Number.isFinite(c) || c <= p) return null;
  return Math.round(((c - p) / c) * 100);
}

export function ProductCard({
  product,
  currency,
  className,
}: {
  product: CatalogProduct;
  currency: string;
  className?: string;
}) {
  const offer = product.variants.length > 0 ? cardOffer(product.variants) : null;
  const discount = offer ? discountPercent(offer.price, offer.compareAtPrice) : null;
  const isSoldOut = !offer || !offer.inStock;

  return (
    <Link
      href={productPath(product.slug || product.productId)}
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-md border border-gray-200 bg-white transition-shadow duration-200 hover:shadow-md",
        className,
      )}
    >
      <div className="relative aspect-square w-full overflow-hidden bg-gray-50">
        {product.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- product images can be on any host
          <img
            src={product.imageUrl}
            alt={product.name}
            loading="lazy"
            className={cn(
              "size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]",
              isSoldOut && "opacity-40",
            )}
          />
        ) : (
          <div className="flex size-full items-center justify-center">
            <Package className="size-10 text-muted-foreground/40" aria-hidden />
          </div>
        )}

        {isSoldOut && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/25">
            <span className="rounded bg-black/85 px-2 py-1 text-[11px] font-bold text-white">Out of stock</span>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-1 px-2.5 py-2.5">
        <p className="line-clamp-2 min-h-[2.25rem] text-[13px] leading-snug text-gray-800">{product.name}</p>

        {offer ? (
          <div className="flex flex-wrap items-baseline gap-1.5">
            <span className="text-[15px] font-bold text-gray-900">
              {offer.varies ? `From ${formatMoney(offer.price, currency)}` : formatMoney(offer.price, currency)}
            </span>
            {offer.compareAtPrice && (
              <span className="text-xs text-gray-400 line-through">{formatMoney(offer.compareAtPrice, currency)}</span>
            )}
            {discount != null && <span className="text-xs font-semibold text-emerald-600">{discount}% off</span>}
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">Unavailable</p>
        )}

        {product.rating && Number(product.rating.count) > 0 && (
          <div className="mt-0.5 flex items-center gap-1.5">
            <span className="inline-flex items-center rounded bg-emerald-600 px-1.5 py-0.5 text-[11px] font-bold text-white">
              {Number(product.rating.average).toFixed(1)} ★
            </span>
            <span className="text-[11px] text-gray-400">{product.rating.count}</span>
          </div>
        )}
      </div>
    </Link>
  );
}

export function ProductGrid({
  products,
  currency,
  className,
}: {
  products: CatalogProduct[];
  currency: string;
  className?: string;
}) {
  return (
    <ul className={cn("grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 md:grid-cols-4 lg:grid-cols-4", className)}>
      {products.map((product) => (
        <li key={product.productId}>
          <ProductCard product={product} currency={currency} />
        </li>
      ))}
    </ul>
  );
}

import Link from "next/link";

import { listingHref } from "@/lib/paths";
import { cn } from "@/lib/utils";

export type ListingParams = {
  q?: string;
  brand?: string;
  minPrice?: string | number;
  maxPrice?: string | number;
  inStock?: string | boolean;
  sortBy?: string;
};

export function Pagination({
  path,
  params,
  page,
  total,
  pageSize,
}: {
  path: string;
  params: ListingParams;
  page: number;
  total: number;
  pageSize: number;
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (pages <= 1) return null;
  return (
    <nav aria-label="Pages" className="mt-8 flex items-center justify-center gap-3 text-sm">
      {page > 1 ? (
        <Link
          href={listingHref(path, { ...params, page: page - 1 })}
          className="rounded-md border px-4 py-2 font-medium hover:bg-muted"
        >
          Previous
        </Link>
      ) : (
        <span className="rounded-md border px-4 py-2 text-muted-foreground">Previous</span>
      )}
      <p>
        Page {page} of {pages}
      </p>
      {page < pages ? (
        <Link
          href={listingHref(path, { ...params, page: page + 1 })}
          className="rounded-md border px-4 py-2 font-medium hover:bg-muted"
        >
          Next
        </Link>
      ) : (
        <span className="rounded-md border px-4 py-2 text-muted-foreground">Next</span>
      )}
    </nav>
  );
}

const SORT_OPTIONS = [
  { id: "", label: "Relevance" },
  { id: "newest", label: "Newest" },
  { id: "price_asc", label: "Price: Low to High" },
  { id: "price_desc", label: "Price: High to Low" },
];

/** Sticky left filter column (desktop) + compact controls (mobile). */
export function ListingFilters({
  path,
  params,
  brands,
  total,
}: {
  path: string;
  params: ListingParams;
  brands: { id: string; name: string }[];
  total?: number;
}) {
  const currentSort = params.sortBy ?? "";
  const inStockActive = Boolean(params.inStock && String(params.inStock) !== "false");

  return (
    <aside className="w-full lg:sticky lg:top-[7.5rem] lg:w-56 lg:shrink-0 lg:self-start">
      <div className="rounded-md border border-gray-200 bg-white">
        <div className="border-b border-gray-100 px-4 py-3">
          <p className="text-sm font-bold text-gray-900">Filters</p>
          {typeof total === "number" && (
            <p className="mt-0.5 text-xs text-muted-foreground">
              {total >= 1000 ? "1000+" : total} {total === 1 ? "Product" : "Products"}
            </p>
          )}
        </div>

        <div className="border-b border-gray-100 px-4 py-3">
          <p className="mb-2 text-xs font-bold uppercase tracking-wider text-gray-500">Sort by</p>
          <div className="flex flex-col gap-1">
            {SORT_OPTIONS.map((option) => (
              <Link
                key={option.id}
                href={listingHref(path, { ...params, sortBy: option.id || undefined })}
                className={cn(
                  "rounded-md px-2.5 py-1.5 text-sm transition",
                  currentSort === option.id
                    ? "bg-primary/10 font-semibold text-primary"
                    : "text-gray-700 hover:bg-gray-50",
                )}
              >
                {option.label}
              </Link>
            ))}
          </div>
        </div>

        <div className="border-b border-gray-100 px-4 py-3">
          <p className="mb-2 text-xs font-bold uppercase tracking-wider text-gray-500">Availability</p>
          <Link
            href={listingHref(path, { ...params, inStock: inStockActive ? undefined : "true" })}
            className={cn(
              "flex items-center gap-2 rounded-md px-2.5 py-1.5 text-sm transition",
              inStockActive ? "bg-primary/10 font-semibold text-primary" : "text-gray-700 hover:bg-gray-50",
            )}
          >
            <span
              className={cn(
                "flex size-4 items-center justify-center rounded border text-[10px]",
                inStockActive ? "border-primary bg-primary text-white" : "border-gray-300",
              )}
            >
              {inStockActive ? "✓" : ""}
            </span>
            In stock only
          </Link>
        </div>

        {brands.length > 0 && (
          <div className="px-4 py-3">
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-gray-500">Brand</p>
            <div className="flex max-h-56 flex-col gap-1 overflow-y-auto">
              <Link
                href={listingHref(path, { ...params, brand: undefined })}
                className={cn(
                  "rounded-md px-2.5 py-1.5 text-sm transition",
                  !params.brand ? "bg-primary/10 font-semibold text-primary" : "text-gray-700 hover:bg-gray-50",
                )}
              >
                All brands
              </Link>
              {brands.map((brand) => (
                <Link
                  key={brand.id}
                  href={listingHref(path, { ...params, brand: brand.id })}
                  className={cn(
                    "rounded-md px-2.5 py-1.5 text-sm transition",
                    params.brand === brand.id
                      ? "bg-primary/10 font-semibold text-primary"
                      : "text-gray-700 hover:bg-gray-50",
                  )}
                >
                  {brand.name}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}

export function BrandFilters({
  path,
  params,
  brands,
  brandId,
  total,
}: {
  path: string;
  params: ListingParams;
  brands: { id: string; name: string }[];
  brandId?: string;
  total?: number;
}) {
  return <ListingFilters path={path} params={{ ...params, brand: brandId }} brands={brands} total={total} />;
}

export function ListingResultMeta({
  title,
  page,
  pageSize,
  total,
}: {
  title: string;
  page: number;
  pageSize: number;
  total: number;
}) {
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);
  return (
    <div className="mb-4">
      <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">{title}</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Showing {from}-{to} out of {total} products
      </p>
    </div>
  );
}

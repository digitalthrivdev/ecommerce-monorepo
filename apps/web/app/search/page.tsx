import type { Metadata } from "next";
import Link from "next/link";

import { QuickSearch } from "@/components/quick-search";
import { BrandFilters, ListingResultMeta, Pagination } from "@/components/shop/listing";
import { ProductGrid } from "@/components/shop/product-card";
import { listBrands, listProducts, LISTING_PAGE_SIZE } from "@/lib/catalog";
import { getSettings } from "@/lib/website";

type Props = PageProps<"/search">;
export async function generateMetadata(): Promise<Metadata> {
  return { title: "Shop", description: "Browse and search our products", robots: { index: false, follow: true } };
}

export default async function SearchPage({ searchParams }: Props) {
  const params = await searchParams;
  const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);
  const q = (first(params.q) ?? "").trim();
  const brand = first(params.brand);
  const inStock = first(params.inStock);
  const sortBy = first(params.sortBy);
  const page = Math.max(1, Math.floor(Number(first(params.page)) || 1));
  const filterParams = { q, brand, inStock, sortBy };
  const [result, brands, settings] = await Promise.all([
    listProducts({ search: q, brandId: brand, inStock, sortBy, page }),
    listBrands(),
    getSettings(),
  ]);

  return (
    <section className="site-shell py-5 sm:py-7">
      <div className="mb-5">
        <QuickSearch
          initialQuery={q}
          currency={settings.currency}
          placeholder="Search products by name, brand, or category..."
          inputClassName="h-11 rounded-md text-sm px-11"
        />
      </div>

      <div className="flex flex-col gap-5 lg:flex-row lg:gap-6">
        <BrandFilters path="/search" params={filterParams} brands={brands.items} brandId={brand} total={result.total} />
        <div className="min-w-0 flex-1">
          <ListingResultMeta
            title={q ? `Results for “${q}”` : "Products For You"}
            page={page}
            pageSize={LISTING_PAGE_SIZE}
            total={result.total}
          />
          {result.items.length ? (
            <ProductGrid products={result.items} currency={settings.currency} />
          ) : (
            <p className="rounded-md border p-8 text-center text-muted-foreground">
              {q ? (
                "No matching products. Try another search or filter."
              ) : (
                <>
                  Choose a category or{" "}
                  <Link className="underline" href="/">
                    browse the home page
                  </Link>
                  .
                </>
              )}
            </p>
          )}
          <Pagination path="/search" params={filterParams} page={page} total={result.total} pageSize={LISTING_PAGE_SIZE} />
        </div>
      </div>
    </section>
  );
}

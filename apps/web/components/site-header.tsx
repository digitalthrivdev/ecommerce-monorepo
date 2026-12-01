import Link from "next/link";
import { Search, ShoppingBag, UserRound } from "lucide-react";

import { BrandMark } from "@/components/brand-mark";
import { CategoryNav } from "@/components/category-nav";
import { QuickSearch } from "@/components/quick-search";
import type { CategoryTab, Website } from "@/lib/types";

type Props = {
  website: Website;
  cartCount?: number;
  currency?: string;
  categoryTabs?: CategoryTab[];
  activeCategorySlug?: string | null;
};

export function SiteHeader({
  website,
  cartCount = 0,
  currency = "INR",
  categoryTabs = [],
  activeCategorySlug = null,
}: Props) {
  const { business } = website;

  return (
    <header className="sticky top-0 z-40 border-b border-gray-100 bg-white/95 backdrop-blur-md">
      <div className="site-shell flex h-16 items-center gap-3 sm:gap-5 md:h-[72px]">
        <Link href="/" className="flex shrink-0 items-center gap-2 font-bold">
          <BrandMark appName={business.appName} logoUrl={business.logoUrl} />
          <span className="text-lg font-black tracking-tight text-primary sm:text-xl">
            {business.appName}
          </span>
        </Link>

        <div className="hidden min-w-0 flex-1 md:block">
          <QuickSearch
            currency={currency}
            placeholder="Try searching for products, brands…"
            inputClassName="h-11 rounded-md border-gray-300 bg-white text-sm"
          />
        </div>

        <nav aria-label="Main navigation" className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2">
          <Link
            href="/search"
            aria-label="Search products"
            className="flex size-10 items-center justify-center rounded-md text-gray-600 transition hover:bg-gray-100 hover:text-gray-900 md:hidden"
          >
            <Search className="size-5" />
          </Link>

          <Link
            href="/account"
            aria-label="Account"
            className="hidden h-10 items-center gap-1.5 rounded-md px-2.5 text-gray-700 transition hover:bg-gray-100 hover:text-gray-900 sm:flex"
          >
            <UserRound className="size-5" />
            <span className="text-xs font-semibold">Profile</span>
          </Link>
          <Link
            href="/account"
            aria-label="Account"
            className="flex size-10 items-center justify-center rounded-md text-gray-700 transition hover:bg-gray-100 hover:text-gray-900 sm:hidden"
          >
            <UserRound className="size-5" />
          </Link>

          <Link
            href="/cart"
            aria-label="Shopping cart"
            className="relative flex h-10 items-center gap-1.5 rounded-md px-2.5 text-gray-700 transition hover:bg-gray-100 hover:text-gray-900"
          >
            <span className="relative flex items-center justify-center">
              <ShoppingBag className="size-5" />
              {cartCount > 0 && (
                <span className="absolute -right-2 -top-2 flex size-4.5 items-center justify-center rounded-full bg-primary text-[10px] font-black text-primary-foreground">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </span>
            <span className="hidden text-xs font-semibold sm:inline">Cart</span>
          </Link>
        </nav>
      </div>

      <CategoryNav tabs={categoryTabs} activeSlug={activeCategorySlug} />
    </header>
  );
}

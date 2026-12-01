import Link from "next/link";

import type { CategoryTab } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Meesho-style text category row under the main header. */
export function CategoryNav({
  tabs = [],
  activeSlug,
}: {
  tabs?: CategoryTab[];
  activeSlug?: string | null;
}) {
  if (!tabs.length) return null;

  return (
    <nav aria-label="Categories" className="hidden border-b border-gray-100 bg-white md:block">
      <div className="site-shell flex items-center gap-0.5 overflow-x-auto scrollbar-none">
        <Link
          href="/"
          className={cn(
            "relative shrink-0 px-3 py-2.5 text-[13px] font-medium transition whitespace-nowrap",
            !activeSlug
              ? "text-primary after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:rounded-full after:bg-primary"
              : "text-gray-700 hover:text-gray-900",
          )}
        >
          Popular
        </Link>
        {tabs.map((tab) => {
          const isActive = activeSlug === tab.category.slug;
          return (
            <Link
              key={tab.id}
              href={`/c/${encodeURIComponent(tab.category.slug)}`}
              className={cn(
                "relative shrink-0 px-3 py-2.5 text-[13px] font-medium transition whitespace-nowrap",
                isActive
                  ? "text-primary after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:rounded-full after:bg-primary"
                  : "text-gray-700 hover:text-gray-900",
              )}
            >
              {tab.category.name}
              {tab.badge ? (
                <span className="ml-1 rounded bg-red-500 px-1 py-px text-[9px] font-bold text-white align-super">
                  {tab.badge}
                </span>
              ) : null}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

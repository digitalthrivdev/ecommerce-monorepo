import Link from "next/link";

import type { CategoryTab } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Compact mobile category chips (desktop uses CategoryNav in the header). */
export function CategoryTabs({
  tabs = [],
  activeSlug,
}: {
  tabs?: CategoryTab[];
  activeSlug?: string | null;
}) {
  if (!tabs || tabs.length === 0) return null;

  return (
    <div className="w-full border-b border-gray-100 bg-white md:hidden">
      <div className="flex items-center gap-2 overflow-x-auto px-3 py-2.5 scrollbar-none">
        <Link
          href="/"
          className={cn(
            "shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition",
            !activeSlug
              ? "bg-primary text-primary-foreground"
              : "bg-gray-100 text-gray-700 hover:bg-gray-200",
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
                "shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition whitespace-nowrap",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200",
              )}
            >
              {tab.category.name}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

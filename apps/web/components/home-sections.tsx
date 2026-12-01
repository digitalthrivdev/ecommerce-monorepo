import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";

import { BannerCarousel } from "@/components/banner-carousel";
import { CategoryTile } from "@/components/category-tile";
import { ProductGrid } from "@/components/shop/product-card";
import { TrustStrip } from "@/components/trust-strip";
import { productPath } from "@/lib/paths";
import type { HomeFeed, HomeLink, PublicSettings, SectionBackground } from "@/lib/types";
import { cn } from "@/lib/utils";

const WEB_SECTION_TYPES = new Set<string>([
  "banner_carousel",
  "category_grid",
  "subcategory_grid",
  "category_collection",
  "image_tiles",
  "offer_strip",
  "product_rail",
  "deals_rail",
  "brand_rail",
  "category_deals",
  "sale_hero",
]);

function linkHref(link: HomeLink) {
  if (link.type === "category") return `/c/${encodeURIComponent(link.category.slug)}`;
  if (link.type === "product") return productPath(link.product.slug || link.product.id);
  return null;
}

function Linked({ link, children }: { link: HomeLink; children: ReactNode }) {
  const href = linkHref(link);
  return href ? <Link href={href} className="block">{children}</Link> : <>{children}</>;
}

/** The home sections from Appearance that the website can show, in the admin's order. */
export function shownSections(feed: HomeFeed) {
  return feed.sections.filter((section) => WEB_SECTION_TYPES.has(section.type));
}

function Band({
  background,
  children,
  fullBleed = false,
  tight = false,
}: {
  background: SectionBackground;
  children: ReactNode;
  fullBleed?: boolean;
  tight?: boolean;
}) {
  if (fullBleed) {
    return <section className="w-full">{children}</section>;
  }
  if (!background) {
    return (
      <section className={cn("site-shell", tight ? "py-5" : "py-6 sm:py-7")}>{children}</section>
    );
  }
  const style = { backgroundColor: background.color, color: background.textColor } satisfies CSSProperties;
  return (
    <section style={style} className="w-full">
      <div className={cn("site-shell", tight ? "py-6" : "py-7 sm:py-8")}>{children}</div>
    </section>
  );
}

function Heading({
  title,
  description,
  tinted,
  href,
}: {
  title: string | null;
  description: string | null;
  tinted: boolean;
  href?: string | null;
}) {
  if (!title && !description) return null;
  return (
    <div className="mb-4 flex items-end justify-between gap-3">
      <div className="min-w-0">
        {title && <h2 className="text-lg font-bold sm:text-xl">{title}</h2>}
        {description && (
          <p className={cn("mt-0.5 text-sm", tinted ? "opacity-85" : "text-muted-foreground")}>{description}</p>
        )}
      </div>
      {href && (
        <Link href={href} className="shrink-0 text-xs font-bold tracking-wide text-primary uppercase hover:underline">
          View all &gt;
        </Link>
      )}
    </div>
  );
}

function Rail({ children }: { children: ReactNode }) {
  return (
    <div className="scrollbar-none -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-4 px-4 pb-1 sm:-mx-5 sm:scroll-px-5 sm:px-5 sm:gap-4">
      {children}
    </div>
  );
}

function SectionContent({ section, currency }: { section: HomeFeed["sections"][number]; currency: string }) {
  const tinted = section.background !== null;

  switch (section.type) {
    case "banner_carousel": {
      return <BannerCarousel banners={section.banners} autoplay={section.autoplay} fullBleed />;
    }

    case "category_grid":
    case "subcategory_grid":
      return (
        <>
          <Heading title={section.title} description={section.description} tinted={tinted} />
          <div className="grid grid-cols-4 gap-x-3 gap-y-4 sm:grid-cols-6 md:grid-cols-8 lg:gap-x-4">
            {section.categories.map((category) => (
              <Link key={category.id} href={`/c/${encodeURIComponent(category.slug)}`}>
                <CategoryTile name={category.name} imageUrl={category.imageUrl} arched />
              </Link>
            ))}
          </div>
        </>
      );

    case "category_collection":
      return (
        <>
          <Heading title={section.title} description={section.description} tinted={tinted} />
          <div className="grid grid-cols-3 gap-x-3 gap-y-4 sm:grid-cols-4 lg:grid-cols-6 lg:gap-x-4">
            {section.items.map((item) => (
              <Link key={item.id} href={`/c/${encodeURIComponent(item.category.slug)}`}>
                <CategoryTile
                  name={item.label}
                  imageUrl={item.imageUrl ?? item.category.imageUrl}
                  badge={item.badge}
                  arched
                />
              </Link>
            ))}
          </div>
        </>
      );

    case "image_tiles": {
      const tiles = section.tiles.map((tile) => (
        <Linked key={tile.id} link={tile.link}>
          <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-muted ring-1 ring-black/5">
            {/* eslint-disable-next-line @next/next/no-img-element -- tile images can be on any host */}
            <img src={tile.imageUrl} alt="" loading="lazy" className="size-full object-cover" />
            {tile.buttonLabel && (
              <span className="absolute bottom-3 left-3 rounded-md bg-white px-3 py-1 text-sm font-semibold text-black shadow">
                {tile.buttonLabel}
              </span>
            )}
          </div>
        </Linked>
      ));
      return (
        <>
          <Heading title={section.title} description={section.description} tinted={tinted} />
          {section.layout === "carousel" ? (
            <Rail>
              {tiles.map((tile, index) => (
                <div key={section.tiles[index]?.id ?? index} className="w-[70%] shrink-0 snap-start sm:w-[calc(33.333%-0.7rem)]">
                  {tile}
                </div>
              ))}
            </Rail>
          ) : (
            <div className={cn("grid grid-cols-2 gap-3", section.columns === 3 ? "md:grid-cols-3" : "md:grid-cols-4")}>
              {tiles}
            </div>
          )}
        </>
      );
    }

    case "offer_strip":
      return (
        <div
          style={{ backgroundColor: section.backgroundColor, color: section.textColor }}
          className="flex items-center gap-5 overflow-hidden rounded-xl px-5 py-5 shadow-sm sm:px-8"
        >
          <div className="min-w-0 flex-1">
            <p className="text-lg font-bold sm:text-xl">{section.title}</p>
            {section.subtitle && <p className="mt-1 text-sm opacity-85">{section.subtitle}</p>}
          </div>
          <div className="flex items-center gap-4">
            {section.imageUrl && (
              // eslint-disable-next-line @next/next/no-img-element -- offer images can be on any host
              <img src={section.imageUrl} alt="" loading="lazy" className="h-16 w-auto shrink-0 object-contain sm:h-20" />
            )}
            {linkHref(section.link) && (
              <Link
                href={linkHref(section.link)!}
                className="shrink-0 rounded-md bg-white/20 px-4 py-2 text-sm font-semibold"
              >
                Shop now
              </Link>
            )}
          </div>
        </div>
      );

    case "product_rail":
    case "deals_rail": {
      const viewAll =
        section.type === "product_rail" && "category" in section && section.category
          ? `/c/${encodeURIComponent(section.category.slug)}`
          : null;
      return (
        <>
          <Heading title={section.title} description={section.description} tinted={tinted} href={viewAll} />
          <ProductGrid products={section.products} currency={currency} />
        </>
      );
    }

    case "brand_rail":
      return (
        <>
          <Heading title={section.title} description={section.description} tinted={tinted} />
          <div className="flex flex-wrap gap-2.5">
            {section.brands.map((brand) => (
              <Link
                key={brand.id}
                href={`/search?brand=${encodeURIComponent(brand.id)}`}
                className="flex min-w-28 flex-col items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 transition hover:border-primary hover:shadow-xs"
              >
                {brand.logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={brand.logoUrl} alt="" className="h-8 w-auto object-contain" />
                ) : null}
                <span className="text-xs font-semibold text-gray-800">{brand.name}</span>
              </Link>
            ))}
          </div>
        </>
      );

    case "category_deals":
      return (
        <>
          <Heading title={section.title} description={section.description} tinted={tinted} />
          <div className="grid grid-cols-3 gap-x-3 gap-y-4 sm:grid-cols-4 md:grid-cols-6">
            {section.categories.map((category) => (
              <Link key={category.id} href={`/c/${encodeURIComponent(category.slug)}`}>
                <CategoryTile
                  name={category.name}
                  imageUrl={category.imageUrl}
                  badge={`${category.maxDiscountPercent}% off`}
                  arched
                />
              </Link>
            ))}
          </div>
        </>
      );

    case "sale_hero":
      return (
        <>
          <div className="mb-5 rounded-xl bg-primary px-5 py-7 text-primary-foreground sm:px-8">
            <h2 className="text-2xl font-extrabold sm:text-3xl">{section.title}</h2>
            {section.subtitle && <p className="mt-2">{section.subtitle}</p>}
            {section.tagline && <p className="mt-1 text-sm opacity-85">{section.tagline}</p>}
          </div>
          {section.deals && (
            <>
              <h3 className="mb-3 text-lg font-bold">{section.deals.label}</h3>
              <ProductGrid products={section.deals.products} currency={currency} />
            </>
          )}
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {section.categories.map((category) => (
              <Link key={category.id} href={`/c/${encodeURIComponent(category.slug)}`}>
                <CategoryTile
                  name={category.name}
                  imageUrl={category.imageUrl}
                  badge={category.maxDiscountPercent ? `${category.maxDiscountPercent}% off` : null}
                  arched
                />
              </Link>
            ))}
          </div>
        </>
      );

    case "buy_again":
      return <Heading title={section.title ?? "Buy again"} description={section.description} tinted={tinted} />;
  }
}

/** The app's home screen sections from Appearance, laid out for the web. */
export function HomeSections({
  sections,
  currency,
  settings,
}: {
  sections: HomeFeed["sections"];
  currency: string;
  settings?: PublicSettings;
}) {
  const trustAfterIndex = sections.findIndex((section) => section.type === "banner_carousel");

  return (
    <>
      {sections.map((section, index) => (
        <div key={section.id}>
          <Band
            background={section.background}
            fullBleed={section.type === "banner_carousel" || section.type === "offer_strip"}
            tight={section.type === "category_grid" || section.type === "category_collection"}
          >
            {section.type === "offer_strip" ? (
              <div className="site-shell py-4">
                <SectionContent section={section} currency={currency} />
              </div>
            ) : (
              <SectionContent section={section} currency={currency} />
            )}
          </Band>
          {settings && trustAfterIndex >= 0 && index === trustAfterIndex && <TrustStrip settings={settings} />}
        </div>
      ))}
      {settings && trustAfterIndex < 0 && <TrustStrip settings={settings} />}
    </>
  );
}

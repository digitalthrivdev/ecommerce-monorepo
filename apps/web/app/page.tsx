import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";

import { CategoryTabs } from "@/components/category-tabs";
import { HomeSections, shownSections } from "@/components/home-sections";
import { TrustStrip } from "@/components/trust-strip";
import { getHomeFeed, getSettings, getWebsite } from "@/lib/website";

export async function generateMetadata(): Promise<Metadata> {
  const { business } = await getWebsite();
  return { title: { absolute: business.appName } };
}

export default async function HomePage() {
  const [website, feed, settings] = await Promise.all([
    getWebsite(),
    getHomeFeed().catch(() => null),
    getSettings(),
  ]);
  const { business, tagline } = website;
  const sections = feed ? shownSections(feed) : [];
  const categoryTabs = feed?.categoryTabs ?? [];

  return (
    <div className="flex flex-col">
      <div className="border-b border-gray-100 bg-white p-3 md:hidden">
        <Link
          href="/search"
          className="flex h-11 items-center gap-2.5 rounded-md border border-gray-200 bg-gray-50/80 px-4 text-sm text-gray-400 active:bg-gray-100"
        >
          <Search className="size-4 text-gray-400" />
          <span>Search for products, brands…</span>
        </Link>
      </div>

      {categoryTabs.length > 0 && <CategoryTabs tabs={categoryTabs} />}

      {sections.length > 0 ? (
        <div id="shop" className="flex flex-col">
          <HomeSections sections={sections} currency={settings.currency} settings={settings} />
        </div>
      ) : (
        <>
          <section className="w-full bg-gradient-to-br from-primary to-primary-deep text-primary-foreground">
            <div className="site-shell flex flex-col items-start gap-5 py-14 sm:py-20">
              <h1 className="max-w-3xl text-4xl leading-tight font-extrabold sm:text-5xl">
                {tagline ?? `Discover ${business.name}`}
              </h1>
              <p className="max-w-2xl text-base opacity-90 sm:text-lg">
                Explore the collection, find what you need, and have it delivered to your door.
              </p>
              <Link
                href="/search"
                className="inline-flex h-11 items-center rounded-md bg-white px-6 text-sm font-bold text-neutral-900 shadow-md hover:opacity-90"
              >
                Shop Now
              </Link>
            </div>
          </section>
          <TrustStrip settings={settings} />
        </>
      )}
    </div>
  );
}

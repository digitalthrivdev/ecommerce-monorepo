import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";

import { ActionForm, SubmitButton } from "@/components/shop/action-form";
import { PincodeCheck } from "@/components/shop/pincode-check";
import { ProductGallery } from "@/components/shop/product-gallery";
import { ProductGrid } from "@/components/shop/product-card";
import { VariantPurchase } from "@/components/shop/variant-purchase";
import { TrustStrip } from "@/components/trust-strip";
import { reviewProduct, saveWishlist } from "@/lib/actions";
import { getCatalogProduct, listAddresses, listProducts, productReviews } from "@/lib/catalog";
import { productPath } from "@/lib/paths";
import { specificationsOf, formatDate, formatMoney, cardOffer } from "@/lib/utils";
import { findVariantFromParams } from "@/lib/variants";
import { getSettings, getSiteUrl } from "@/lib/website";
import { getCustomer } from "@/lib/session";

type Props = PageProps<"/p/[id]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [product, settings] = await Promise.all([getCatalogProduct((await params).id), getSettings()]);
  if (!product) return { title: "Product not found" };
  const offer = product.variants.length ? `From ${formatMoney(cardOffer(product.variants).price, settings.currency)}` : "";
  const description = (product.description || `${product.name} ${offer}`).slice(0, 200);
  const canonical = productPath(product.slug || product.productId);
  return {
    title: product.name,
    description,
    alternates: { canonical },
    openGraph: {
      type: "website",
      title: product.name,
      description,
      images: product.imageUrl ? [product.imageUrl] : undefined,
    },
  };
}

export default async function ProductPage({ params, searchParams }: Props) {
  const { id } = await params;
  const search = (await searchParams) ?? {};
  const [product, settings, reviews, siteUrl, customer] = await Promise.all([
    getCatalogProduct(id),
    getSettings(),
    productReviews(id).catch(() => null),
    getSiteUrl(),
    getCustomer(),
  ]);
  if (!product) notFound();

  const canonicalPath = productPath(product.slug || product.productId);
  const matchedVariant = findVariantFromParams(product.variants, product.options, search);
  const addresses = customer ? await listAddresses().then((r) => r.items).catch(() => []) : [];
  const images = product.images.length
    ? product.images
    : product.imageUrl
      ? [{ id: "primary", url: product.imageUrl, altText: product.name, variantId: null }]
      : [];
  const specs = specificationsOf(product.specifications);
  const offer = product.variants.length ? cardOffer(product.variants) : null;
  const related = await listProducts({
    categoryId: product.category.id,
    pageSize: 8,
    inStock: "true",
  }).catch(() => ({ items: [], total: 0, limit: 0, offset: 0 }));
  const relatedProducts = related.items.filter((item) => item.productId !== product.productId).slice(0, 8);

  const rating =
    reviews && reviews.count > 0
      ? { average: reviews.average ?? "0", count: reviews.count }
      : null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: images.map((image) => image.url),
    description: product.description ?? undefined,
    brand: product.brand ? { "@type": "Brand", name: product.brand.name } : undefined,
    offers:
      offer === null
        ? undefined
        : {
            "@type": "AggregateOffer",
            priceCurrency: settings.currency,
            lowPrice: offer.price,
            offerCount: product.variants.length,
            availability: offer.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
            url: `${siteUrl}${canonicalPath}`,
          },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <div className="site-shell py-4 sm:py-6 pb-24 md:pb-8">
        <nav aria-label="Breadcrumb" className="mb-4 text-xs text-muted-foreground sm:text-sm">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link href="/" className="hover:text-gray-900 hover:underline">
                Home
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li>
              <Link
                href={`/c/${encodeURIComponent(product.category.slug)}`}
                className="hover:text-gray-900 hover:underline"
              >
                {product.category.name}
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li className="line-clamp-1 text-gray-800">{product.name}</li>
          </ol>
        </nav>

        {product.variants.length ? (
          <VariantPurchase
            variants={product.variants}
            options={product.options}
            productName={product.name}
            productImage={images[0]?.url}
            currency={settings.currency}
            customer={customer}
            savedAddresses={addresses}
            initialVariantId={matchedVariant?.variantId}
            productSlug={product.slug}
            rating={rating}
            media={<ProductGallery images={images} productName={product.name} />}
            extras={
              <>
                <div className="rounded-md border border-gray-200 bg-white p-4">
                  <p className="mb-2 text-sm font-semibold text-gray-800">Delivery</p>
                  <PincodeCheck />
                </div>
                <div className="rounded-md border border-gray-200 bg-white p-4">
                  {customer ? (
                    <form action={saveWishlist}>
                      <input type="hidden" name="productId" value={product.productId} />
                      <input type="hidden" name="saved" value="false" />
                      <button className="text-sm font-semibold text-primary hover:underline">
                        Save to wishlist
                      </button>
                    </form>
                  ) : (
                    <Link
                      className="text-sm font-semibold text-primary hover:underline"
                      href={`/signin?next=${encodeURIComponent(canonicalPath)}`}
                    >
                      Sign in to save to wishlist
                    </Link>
                  )}
                </div>
              </>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8">
            <ProductGallery images={images} productName={product.name} />
            <div className="rounded-md border border-gray-200 bg-white p-4">
              <h1 className="text-xl font-semibold">{product.name}</h1>
              <p className="mt-3 font-semibold text-muted-foreground">Currently unavailable</p>
            </div>
          </div>
        )}

        {(product.description || specs.length > 0 || product.manufacturerName || product.countryOfOrigin) && (
          <div className="mt-6 grid gap-3 md:grid-cols-2">
            {product.description && (
              <section className="rounded-md border border-gray-200 bg-white p-4">
                <h2 className="mb-2 text-base font-bold">Product Details</h2>
                <div className="text-sm leading-relaxed whitespace-pre-line text-gray-700">{product.description}</div>
              </section>
            )}
            {(specs.length > 0 || product.manufacturerName || product.countryOfOrigin) && (
              <section className="rounded-md border border-gray-200 bg-white p-4">
                <h2 className="mb-2 text-base font-bold">Highlights</h2>
                {specs.length > 0 && (
                  <dl className="divide-y">
                    {specs.map((item, index) => (
                      <div key={`${item.name}-${index}`} className="grid grid-cols-2 gap-3 py-2.5 text-sm">
                        <dt className="text-muted-foreground">{item.name}</dt>
                        <dd className="font-medium text-gray-900">{item.value}</dd>
                      </div>
                    ))}
                  </dl>
                )}
                {product.manufacturerName && (
                  <p className="mt-2 text-sm text-muted-foreground">
                    Manufacturer: {product.manufacturerName}
                    {product.manufacturerAddress ? ` · ${product.manufacturerAddress}` : ""}
                  </p>
                )}
                {product.countryOfOrigin && (
                  <p className="mt-1 text-sm text-muted-foreground">Country of origin: {product.countryOfOrigin}</p>
                )}
              </section>
            )}
          </div>
        )}
      </div>

      <TrustStrip settings={settings} className="w-full border-y border-gray-100 bg-[#eef4ff]" />

      <div className="site-shell py-6 sm:py-8">
        <section>
          <div className="mb-4 flex items-end justify-between gap-3">
            <h2 className="text-lg font-bold sm:text-xl">
              Customer reviews{reviews ? ` (${reviews.count})` : ""}
            </h2>
          </div>
          {reviews?.items.length ? (
            <div className="divide-y rounded-md border border-gray-200 bg-white">
              {reviews.items.map((item) => (
                <article key={item.id} className="p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center rounded bg-emerald-600 px-1.5 py-0.5 text-[11px] font-bold text-white">
                      {item.rating}.0 ★
                    </span>
                    <p className="font-semibold text-sm">{item.name}</p>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {formatDate(item.updatedAt, settings.timezone)}
                    {item.verified ? " · Verified purchase" : ""}
                  </p>
                  {item.comment && <p className="mt-2 text-sm whitespace-pre-line text-gray-800">{item.comment}</p>}
                </article>
              ))}
            </div>
          ) : (
            <p className="rounded-md border p-6 text-sm text-muted-foreground">No reviews yet.</p>
          )}

          {customer ? (
            <div className="mt-5 rounded-md border border-gray-200 bg-white p-4">
              <h3 className="mb-2 font-semibold">Write a review</h3>
              <ActionForm action={reviewProduct} className="grid gap-3">
                <input type="hidden" name="productId" value={product.productId} />
                <label className="grid gap-1 text-sm">
                  Rating
                  <select name="rating" required className="h-11 rounded-md border bg-white px-3">
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} stars
                      </option>
                    ))}
                  </select>
                </label>
                <label className="grid gap-1 text-sm">
                  Comment
                  <textarea name="comment" maxLength={2000} rows={3} className="rounded-md border p-3" />
                </label>
                <SubmitButton>Submit review</SubmitButton>
              </ActionForm>
            </div>
          ) : (
            <p className="mt-4 text-sm">
              <Link className="underline" href={`/signin?next=${encodeURIComponent(canonicalPath)}`}>
                Sign in
              </Link>{" "}
              to write a review.
            </p>
          )}
        </section>

        {relatedProducts.length > 0 && (
          <section className="mt-8">
            <div className="mb-4 flex items-end justify-between">
              <h2 className="text-lg font-bold sm:text-xl">People also viewed</h2>
              <Link
                href={`/c/${encodeURIComponent(product.category.slug)}`}
                className="text-xs font-bold uppercase tracking-wide text-primary hover:underline"
              >
                View all &gt;
              </Link>
            </div>
            <ProductGrid products={relatedProducts} currency={settings.currency} />
          </section>
        )}
      </div>
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { Minus, Package, Plus, ShieldCheck, ShoppingBag, Trash2 } from "lucide-react";

import { CheckoutStepper } from "@/components/shop/checkout-stepper";
import { ActionForm, SubmitButton } from "@/components/shop/action-form";
import { applyCoupon, changeCartQuantity, removeCartItem, removeCoupon } from "@/lib/actions";
import { getCart } from "@/lib/catalog";
import { CART_ISSUE } from "@/lib/labels";
import { productPath } from "@/lib/paths";
import { cn, formatMoney } from "@/lib/utils";
import { getSettings, getWebsite } from "@/lib/website";

export const metadata: Metadata = { title: "Your cart", robots: { index: false, follow: false } };

function discountPercent(price: string, compareAt: string | null) {
  if (!compareAt) return null;
  const p = Number(price);
  const c = Number(compareAt);
  if (!Number.isFinite(p) || !Number.isFinite(c) || c <= p) return null;
  return Math.round(((c - p) / c) * 100);
}

export default async function CartPage() {
  const [cart, settings, website] = await Promise.all([getCart(), getSettings(), getWebsite()]);

  if (cart.items.length === 0) {
    return (
      <section className="site-shell flex flex-col items-center justify-center px-5 py-20 text-center">
        <div className="flex size-20 items-center justify-center rounded-full bg-gray-100 text-gray-400">
          <ShoppingBag className="size-10" />
        </div>
        <h1 className="mt-5 text-2xl font-black text-gray-900">Your cart is empty</h1>
        <p className="mt-2 text-sm text-muted-foreground">Looks like you haven&apos;t added anything to your cart yet.</p>
        <Link
          href="/"
          className="mt-6 inline-flex h-11 items-center justify-center rounded-md bg-primary px-8 text-sm font-bold text-primary-foreground shadow-md transition hover:opacity-90"
        >
          Start Shopping
        </Link>
      </section>
    );
  }

  const productTotal = cart.bill?.subtotal ?? cart.subtotal;
  const discount = cart.bill?.discount ?? "0";
  const hasDiscount = Number(discount) > 0;

  return (
    <>
      <CheckoutStepper current="cart" />

      <section className="site-shell py-5 sm:py-7 pb-28 lg:pb-7">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_340px] lg:gap-6">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h1 className="text-lg font-bold text-gray-900 sm:text-xl">Product Details</h1>
              <span className="text-sm text-muted-foreground">
                {cart.itemCount} {cart.itemCount === 1 ? "item" : "items"}
              </span>
            </div>

            <ul className="flex flex-col gap-3">
              {cart.items.map((item) => {
                const pct =
                  item.unitPrice && item.compareAtPrice
                    ? discountPercent(item.unitPrice, item.compareAtPrice)
                    : null;
                return (
                  <li key={item.id || item.variantId} className="rounded-md border border-gray-200 bg-white p-3 sm:p-4">
                    <div className="flex gap-3">
                      <Link
                        href={productPath(item.slug || item.productId)}
                        className="relative size-20 shrink-0 overflow-hidden rounded-md border border-gray-100 bg-gray-50 sm:size-24"
                      >
                        {item.imageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={item.imageUrl} alt={item.name} className="size-full object-contain p-1" />
                        ) : (
                          <div className="flex size-full items-center justify-center text-gray-400">
                            <Package className="size-6" />
                          </div>
                        )}
                      </Link>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={productPath(item.slug || item.productId)}
                            className="line-clamp-2 text-sm font-semibold text-gray-900 hover:text-primary"
                          >
                            {item.name}
                          </Link>
                          <Link
                            href={productPath(item.slug || item.productId)}
                            className="shrink-0 text-[11px] font-bold tracking-wide text-primary uppercase"
                          >
                            Edit
                          </Link>
                        </div>

                        <div className="mt-1 flex flex-wrap items-baseline gap-1.5">
                          <span className="text-sm font-bold text-gray-900">
                            {item.unitPrice ? formatMoney(item.unitPrice, settings.currency) : "Unavailable"}
                          </span>
                          {item.compareAtPrice && (
                            <span className="text-xs text-gray-400 line-through">
                              {formatMoney(item.compareAtPrice, settings.currency)}
                            </span>
                          )}
                          {pct != null && <span className="text-xs font-semibold text-emerald-600">{pct}% off</span>}
                        </div>

                        <p className="mt-1 text-xs text-muted-foreground">
                          {item.variantLabel ? `${item.variantLabel} · ` : ""}Qty: {item.quantity}
                        </p>

                        {item.issue && (
                          <p className="mt-1 text-xs font-semibold text-red-600">{CART_ISSUE[item.issue]}</p>
                        )}

                        <div className="mt-3 flex items-center justify-between gap-3">
                          <div className="flex items-center rounded-md border border-gray-200 bg-white">
                            {item.quantity <= 1 ? (
                              <form action={removeCartItem}>
                                <input type="hidden" name="id" value={item.id} />
                                <input type="hidden" name="variantId" value={item.variantId} />
                                <button
                                  type="submit"
                                  aria-label="Remove item"
                                  className="flex size-8 cursor-pointer items-center justify-center text-red-500 hover:bg-red-50 rounded-l-md"
                                >
                                  <Trash2 className="size-3.5" />
                                </button>
                              </form>
                            ) : (
                              <form action={changeCartQuantity}>
                                <input type="hidden" name="id" value={item.id} />
                                <input type="hidden" name="variantId" value={item.variantId} />
                                <input type="hidden" name="quantity" value={item.quantity - 1} />
                                <button
                                  type="submit"
                                  aria-label="Decrease quantity"
                                  className="flex size-8 cursor-pointer items-center justify-center text-gray-600 hover:bg-gray-100 rounded-l-md"
                                >
                                  <Minus className="size-3.5" />
                                </button>
                              </form>
                            )}
                            <span className="w-8 text-center text-sm font-bold select-none">{item.quantity}</span>
                            <form action={changeCartQuantity}>
                              <input type="hidden" name="id" value={item.id} />
                              <input type="hidden" name="variantId" value={item.variantId} />
                              <input type="hidden" name="quantity" value={item.quantity + 1} />
                              <button
                                type="submit"
                                disabled={item.quantity >= item.maxQuantity}
                                aria-label="Increase quantity"
                                className="flex size-8 cursor-pointer items-center justify-center text-gray-600 hover:bg-gray-100 disabled:opacity-30 rounded-r-md"
                              >
                                <Plus className="size-3.5" />
                              </button>
                            </form>
                          </div>

                          <form action={removeCartItem}>
                            <input type="hidden" name="id" value={item.id} />
                            <input type="hidden" name="variantId" value={item.variantId} />
                            <button
                              type="submit"
                              className="text-xs font-bold tracking-wide text-gray-500 uppercase hover:text-red-600"
                            >
                              × Remove
                            </button>
                          </form>
                        </div>
                      </div>
                    </div>
                    <p className="mt-3 border-t border-gray-50 pt-2 text-[11px] text-muted-foreground">
                      Sold by: {website.business.name}
                    </p>
                  </li>
                );
              })}
            </ul>
          </div>

          <aside className="flex flex-col gap-3 lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-md border border-gray-200 bg-white p-4">
              <h2 className="text-sm font-bold text-gray-900">Price Details</h2>
              <div className="mt-3 flex flex-col gap-2 text-sm">
                <div className="flex justify-between text-gray-600">
                  <span>Product Price</span>
                  <span className="font-medium text-gray-900">+ {formatMoney(productTotal, settings.currency)}</span>
                </div>
                {hasDiscount && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Total Discounts</span>
                    <span className="font-semibold">− {formatMoney(discount, settings.currency)}</span>
                  </div>
                )}
                {cart.bill && (
                  <div className="flex justify-between text-gray-600">
                    <span>Shipping</span>
                    <span className="font-medium text-gray-900">
                      {Number(cart.bill.shippingFee) === 0
                        ? "FREE"
                        : formatMoney(cart.bill.shippingFee, settings.currency)}
                    </span>
                  </div>
                )}
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-3">
                <span className="font-bold text-gray-900">Order Total</span>
                <span className="text-xl font-black text-gray-900">
                  {formatMoney(cart.bill?.total ?? cart.subtotal, settings.currency)}
                </span>
              </div>
              {hasDiscount && (
                <p className="mt-3 rounded-md bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
                  Yay! Your total discount is {formatMoney(discount, settings.currency)}.
                </p>
              )}
              {cart.bill?.amountToFreeShipping && Number(cart.bill.amountToFreeShipping) > 0 && (
                <p className="mt-2 rounded-md bg-blue-50 px-3 py-2 text-xs text-blue-700">
                  Add {formatMoney(cart.bill.amountToFreeShipping, settings.currency)} more for FREE shipping!
                </p>
              )}
            </div>

            <div className="rounded-md border border-gray-200 bg-white p-4">
              <h2 className="text-sm font-bold text-gray-900">Discount Code</h2>
              {cart.coupon?.applied ? (
                <div className="mt-3 flex items-center justify-between rounded-md bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800">
                  <span>✓ {cart.coupon.code} applied</span>
                  <form action={removeCoupon}>
                    <button type="submit" className="text-xs text-red-600 underline hover:text-red-800">
                      Remove
                    </button>
                  </form>
                </div>
              ) : (
                <ActionForm action={applyCoupon} className="mt-3 flex gap-2">
                  <input
                    name="code"
                    placeholder="Enter coupon code"
                    className="h-10 min-w-0 flex-1 rounded-md border border-gray-200 px-3 text-sm outline-hidden focus:border-primary"
                  />
                  <SubmitButton className="h-10 rounded-md px-4 text-xs font-bold">Apply</SubmitButton>
                </ActionForm>
              )}
              {cart.coupon?.message && <p className="mt-2 text-xs text-muted-foreground">{cart.coupon.message}</p>}
            </div>

            <div className="hidden lg:block">
              <p className="mb-2 text-center text-[11px] text-muted-foreground">
                Clicking on Continue will not deduct any money
              </p>
              <Link
                href="/checkout"
                className={cn(
                  "flex h-12 w-full items-center justify-center rounded-md bg-primary text-base font-bold text-primary-foreground shadow-sm transition hover:opacity-90",
                  (!cart.isValid || (cart.bill && !cart.bill.meetsMinimum)) && "pointer-events-none opacity-50",
                )}
              >
                Continue
              </Link>
              {cart.bill && !cart.bill.meetsMinimum && (
                <p className="mt-2 text-center text-xs font-semibold text-red-600">
                  Minimum order is {formatMoney(cart.bill.minOrderValue, settings.currency)}.
                </p>
              )}
              <div className="mt-4 flex items-center gap-2 rounded-md border border-gray-100 bg-gray-50 px-3 py-2.5">
                <ShieldCheck className="size-5 shrink-0 text-primary" aria-hidden />
                <p className="text-xs text-muted-foreground">
                  <span className="font-semibold text-gray-800">Your safety, our priority.</span> Safe packaging and
                  verified delivery.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* Mobile sticky CTA */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-gray-200 bg-white p-3 lg:hidden">
        <div className="mb-1 flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Order Total</span>
          <span className="font-black text-gray-900">
            {formatMoney(cart.bill?.total ?? cart.subtotal, settings.currency)}
          </span>
        </div>
        <Link
          href="/checkout"
          className={cn(
            "flex h-11 w-full items-center justify-center rounded-md bg-primary text-sm font-bold text-primary-foreground",
            (!cart.isValid || (cart.bill && !cart.bill.meetsMinimum)) && "pointer-events-none opacity-50",
          )}
        >
          Continue
        </Link>
      </div>
    </>
  );
}

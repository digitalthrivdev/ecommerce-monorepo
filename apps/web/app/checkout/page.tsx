import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Package, ShieldCheck } from "lucide-react";

import { saveAddress } from "@/lib/actions";
import { getCart, listAddresses } from "@/lib/catalog";
import { formatMoney } from "@/lib/utils";
import { getSettings, getWebsite } from "@/lib/website";
import { getCustomer } from "@/lib/session";
import { ActionForm, SubmitButton, fieldClass } from "@/components/shop/action-form";
import { CheckoutStepper } from "@/components/shop/checkout-stepper";
import { DirectCheckoutForm } from "@/components/shop/direct-checkout-form";
import { PLACE_ORDER_FORM_ID, PlaceOrderForm } from "@/components/shop/place-order-form";
import { productPath } from "@/lib/paths";

export const metadata: Metadata = { title: "Checkout", robots: { index: false, follow: false } };

export default async function CheckoutPage() {
  const customer = await getCustomer();
  const [cart, settings, website] = await Promise.all([getCart(), getSettings(), getWebsite()]);
  if (!cart.items.length) redirect("/cart");

  const addressResult = customer ? await listAddresses().catch(() => ({ items: [] })) : { items: [] };
  const addresses = addressResult.items;
  const methods = cart.checkout?.paymentMethods ?? [];
  const discount = cart.bill?.discount ?? "0";
  const hasDiscount = Number(discount) > 0;

  if (!customer) {
    const directItems = cart.items.map((item) => ({
      variantId: item.variantId,
      name: item.name,
      variantLabel: item.variantLabel,
      imageUrl: item.imageUrl,
      price: item.unitPrice ?? "0",
      quantity: item.quantity,
    }));

    return (
      <>
        <CheckoutStepper current="address" />
        <section className="site-shell py-5 sm:py-7">
          <h1 className="mb-1 text-xl font-bold sm:text-2xl">Checkout</h1>
          <p className="mb-5 text-sm text-muted-foreground">
            Please fill details in english only to complete your order
          </p>
          <div className="rounded-md border border-gray-200 bg-white p-4 sm:p-6">
            <DirectCheckoutForm
              items={directItems}
              currency={settings.currency}
              defaultCustomer={null}
              savedAddresses={[]}
              showItemHeader={true}
            />
          </div>
        </section>
      </>
    );
  }

  const priceSidebar = (
    <aside className="flex flex-col gap-3 lg:sticky lg:top-24 lg:self-start">
      <div className="rounded-md border border-gray-200 bg-white p-4">
        <h2 className="text-sm font-bold text-gray-900">Price Details</h2>
        <div className="mt-3 flex flex-col gap-2 text-sm">
          <div className="flex justify-between text-gray-600">
            <span>Product Price</span>
            <span className="font-medium text-gray-900">
              + {formatMoney(cart.bill?.subtotal ?? cart.subtotal, settings.currency)}
            </span>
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
                {Number(cart.bill.shippingFee) === 0 ? "FREE" : formatMoney(cart.bill.shippingFee, settings.currency)}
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
      </div>

      <div className="rounded-md border border-gray-200 bg-white p-4">
        <h2 className="mb-3 text-sm font-bold text-gray-900">Order Items</h2>
        <ul className="flex flex-col gap-2.5">
          {cart.items.map((item) => (
            <li key={item.id} className="flex gap-2.5">
              <div className="size-12 shrink-0 overflow-hidden rounded border border-gray-100 bg-gray-50">
                {item.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.imageUrl} alt="" className="size-full object-contain" />
                ) : (
                  <div className="flex size-full items-center justify-center text-gray-300">
                    <Package className="size-4" />
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1 text-xs">
                <Link href={productPath(item.slug || item.productId)} className="line-clamp-2 font-semibold text-gray-900 hover:underline">
                  {item.quantity} × {item.name}
                </Link>
                <p className="mt-0.5 text-muted-foreground">
                  {item.lineTotal ? formatMoney(item.lineTotal, settings.currency) : "—"}
                </p>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-[11px] text-muted-foreground">Sold by: {website.business.name}</p>
      </div>

      <div className="flex items-center gap-2 rounded-md border border-gray-100 bg-gray-50 px-3 py-2.5">
        <ShieldCheck className="size-5 shrink-0 text-primary" aria-hidden />
        <p className="text-xs text-muted-foreground">
          <span className="font-semibold text-gray-800">Your safety, our priority.</span> Payments are secure and
          orders are verified before dispatch.
        </p>
      </div>
    </aside>
  );

  return (
    <>
      <CheckoutStepper current="address" />
      <section className="site-shell py-5 sm:py-7">
        {!cart.isValid && (
          <p className="mb-5 rounded-md bg-red-50 p-4 text-sm text-red-800">
            Please resolve unavailable items in your{" "}
            <Link href="/cart" className="underline">
              cart
            </Link>{" "}
            before checkout.
          </p>
        )}

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_340px] lg:gap-6">
          <div className="flex flex-col gap-4">
            <section className="rounded-md border border-gray-200 bg-white p-4">
              <h2 className="mb-3 text-base font-bold text-gray-900">Delivery Address</h2>
              {addresses.length ? (
                <div className="grid gap-2.5">
                  {addresses.map((address, index) => (
                    <label
                      key={address.id}
                      className="flex cursor-pointer gap-3 rounded-md border border-gray-200 p-3 has-[:checked]:border-primary has-[:checked]:ring-1 has-[:checked]:ring-primary"
                    >
                      <input
                        type="radio"
                        name="addressId"
                        value={address.id}
                        form={PLACE_ORDER_FORM_ID}
                        defaultChecked={address.isDefault || (!addresses.some((a) => a.isDefault) && index === 0)}
                        className="mt-1 accent-primary"
                      />
                      <span>
                        <span className="font-semibold text-gray-900">{address.label || address.name}</span>
                        <br />
                        <span className="text-sm text-muted-foreground">
                          {address.name}, {address.phone}
                          <br />
                          {address.addressLine1}
                          {address.addressLine2 ? `, ${address.addressLine2}` : ""}
                          {address.landmark ? `, ${address.landmark}` : ""}
                          <br />
                          {address.city}, {address.state} {address.postalCode}
                        </span>
                      </span>
                    </label>
                  ))}
                </div>
              ) : (
                <p className="rounded-md border border-dashed p-4 text-sm text-muted-foreground">
                  Add an address to continue.
                </p>
              )}
            </section>

            <details className="rounded-md border border-gray-200 bg-white p-4">
              <summary className="cursor-pointer text-sm font-semibold text-gray-900">Add a new address</summary>
              <ActionForm action={saveAddress} className="mt-4 grid gap-3 sm:grid-cols-2">
                <input type="hidden" name="next" value="/checkout" />
                <Field name="name" label="Full name" />
                <Field name="phone" label="Phone" type="tel" />
                <Field name="addressLine1" label="Address line 1" />
                <Field name="addressLine2" label="Address line 2" required={false} />
                <Field name="landmark" label="Landmark" required={false} />
                <Field name="city" label="City" />
                <Field name="state" label="State" />
                <Field name="postalCode" label="6-digit pincode" inputMode="numeric" />
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" name="isDefault" /> Set as default
                </label>
                <SubmitButton className="sm:col-span-2 rounded-md">Save address</SubmitButton>
              </ActionForm>
            </details>

            <section className="rounded-md border border-gray-200 bg-white p-4">
              <h2 className="mb-3 text-base font-bold text-gray-900">Select Payment Method</h2>
              {methods.length ? (
                <PlaceOrderForm
                  methods={methods}
                  total={cart.bill?.total ?? cart.subtotal}
                  totalWithCod={cart.bill?.totalWithCod ?? cart.bill?.total ?? cart.subtotal}
                  currency={settings.currency}
                  enabled={cart.isValid && addresses.length > 0}
                />
              ) : (
                <p className="rounded-md border p-4 text-sm">No payment methods are available for this order.</p>
              )}
            </section>
          </div>

          {priceSidebar}
        </div>
      </section>
    </>
  );
}

function Field({
  name,
  label,
  type = "text",
  required = true,
  inputMode,
}: {
  name: string;
  label: string;
  type?: string;
  required?: boolean;
  inputMode?: "numeric" | "tel";
}) {
  return (
    <label className="grid gap-1 text-sm font-medium">
      {label}
      <input
        className={fieldClass}
        name={name}
        type={type}
        required={required}
        inputMode={inputMode}
        maxLength={name === "postalCode" ? 6 : undefined}
      />
    </label>
  );
}

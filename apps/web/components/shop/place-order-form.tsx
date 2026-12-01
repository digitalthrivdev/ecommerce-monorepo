"use client";

import { useActionState } from "react";

import { placeOrder } from "@/lib/actions";
import { cn, formatMoney } from "@/lib/utils";
import { SubmitButton } from "./action-form";

export const PLACE_ORDER_FORM_ID = "place-order";

export function PlaceOrderForm({
  methods,
  total,
  totalWithCod,
  currency,
  enabled,
}: {
  methods: ("COD" | "ONLINE")[];
  total: string;
  totalWithCod: string;
  currency: string;
  enabled: boolean;
}) {
  const [state, action, pending] = useActionState(placeOrder, { error: null });
  return (
    <form id={PLACE_ORDER_FORM_ID} action={action} className="grid gap-3">
      {methods.map((method, index) => {
        const isCod = method === "COD";
        return (
          <label
            key={method}
            className="flex cursor-pointer items-center justify-between gap-3 rounded-md border border-gray-200 bg-white p-3.5 has-[:checked]:border-primary has-[:checked]:ring-1 has-[:checked]:ring-primary"
          >
            <span className="min-w-0">
              <span className="block text-sm font-bold text-gray-900">
                {isCod ? "Cash on Delivery" : "Pay Online"}
              </span>
              <span className="mt-0.5 block text-xs text-muted-foreground">
                {isCod
                  ? formatMoney(totalWithCod, currency)
                  : formatMoney(total, currency)}
              </span>
            </span>
            <input
              type="radio"
              name="paymentMethod"
              value={method}
              defaultChecked={index === 0}
              className="size-4 accent-primary"
            />
          </label>
        );
      })}
      {state.error && (
        <p role="alert" className="text-sm text-red-700">
          {state.error}
        </p>
      )}
      <SubmitButton
        disabled={!enabled || pending}
        className={cn(
          "mt-1 flex h-12 w-full items-center justify-center rounded-md bg-primary text-base font-bold text-primary-foreground",
        )}
      >
        {pending ? "Placing order…" : "Place Order"}
      </SubmitButton>
    </form>
  );
}

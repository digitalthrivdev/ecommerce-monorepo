import Link from "next/link";
import { Check } from "lucide-react";

import { cn } from "@/lib/utils";

const STEPS = [
  { id: "cart", label: "Cart", href: "/cart" },
  { id: "address", label: "Address", href: "/checkout" },
  { id: "payment", label: "Payment", href: "/checkout" },
] as const;

export type CheckoutStep = (typeof STEPS)[number]["id"];

export function CheckoutStepper({ current }: { current: CheckoutStep }) {
  const currentIndex = STEPS.findIndex((step) => step.id === current);

  return (
    <nav aria-label="Checkout progress" className="border-b border-gray-100 bg-white">
      <ol className="site-shell flex items-center justify-center gap-0 py-4 sm:py-5">
        {STEPS.map((step, index) => {
          const done = index < currentIndex;
          const active = index === currentIndex;
          const circle = (
            <span
              className={cn(
                "flex size-7 items-center justify-center rounded-full text-xs font-bold transition",
                done || active ? "bg-primary text-primary-foreground" : "bg-gray-200 text-gray-500",
              )}
            >
              {done ? <Check className="size-3.5 stroke-[3]" /> : index + 1}
            </span>
          );

          return (
            <li key={step.id} className="flex items-center">
              {index > 0 && (
                <span
                  className={cn("mx-2 h-0.5 w-8 sm:mx-3 sm:w-14", index <= currentIndex ? "bg-primary" : "bg-gray-200")}
                  aria-hidden
                />
              )}
              <div className="flex items-center gap-2">
                {done || step.id === "cart" ? (
                  <Link href={step.href} className="flex items-center gap-2">
                    {circle}
                    <span
                      className={cn(
                        "text-xs font-semibold sm:text-sm",
                        done || active ? "text-gray-900" : "text-gray-400",
                      )}
                    >
                      {step.label}
                    </span>
                  </Link>
                ) : (
                  <div className="flex items-center gap-2">
                    {circle}
                    <span
                      className={cn(
                        "text-xs font-semibold sm:text-sm",
                        active ? "text-gray-900" : "text-gray-400",
                      )}
                    >
                      {step.label}
                    </span>
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

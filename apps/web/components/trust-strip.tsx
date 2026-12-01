import { Banknote, RotateCcw, Truck } from "lucide-react";

import type { PublicSettings } from "@/lib/types";
import { formatMoney } from "@/lib/utils";

/** Compact trust signals under the hero / across PDP — Meesho-style strip. */
export function TrustStrip({ settings, className }: { settings: PublicSettings; className?: string }) {
  const hasCod = settings.payments.methods.includes("COD");
  const returnDays = settings.returnWindowDays ?? 7;
  const freeShip = settings.pricing?.freeShippingThreshold;

  const items = [
    {
      icon: Truck,
      title: freeShip ? "Free Shipping" : "Doorstep Delivery",
      subtitle: freeShip
        ? `On orders above ${formatMoney(freeShip, settings.currency)}`
        : "Shipped across serviceable pincodes",
    },
    ...(hasCod
      ? [
          {
            icon: Banknote,
            title: "Cash on Delivery",
            subtitle: "Pay when your order arrives",
          },
        ]
      : []),
    {
      icon: RotateCcw,
      title: `${returnDays}-Day Returns`,
      subtitle: "Easy returns within the window",
    },
  ];

  return (
    <aside
      aria-label="Shopping benefits"
      className={className ?? "w-full border-y border-gray-100 bg-[#f8f9ff]"}
    >
      <ul className="site-shell grid grid-cols-1 divide-y divide-gray-100 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {items.map((item) => (
          <li key={item.title} className="flex items-center gap-3 px-4 py-3.5 sm:justify-center sm:px-6">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              <item.icon className="size-4" aria-hidden />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-bold text-gray-900">{item.title}</span>
              <span className="block text-xs text-muted-foreground">{item.subtitle}</span>
            </span>
          </li>
        ))}
      </ul>
    </aside>
  );
}

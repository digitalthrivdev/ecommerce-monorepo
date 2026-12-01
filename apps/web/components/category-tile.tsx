import { createElement } from "react";
import { Package } from "lucide-react";

import { cn } from "@/lib/utils";

/** A category's photo, or a neutral product icon on a soft brand tint when it has none. */
export function CategoryImage({
  name,
  imageUrl,
  className,
  arched = false,
}: {
  name: string;
  imageUrl: string | null;
  className?: string;
  arched?: boolean;
}) {
  return (
    <div
      className={cn(
        "relative flex aspect-square items-center justify-center overflow-hidden bg-gradient-to-b from-primary-soft to-white",
        arched ? "rounded-t-[999px] rounded-b-xl" : "rounded-xl",
        className,
      )}
    >
      {imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- category images can be on any host
        <img src={imageUrl} alt={name} loading="lazy" className="size-full object-cover" />
      ) : (
        createElement(Package, { "aria-hidden": true, className: "size-[38%] text-primary-ink/80", strokeWidth: 1.6 })
      )}
    </div>
  );
}

export function CategoryTile({
  name,
  imageUrl,
  badge,
  arched = false,
}: {
  name: string;
  imageUrl: string | null;
  badge?: string | null;
  arched?: boolean;
}) {
  return (
    <div className="group flex flex-col gap-2">
      <div className="relative">
        <CategoryImage
          name={name}
          imageUrl={imageUrl}
          arched={arched}
          className="ring-1 ring-black/5 transition group-hover:-translate-y-0.5 group-hover:shadow-md"
        />
        {badge && (
          <span className="absolute top-1.5 left-1.5 rounded-md bg-accent px-1.5 py-0.5 text-[10px] font-bold text-accent-foreground shadow-sm">
            {badge}
          </span>
        )}
      </div>
      <span className="text-center text-[11px] leading-tight font-semibold sm:text-xs">{name}</span>
    </div>
  );
}

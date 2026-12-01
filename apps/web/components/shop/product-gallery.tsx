"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import type { CatalogImage } from "@/lib/types";
import { cn } from "@/lib/utils";

type Props = {
  images: CatalogImage[];
  productName: string;
};

export function ProductGallery({ images, productName }: Props) {
  const [activeIndex, setActiveIndex] = useState(0);
  const count = images.length;
  const activeImage = images[activeIndex] ?? images[0];

  function goTo(index: number) {
    if (count <= 0) return;
    setActiveIndex((index + count) % count);
  }

  if (!count || !activeImage) {
    return (
      <div className="flex aspect-square max-h-[420px] w-full items-center justify-center rounded-md border bg-muted text-4xl font-extrabold text-primary">
        {productName.charAt(0)}
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="relative aspect-square w-full overflow-hidden rounded-md border border-gray-200 bg-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          key={activeImage.id}
          src={activeImage.url}
          alt={activeImage.altText ?? productName}
          className="absolute inset-0 size-full object-contain p-4"
        />

        {count > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous image"
              onClick={() => goTo(activeIndex - 1)}
              className="absolute left-2 top-1/2 z-10 flex size-9 -translate-y-1/2 items-center justify-center rounded-full border border-gray-200 bg-white shadow-sm hover:bg-gray-50"
            >
              <ChevronLeft className="size-5" />
            </button>
            <button
              type="button"
              aria-label="Next image"
              onClick={() => goTo(activeIndex + 1)}
              className="absolute right-2 top-1/2 z-10 flex size-9 -translate-y-1/2 items-center justify-center rounded-full border border-gray-200 bg-white shadow-sm hover:bg-gray-50"
            >
              <ChevronRight className="size-5" />
            </button>
            <span className="absolute bottom-3 right-3 z-10 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-semibold text-white">
              {activeIndex + 1} / {count}
            </span>
          </>
        )}
      </div>

      {count > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto scrollbar-none">
          {images.map((img, index) => (
            <button
              key={img.id}
              type="button"
              onClick={() => goTo(index)}
              aria-label={`View image ${index + 1}`}
              aria-current={index === activeIndex ? "true" : undefined}
              className={cn(
                "size-16 shrink-0 overflow-hidden rounded-md border bg-white sm:size-[72px]",
                index === activeIndex ? "border-primary ring-2 ring-primary/25" : "border-gray-200 hover:border-gray-300",
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={img.url}
                alt={img.altText ?? `${productName} ${index + 1}`}
                className="size-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

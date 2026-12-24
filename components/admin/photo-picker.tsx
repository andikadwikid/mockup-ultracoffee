"use client";

import { useState, type ChangeEvent } from "react";
import { ProductImage } from "@/components/ui/product-image";
import { cx } from "@/lib/cx";
import type { ProductImage as Photo } from "@/lib/types";

const readAsDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

/** Photos stay in the browser for now. A backend would upload them here. */
export function PhotoPicker({
  images,
  productName,
  onChange,
}: {
  images: Photo[];
  productName: string;
  onChange: (images: Photo[]) => void;
}) {
  const [error, setError] = useState("");

  async function add(event: ChangeEvent<HTMLInputElement>) {
    const input = event.target;
    const files = [...(input.files ?? [])];
    try {
      const sources = await Promise.all(files.map(readAsDataUrl));
      onChange([...images, ...sources.map((src) => ({ src, alt: `Photo of ${productName || "the product"}`, fit: "cover" as const }))]);
      setError("");
    } catch {
      setError("That photo couldn’t be read. Try another file.");
    }
    input.value = "";
  }

  return (
    <>
      <ul className="grid grid-cols-3 gap-3 md:grid-cols-5">
        {images.map((image, index) => {
          const others = images.filter((other) => other !== image);
          return (
            <li key={image.src} className="flex flex-col gap-1">
              <button
                type="button"
                aria-label={index === 0 ? "Main photo" : `Make photo ${index + 1} the main photo`}
                onClick={() => onChange([image, ...others])}
                className={cx("relative aspect-4/5 overflow-hidden rounded-sm bg-white", index === 0 ? "border-3 border-navy" : "border border-line hover:border-navy")}
              >
                <ProductImage src={image.src} fit="cover" sizes="10rem" />
              </button>
              <div className="flex min-h-11 items-center justify-between text-sm font-bold">
                <span>{index === 0 && "Main"}</span>
                <button type="button" aria-label={`Remove photo ${index + 1}`} onClick={() => onChange(others)} className="min-h-11 font-semibold underline underline-offset-3">
                  Remove
                </button>
              </div>
            </li>
          );
        })}
        <li>
          <label className="relative flex aspect-4/5 cursor-pointer flex-col items-center justify-center gap-2 rounded-sm border-[1.5px] border-dashed border-field text-center text-[15px] font-bold hover:border-navy hover:bg-cream has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-navy">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden>
              <path d="M12 4v16M4 12h16" />
            </svg>
            Add photo
            <input type="file" accept="image/*" multiple onChange={add} className="absolute inset-0 cursor-pointer opacity-0" />
          </label>
        </li>
      </ul>
      {error && <p role="alert" className="mt-3 font-semibold text-danger">{error}</p>}
    </>
  );
}

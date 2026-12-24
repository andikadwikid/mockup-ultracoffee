import { digitsOnly } from "@/lib/format";

export const isPhone = (value: string) => digitsOnly(value).length >= 10;
export const isEmail = (value: string) => /^\S+@\S+$/.test(value.trim());
export const isPostalCode = (value: string) => /^\d{5}$/.test(value.trim());
export const isCoordinates = (value: string) =>
  /^\s*-?\d+(\.\d+)?\s*,\s*-?\d+(\.\d+)?\s*$/.test(value);

/** Moves focus to the first field marked invalid, once React has drawn it. */
export function focusFirstInvalid(container: HTMLElement | null) {
  requestAnimationFrame(() =>
    container?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(),
  );
}

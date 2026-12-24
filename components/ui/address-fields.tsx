"use client";

import { SelectField, TextAreaField, TextField } from "@/components/ui/field";
import { citiesOf, districtsOf, provinces } from "@/lib/data/regions";
import type { Address } from "@/lib/types";
import { isPostalCode } from "@/lib/validation";

export const emptyAddress: Address = { province: "", city: "", district: "", postalCode: "", street: "" };

export type AddressErrors = Partial<Record<keyof Address, string | false>>;

export function validateAddress(address: Address): AddressErrors {
  return {
    province: !address.province && "Choose a province",
    city: !address.city && "Choose a city",
    district: !address.district && "Choose a district",
    postalCode: !isPostalCode(address.postalCode) && "Enter 5 digits",
    street: address.street.trim().length < 5 && "Enter the street and house number",
  };
}

const withPlaceholder = (label: string, options: string[]) => [{ value: "", label }, ...options];

/** Province, city and district depend on each other, so they reset together. */
export function AddressFields({
  value,
  onChange,
  errors,
}: {
  value: Address;
  onChange: (address: Address) => void;
  errors: AddressErrors;
}) {
  const set = (change: Partial<Address>) => onChange({ ...value, ...change });
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-5">
      <SelectField
        label="Province"
        className="col-span-2 md:col-span-1"
        options={withPlaceholder("Choose a province", provinces)}
        value={value.province}
        error={errors.province}
        onChange={(e) => set({ province: e.target.value, city: "", district: "" })}
      />
      <SelectField
        label="City"
        className="col-span-2 md:col-span-1"
        options={withPlaceholder("Choose a city", citiesOf(value.province))}
        value={value.city}
        error={errors.city}
        disabled={!value.province}
        onChange={(e) => set({ city: e.target.value, district: "" })}
      />
      <SelectField
        label="District"
        options={withPlaceholder("Choose a district", districtsOf(value.province, value.city))}
        value={value.district}
        error={errors.district}
        disabled={!value.city}
        onChange={(e) => set({ district: e.target.value })}
      />
      <TextField
        label="Postal code"
        inputMode="numeric"
        autoComplete="postal-code"
        maxLength={5}
        value={value.postalCode}
        error={errors.postalCode}
        onChange={(e) => set({ postalCode: e.target.value })}
      />
      <TextAreaField
        label="Full address"
        className="col-span-2"
        autoComplete="street-address"
        placeholder="Street, house number, RT/RW, landmark"
        value={value.street}
        error={errors.street}
        onChange={(e) => set({ street: e.target.value })}
      />
    </div>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition, type FormEvent, type ReactNode } from "react";
import { EmptyCart } from "@/components/shop/empty-cart";
import { OrderSummary, SummaryRow, SummaryTotal } from "@/components/shop/order-summary";
import { AddressFields, emptyAddress, validateAddress } from "@/components/ui/address-fields";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { ProductImage } from "@/components/ui/product-image";
import { ToggleButton } from "@/components/ui/toggle-button";
import { parcelGramsOf, subtotalOf } from "@/lib/catalog";
import { formatRupiah, formatWeight, pluralize } from "@/lib/format";
import { shippingCost } from "@/lib/shipping";
import { clearCart, useCart } from "@/lib/stores/cart";
import { useHydrated } from "@/lib/stores/local-store";
import { placeOrder } from "@/lib/stores/placed-orders";
import type { Address, CartLine, Courier, Customer } from "@/lib/types";
import { focusFirstInvalid, isEmail, isPhone } from "@/lib/validation";

const emptyCustomer: Customer = { name: "", whatsapp: "", email: "" };

function validateCustomer({ name, whatsapp, email }: Customer) {
  return {
    name: !name.trim() && "Enter the name for the parcel",
    whatsapp: !isPhone(whatsapp) && "Enter a WhatsApp number, at least 10 digits",
    email: !isEmail(email) && "Enter an email address with an @",
  };
}

export function CheckoutView({ couriers }: { couriers: Courier[] }) {
  const router = useRouter();
  const lines = useCart();
  const isHydrated = useHydrated();
  const [isLeaving, startLeaving] = useTransition();
  const form = useRef<HTMLFormElement>(null);

  const [customer, setCustomer] = useState(emptyCustomer);
  const [address, setAddress] = useState<Address>(emptyAddress);
  const [courierName, setCourierName] = useState(couriers[0].name);
  const [serviceName, setServiceName] = useState(couriers[0].services[0].name);
  const [wasSubmitted, setWasSubmitted] = useState(false);

  if (isLeaving) return <p role="status" className="min-h-96 text-xl">Opening the payment page…</p>;
  if (!isHydrated) return <div className="min-h-[60rem]" />;
  if (lines.length === 0) return <EmptyCart />;

  const courier = couriers.find((c) => c.name === courierName) ?? couriers[0];
  const service = courier.services.find((s) => s.name === serviceName) ?? courier.services[0];
  const parcelGrams = parcelGramsOf(lines);
  const cost = shippingCost(service, parcelGrams);

  const customerErrors = validateCustomer(customer);
  const addressErrors = validateAddress(address);
  const hasErrors = [...Object.values(customerErrors), ...Object.values(addressErrors)].some(Boolean);
  const errorOf = (key: keyof Customer) => wasSubmitted && customerErrors[key];
  const field = (key: keyof Customer) => ({
    value: customer[key],
    error: errorOf(key),
    onChange: (event: { target: { value: string } }) =>
      setCustomer({ ...customer, [key]: event.target.value }),
  });

  function submit(event: FormEvent) {
    event.preventDefault();
    if (hasErrors) {
      setWasSubmitted(true);
      focusFirstInvalid(form.current);
      return;
    }
    const order = placeOrder({
      customer,
      address,
      lines,
      shipping: { courier: courier.name, service: service.name, eta: service.eta, cost },
    });
    startLeaving(() => router.push(`/payment/${order.number}`));
    clearCart();
    setWasSubmitted(false);
  }

  return (
    <div className="grid items-start gap-14 lg:grid-cols-[1fr_24rem] xl:grid-cols-[1fr_26.25rem] xl:gap-20">
      <form ref={form} id="checkout" noValidate onSubmit={submit} className="flex flex-col gap-14">
        <Section title="Your details">
          <div className="grid gap-x-4 gap-y-5 md:grid-cols-2">
            <TextField label="Full name" autoComplete="name" className="md:col-span-2" {...field("name")} />
            <TextField label="WhatsApp number" type="tel" autoComplete="tel" placeholder="08xx xxxx xxxx" {...field("whatsapp")} />
            <TextField label="Email" type="email" autoComplete="email" placeholder="name@email.com" {...field("email")} />
          </div>
        </Section>

        <Section title="Shipping address">
          <AddressFields value={address} onChange={setAddress} errors={wasSubmitted ? addressErrors : {}} />
        </Section>

        <Section title="Shipping">
          <fieldset>
            <legend className="mb-2 font-extrabold">Courier</legend>
            <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
              {couriers.map((option) => (
                <ToggleButton
                  key={option.name}
                  isOn={option.name === courier.name}
                  onClick={() => {
                    setCourierName(option.name);
                    setServiceName(option.services[0].name);
                  }}
                  className="min-h-14 text-base"
                >
                  {option.name}
                </ToggleButton>
              ))}
            </div>
          </fieldset>
          <fieldset className="mt-7">
            <legend className="font-extrabold">Service</legend>
            {courier.services.map((option) => (
              <label key={option.name} className="flex cursor-pointer items-center gap-4 border-b border-line-cream py-4">
                <input
                  type="radio"
                  name="service"
                  className="size-5.5 shrink-0"
                  checked={option.name === service.name}
                  onChange={() => setServiceName(option.name)}
                />
                <span className="flex-1 leading-[1.4]">
                  <strong className="block text-[17px]">{courier.name} {option.name}</strong>
                  <span className="text-muted">{option.eta}</span>
                </span>
                <strong className="text-[17px] whitespace-nowrap">{formatRupiah(shippingCost(option, parcelGrams))}</strong>
              </label>
            ))}
          </fieldset>
        </Section>
      </form>

      <OrderSummary className="max-md:-mx-5 max-md:rounded-none max-md:px-5">
        <ul className="mb-6 flex flex-col gap-3.5">
          {lines.map((line) => (
            <SummaryLine key={line.id} line={line} />
          ))}
        </ul>
        <dl>
          <SummaryRow label="Product subtotal">{formatRupiah(subtotalOf(lines))}</SummaryRow>
          <SummaryRow label={`Shipping, ${courier.name} ${service.name}`}>{formatRupiah(cost)}</SummaryRow>
          <SummaryTotal label="Total payment">
            <span className="text-orange">{formatRupiah(subtotalOf(lines) + cost)}</span>
          </SummaryTotal>
        </dl>
        <Button type="submit" form="checkout" variant="primaryOnDark" size="lg" className="w-full">Place Order</Button>
        {wasSubmitted && hasErrors && (
          <p role="alert" className="mt-3.5 font-semibold">
            Some details are missing. Check the fields marked in red.
          </p>
        )}
        <p className="mt-4 text-[15px] text-muted-dark">Next, choose QRIS or a virtual account to pay.</p>
      </OrderSummary>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="headline mb-5 text-[40px]">{title}</h2>
      {children}
    </section>
  );
}

function SummaryLine({ line }: { line: CartLine }) {
  return (
    <li className="flex items-center gap-3.5">
      <span className="relative h-[74px] w-15 shrink-0 overflow-hidden rounded-sm bg-white">
        <ProductImage src={line.image} sizes="4rem" />
      </span>
      <span className="flex-1 leading-[1.35]">
        <strong className="block">{line.productName}</strong>
        <span className="text-[15px] text-muted-dark">
          {formatWeight(line.weightGrams)}, {line.grind}, {pluralize(line.quantity, "bag")}
        </span>
      </span>
      <span className="font-bold whitespace-nowrap">{formatRupiah(line.unitPrice * line.quantity)}</span>
    </li>
  );
}

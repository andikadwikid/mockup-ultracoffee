"use client";

import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { useAdmin } from "@/components/admin/admin-provider";
import { AdminTitle } from "@/components/admin/admin-ui";
import { AddressFields, validateAddress } from "@/components/ui/address-fields";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import type { Courier, StoreSettings } from "@/lib/types";
import { focusFirstInvalid, isCoordinates, isEmail, isPhone } from "@/lib/validation";

function validate({ origin, contact, couriers }: StoreSettings) {
  const needsCoordinates = couriers.some((courier) => courier.isActive && courier.needsCoordinates);
  return {
    ...validateAddress(origin),
    senderName: !origin.senderName.trim() && "Enter the name on the parcel",
    phone: !isPhone(origin.phone) && "Enter a phone number, at least 10 digits",
    coordinates: needsCoordinates && !isCoordinates(origin.coordinates) && "Same-day couriers need this",
    email: !!contact.email.trim() && !isEmail(contact.email) && "Enter an email address with an @",
  };
}

/** Turning a courier on without any service turns all of its services on. */
function toggleCourier(courier: Courier): Courier {
  const hasService = courier.services.some((service) => service.isActive);
  return {
    ...courier,
    isActive: !courier.isActive,
    services: hasService ? courier.services : courier.services.map((s) => ({ ...s, isActive: true })),
  };
}

/** Turning the last service off turns the courier off. */
function toggleService(courier: Courier, name: string): Courier {
  const services = courier.services.map((s) => (s.name === name ? { ...s, isActive: !s.isActive } : s));
  return { ...courier, services, isActive: services.some((s) => s.isActive) };
}

export function SettingsView() {
  const { settings, saveSettings } = useAdmin();
  const formElement = useRef<HTMLFormElement>(null);
  const [form, setForm] = useState(settings);
  const [wasSubmitted, setWasSubmitted] = useState(false);
  const [message, setMessage] = useState("");

  const { origin, contact, couriers } = form;
  const errors = validate(form);
  const shownErrors: Partial<typeof errors> = wasSubmitted ? errors : {};
  const activeCount = couriers.filter((courier) => courier.isActive).length;

  function update(change: Partial<StoreSettings>) {
    setForm((current) => ({ ...current, ...change }));
    setMessage("");
  }

  const originField = (key: "senderName" | "phone" | "pickupNote" | "coordinates") => ({
    value: origin[key],
    onChange: (event: { target: { value: string } }) => update({ origin: { ...origin, [key]: event.target.value } }),
  });
  const contactField = (key: keyof StoreSettings["contact"]) => ({
    value: contact[key],
    onChange: (event: { target: { value: string } }) => update({ contact: { ...contact, [key]: event.target.value } }),
  });
  const updateCourier = (name: string, change: (courier: Courier) => Courier) =>
    update({ couriers: couriers.map((courier) => (courier.name === name ? change(courier) : courier)) });

  function submit(event: FormEvent) {
    event.preventDefault();
    setWasSubmitted(true);
    if (activeCount === 0) {
      setMessage("Not saved yet. Turn on at least one courier.");
    } else if (Object.values(errors).some(Boolean)) {
      setMessage("Not saved yet. Check the fields marked in red.");
      focusFirstInvalid(formElement.current);
    } else {
      // The low stock limit is changed on the stock page, so keep the latest one.
      saveSettings({ ...form, lowStockLimit: settings.lowStockLimit });
      setMessage("Settings saved.");
    }
  }

  return (
    <form ref={formElement} noValidate onSubmit={submit} className="text-base">
      <AdminTitle className="mb-7">Store settings</AdminTitle>
      <div className="flex flex-col gap-6">
        <Section title="Ships from" hint="Couriers pick up here, and shipping costs are worked out from this address.">
          <div className="grid gap-x-4 gap-y-4.5 md:grid-cols-2">
            <TextField label="Sender name" error={shownErrors.senderName} {...originField("senderName")} />
            <TextField label="Phone for the courier" type="tel" error={shownErrors.phone} {...originField("phone")} />
            <div className="md:col-span-2">
              <AddressFields
                value={origin}
                errors={shownErrors}
                onChange={(address) => update({ origin: { ...origin, ...address } })}
              />
            </div>
            <TextField label="Pickup note" placeholder="Landmark, floor, opening hours" {...originField("pickupNote")} />
            <TextField label="Map coordinates" placeholder="-6.2441, 106.7990" error={shownErrors.coordinates} {...originField("coordinates")} />
            <label className="flex min-h-11 cursor-pointer items-center gap-3 md:col-span-2">
              <input
                type="checkbox"
                className="size-5 shrink-0"
                checked={origin.showOnWebsite}
                onChange={() => update({ origin: { ...origin, showOnWebsite: !origin.showOnWebsite } })}
              />
              Show this address on the website
            </label>
          </div>
        </Section>

        <Section title="Contact" hint="Shown in the website footer and in order messages. Leave a field empty to hide it.">
          <div className="grid gap-x-4 gap-y-4.5 md:grid-cols-2">
            <TextField label="WhatsApp number" type="tel" {...contactField("whatsapp")} />
            <TextField label="Email" type="email" error={shownErrors.email} {...contactField("email")} />
            <TextField label="Instagram link" type="url" placeholder="Link to your Instagram profile" {...contactField("instagram")} />
            <TextField label="TikTok link" type="url" placeholder="Link to your TikTok profile" {...contactField("tiktok")} />
            <TextField label="Tokopedia link" type="url" placeholder="Link to your Tokopedia store" className="md:col-span-2" {...contactField("tokopedia")} />
          </div>
        </Section>

        <Section
          title="Couriers"
          hint="Customers can only choose the couriers and services you turn on."
          aside={
            <div className="mt-5 rounded-sm bg-neutral p-4">
              <p className="font-extrabold">Biteship: not connected yet</p>
              <p className="mt-1 text-[15px] text-muted">
                Once connected, live shipping costs and tracking come from Biteship for the couriers you turn on.
              </p>
            </div>
          }
        >
          <p aria-live="polite" className="border-b-[1.5px] border-navy pb-3 font-bold">
            {activeCount} of {couriers.length} couriers are on
          </p>
          <ul>
            {couriers.map((courier) => (
              <CourierRow
                key={courier.name}
                courier={courier}
                onToggle={() => updateCourier(courier.name, toggleCourier)}
                onToggleService={(name) => updateCourier(courier.name, (c) => toggleService(c, name))}
              />
            ))}
          </ul>
          {activeCount === 0 && (
            <p role="alert" className="mt-3.5 font-semibold text-danger">
              Turn on at least one courier. Customers can’t check out without one.
            </p>
          )}
        </Section>
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
        <Button type="submit" variant="primary" className="px-7">Save Settings</Button>
        <p role="status" className="font-semibold">{message}</p>
      </div>
    </form>
  );
}

function Section({ title, hint, aside, children }: { title: string; hint: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section className="grid gap-x-8 gap-y-6 rounded-sm bg-white p-5 md:p-6 lg:grid-cols-[13.75rem_1fr] xl:grid-cols-[18.75rem_1fr] xl:gap-x-14 xl:py-8">
      <div>
        <h2 className="mb-1.5 text-[22px] font-extrabold">{title}</h2>
        <p className="text-muted">{hint}</p>
        {aside}
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

function CourierRow({ courier, onToggle, onToggleService }: { courier: Courier; onToggle: () => void; onToggleService: (name: string) => void }) {
  return (
    <li className="grid min-h-16 grid-cols-[3rem_1fr] items-center gap-x-5 border-b border-line py-2 last:border-0 md:grid-cols-[3rem_9.5rem_1fr]">
      <Switch isOn={courier.isActive} label={courier.name} onToggle={onToggle} />
      <span className="font-bold">{courier.name}</span>
      <div className="flex min-h-11 flex-wrap items-center gap-x-5 text-[15px] max-md:col-start-2">
        {courier.isActive ? (
          courier.services.map((service) => (
            <label key={service.name} className="flex min-h-11 cursor-pointer items-center gap-2.5 font-semibold">
              <input type="checkbox" className="size-5 shrink-0" checked={service.isActive} onChange={() => onToggleService(service.name)} />
              {service.name}
            </label>
          ))
        ) : (
          <span className="text-muted">{courier.services.map((service) => service.name).join(", ")}</span>
        )}
      </div>
    </li>
  );
}

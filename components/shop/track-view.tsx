"use client";

import { useEffect, useState, useTransition, type FormEvent } from "react";
import { findOrder } from "@/app/(shop)/track/actions";
import { Button, ButtonLink } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { TextField } from "@/components/ui/field";
import { cx } from "@/lib/cx";
import { formatRupiah } from "@/lib/format";
import { matchesOrder, paymentStatusOf, timelineOf, totalOf } from "@/lib/orders";
import { useHydrated } from "@/lib/stores/local-store";
import { cancelExpiredOrders, usePlacedOrders } from "@/lib/stores/placed-orders";
import type { Order, OrderStatus } from "@/lib/types";

const headings: Record<OrderStatus, string> = {
  "Awaiting payment": "Waiting for payment",
  Processing: "Getting it ready",
  Shipped: "On its way to you",
  Delivered: "Delivered",
  Cancelled: "Order cancelled",
};

const shippingStatus: Record<OrderStatus, string> = {
  "Awaiting payment": "Not started",
  Processing: "Being packed",
  Shipped: "In transit",
  Delivered: "Delivered",
  Cancelled: "Not shipped",
};

type Search = { status: "idle" } | { status: "missing" } | { status: "found"; order: Order };

export function TrackView({ initialNumber }: { initialNumber: string }) {
  const placedOrders = usePlacedOrders();
  const isHydrated = useHydrated();
  const [search, setSearch] = useState<Search>({ status: "idle" });
  const [isSearching, startSearch] = useTransition();

  useEffect(cancelExpiredOrders, []);

  // An order placed in this browser needs no check, and stays up to date.
  const placedHere = (wanted: string) => placedOrders.find((order) => order.number === wanted);
  const found = search.status === "found" ? (placedHere(search.order.number) ?? search.order) : null;
  const shown = search.status === "idle" ? placedHere(initialNumber) : found;

  // The fields are uncontrolled, so text typed while the page loads is kept.
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const number = String(fields.get("number"));
    const contact = String(fields.get("contact"));
    startSearch(async () => {
      const order =
        placedOrders.find((o) => matchesOrder(o, number, contact)) ?? (await findOrder(number, contact));
      setSearch(order ? { status: "found", order } : { status: "missing" });
    });
  }

  return (
    <>
      <form onSubmit={submit} className="mb-5 grid items-end gap-4 md:grid-cols-[1fr_1fr_auto]">
        <TextField label="Order number" required name="number" placeholder="UC-261224-0183" defaultValue={initialNumber} />
        <TextField label="WhatsApp number or email" required name="contact" placeholder="The one you used at checkout" />
        <Button type="submit" variant="primary" disabled={isSearching || !isHydrated} className="min-h-12 px-8">
          {isSearching ? "Searching…" : "Track Order"}
        </Button>
      </form>
      <div aria-live="polite" className="min-h-60">
        {search.status === "missing" && (
          <div className="pt-8 pb-20">
            <h2 className="headline mb-2 text-5xl">No order found</h2>
            <p className="max-w-[54ch] text-[17px]">
              The order number and contact don’t match. Check the number in your confirmation message,
              and use the same WhatsApp number or email you gave at checkout.
            </p>
          </div>
        )}
        {shown && <OrderProgress order={shown} />}
      </div>
    </>
  );
}

function OrderProgress({ order }: { order: Order }) {
  const { shipping } = order;
  const facts = [
    { term: "Payment status", value: order.paidAt ? `Paid with ${order.paymentMethod ?? "transfer"}` : paymentStatusOf(order) },
    { term: "Shipping status", value: shippingStatus[order.status] },
    { term: "Courier", value: `${shipping.courier} ${shipping.service}` },
    { term: "Delivery time", value: shipping.eta },
    { term: "Total", value: formatRupiah(totalOf(order)) },
  ];
  return (
    <div className="grid items-start gap-12 border-t-[1.5px] border-navy pt-11 text-[17px] lg:grid-cols-[1.2fr_1fr] lg:gap-20">
      <section>
        <h2 className="headline mb-9 text-[60px] md:text-[72px]">{headings[order.status]}</h2>
        {order.status === "Cancelled" ? (
          <p className="max-w-[48ch]">
            {order.paidAt
              ? "This order was cancelled. Contact us if you have a question about the refund."
              : "The payment didn’t arrive in time, so this order was cancelled. Nothing was charged."}
          </p>
        ) : (
          <Timeline order={order} />
        )}
        {order.status === "Awaiting payment" && (
          <ButtonLink href={`/payment/${order.number}`} variant="primary">Pay Now</ButtonLink>
        )}
      </section>
      <section className="rounded-sm bg-white p-6 md:p-9">
        <h2 className="headline mb-5 text-[40px]">{order.number}</h2>
        <dl>
          {facts.map(({ term, value }) => (
            <div key={term} className="flex justify-between gap-5 border-t border-line py-3.5">
              <dt className="text-muted">{term}</dt>
              <dd className="text-right font-bold">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-4 rounded-sm bg-neutral p-5">
          <div>
            <p className="text-[15px] text-muted">Tracking number</p>
            <p className="text-[22px] font-extrabold break-all tabular-nums">{shipping.trackingNumber ?? "Not available yet"}</p>
          </div>
          {shipping.trackingNumber && <CopyButton key={shipping.trackingNumber} text={shipping.trackingNumber} />}
        </div>
      </section>
    </div>
  );
}

function Timeline({ order }: { order: Order }) {
  const steps = timelineOf(order);
  return (
    <ol>
      {steps.map((step, index) => (
        <li key={step.title} aria-current={step.state === "current" ? "step" : undefined} className="flex gap-6">
          <div aria-hidden className="flex w-8 shrink-0 flex-col items-center">
            <span
              className={cx(
                "flex size-8 shrink-0 items-center justify-center rounded-full border-2 border-navy",
                step.state === "done" && "bg-navy",
                step.state === "current" && "bg-orange",
              )}
            >
              {step.state === "done" && (
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="var(--color-cream)" strokeWidth="2.6">
                  <path d="m3 8.5 3.4 3.4L13 5" />
                </svg>
              )}
            </span>
            {index < steps.length - 1 && (
              <span className={cx("min-h-11 w-[3px] flex-1", step.state === "done" ? "bg-navy" : "bg-line-cream")} />
            )}
          </div>
          <div className="pb-8">
            <h3 className="text-[21px] leading-8 font-extrabold">{step.title}</h3>
            <p className="text-muted">{step.detail}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

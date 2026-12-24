"use client";

import { useRouter } from "next/navigation";
import { use, useEffect, useRef, useState } from "react";
import { PageTitle } from "@/components/shop/page-title";
import { Button, ButtonLink } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { ToggleButton } from "@/components/ui/toggle-button";
import { SAMPLE_QR_PATH, SAMPLE_QR_SIZE } from "@/lib/data/sample-qr";
import { cx } from "@/lib/cx";
import { formatDate, formatRupiah, formatTime } from "@/lib/format";
import { totalOf, withStatus } from "@/lib/orders";
import { useHydrated, useNowSeconds } from "@/lib/stores/local-store";
import { updatePlacedOrder, usePlacedOrders } from "@/lib/stores/placed-orders";
import type { Order } from "@/lib/types";

const bankPrefixes = { BCA: "8808", Mandiri: "8950", BNI: "9880", BRI: "1277" };
type Bank = keyof typeof bankPrefixes;
type Method = "QRIS" | "Virtual Account";

/** A made-up number. The real one will come from the payment provider. */
function virtualAccountNumber(bank: Bank, orderNumber: string) {
  const [, day, sequence] = orderNumber.split("-");
  return `${bankPrefixes[bank]} 0000 ${day.slice(0, 4)} ${sequence}`;
}

export function PaymentView({ params }: { params: Promise<{ orderNumber: string }> }) {
  const { orderNumber } = use(params);
  const order = usePlacedOrders().find((o) => o.number === decodeURIComponent(orderNumber));
  const isHydrated = useHydrated();

  if (!isHydrated) return <div className="min-h-[40rem]" />;
  if (!order) {
    return (
      <Notice title="No order here" text="We can’t find this order in your browser. If you placed it on another device, track it with your WhatsApp number or email.">
        <ButtonLink href="/track" variant="primary" size="lg">Track an Order</ButtonLink>
      </Notice>
    );
  }
  if (order.paidAt) {
    return (
      <Notice title="Already paid" text={`We’ve received the payment for ${order.number}.`}>
        <ButtonLink href={`/track?order=${order.number}`} variant="primary" size="lg">Show My Order</ButtonLink>
      </Notice>
    );
  }
  return <PendingPayment order={order} />;
}

function Notice({ title, text, children }: { title: string; text: string; children: React.ReactNode }) {
  return (
    <div className="shell flex flex-col items-start gap-6 pt-8 pb-30 md:pt-14">
      <PageTitle>{title}</PageTitle>
      <p className="max-w-[54ch] text-lg">{text}</p>
      {children}
    </div>
  );
}

function PendingPayment({ order }: { order: Order }) {
  const router = useRouter();
  const now = useNowSeconds();
  const [method, setMethod] = useState<Method>("QRIS");
  const [bank, setBank] = useState<Bank>("BCA");

  const deadline = Math.floor(Date.parse(order.payBefore) / 1000);
  const secondsLeft = now === null ? null : Math.max(0, deadline - now);
  const hasExpired = secondsLeft === 0 || order.status === "Cancelled";

  // Stands in for the payment provider telling us that the time ran out.
  const wasCancelled = useRef(order.status === "Cancelled");
  useEffect(() => {
    if (!hasExpired || wasCancelled.current) return;
    wasCancelled.current = true;
    updatePlacedOrder(order.number, (o) => withStatus(o, "Cancelled", o.payBefore));
  }, [hasExpired, order.number]);

  if (hasExpired) {
    return (
      <Notice title="Time ran out" text={`Order ${order.number} was cancelled because it wasn’t paid in time. Nothing was charged.`}>
        <ButtonLink href="/shop" variant="primary" size="lg">Order Again</ButtonLink>
      </Notice>
    );
  }

  const total = formatRupiah(totalOf(order));
  const facts = [
    { term: "Order number", value: order.number },
    { term: "Total payment", value: total },
    { term: "Pay before", value: `${formatDate(order.payBefore)}, ${formatTime(order.payBefore)} WIB` },
  ];

  /** Stands in for the payment provider confirming the payment. */
  function confirmPayment() {
    const paidWith = method === "QRIS" ? "QRIS" : `${bank} virtual account`;
    updatePlacedOrder(order.number, (o) => ({
      ...withStatus(o, "Processing", new Date().toISOString()),
      paymentMethod: paidWith,
    }));
    router.push(`/track?order=${order.number}`);
  }

  return (
    <>
      <section className="on-dark bg-navy text-cream">
        <div className="shell grid items-end gap-x-18 gap-y-7 py-10 md:py-16 xl:grid-cols-[1fr_auto]">
          <div className="flex flex-col gap-8">
            <h1 className="headline text-[64px] leading-[0.86] lg:text-[104px]">
              Waiting for <br className="hidden md:inline" />
              your payment
            </h1>
            <dl className="grid gap-x-14 gap-y-3 md:grid-cols-[repeat(3,auto)] md:justify-start">
              {facts.map(({ term, value }) => (
                <div key={term}>
                  <dt className="text-[15px] text-muted-dark">{term}</dt>
                  <dd className="text-xl font-extrabold">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <Countdown seconds={secondsLeft} />
        </div>
      </section>

      <div className="shell grid items-start gap-14 pt-10 pb-18 md:pt-16 md:pb-30 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
        <section aria-label="Payment method">
          <div className="mb-9 grid grid-cols-2 overflow-hidden rounded-sm border-[1.5px] border-navy">
            {(["QRIS", "Virtual Account"] as const).map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={option === method}
                onClick={() => setMethod(option)}
                className={cx("h-15 px-2 text-[17px] font-extrabold -outline-offset-4!", option === method ? "bg-navy text-cream focus-visible:outline-cream" : "hover:bg-white")}
              >
                {option}
              </button>
            ))}
          </div>
          {method === "QRIS" ? (
            <QrisPanel total={total} />
          ) : (
            <VirtualAccountPanel bank={bank} onBankChange={setBank} orderNumber={order.number} total={total} />
          )}
        </section>
        <section>
          <h2 className="headline mb-3 text-5xl">How to pay</h2>
          <ol className="mb-8 border-t-[1.5px] border-navy text-[17px]">
            {stepsFor(method, bank, total).map((step, index) => (
              <li key={step} className="flex gap-5 border-b border-line-cream py-4">
                <span aria-hidden className="w-6 shrink-0 text-[26px] leading-none font-black [font-stretch:62%]">{index + 1}</span>
                {step}
              </li>
            ))}
          </ol>
          <Button variant="primary" size="lg" className="w-full" onClick={confirmPayment}>I’ve paid, show my order</Button>
          <p className="mt-4 text-[15px] text-muted">
            Unpaid orders are cancelled when the time runs out. You can order again any time.
          </p>
        </section>
      </div>
    </>
  );
}

function Countdown({ seconds }: { seconds: number | null }) {
  const two = (n: number) => String(n).padStart(2, "0");
  const clock = seconds === null ? "--:--" : `${two(Math.floor(seconds / 60))}:${two(seconds % 60)}`;
  return (
    <div className="@container xl:w-[27rem]">
      <p className="text-[15px] text-muted-dark">Time left</p>
      <p
        role="timer"
        aria-label={seconds === null ? undefined : `${Math.ceil(seconds / 60)} minutes left to pay`}
        className="-ml-[0.03em] text-[min(48cqi,200px)] leading-[0.84] font-black tabular-nums text-orange [font-stretch:62%]"
      >
        {clock}
      </p>
    </div>
  );
}

function QrisPanel({ total }: { total: string }) {
  return (
    <div className="grid items-center gap-6 md:grid-cols-[minmax(0,18.75rem)_1fr] md:gap-10">
      <div className="rounded-sm bg-white p-6">
        <svg viewBox={`0 0 ${SAMPLE_QR_SIZE} ${SAMPLE_QR_SIZE}`} role="img" aria-label="Sample QR code" shapeRendering="crispEdges" className="block w-full">
          <path fill="var(--color-navy)" d={SAMPLE_QR_PATH} />
        </svg>
      </div>
      <div className="flex flex-col gap-3 text-[17px]">
        <h2 className="headline text-5xl">Scan to pay {total}</h2>
        <p>Works with any bank app or e-wallet that supports QRIS. The amount fills in by itself.</p>
        <p className="text-[15px] text-muted">Sample code for this demo, not a live payment.</p>
      </div>
    </div>
  );
}

function VirtualAccountPanel({
  bank,
  onBankChange,
  orderNumber,
  total,
}: {
  bank: Bank;
  onBankChange: (bank: Bank) => void;
  orderNumber: string;
  total: string;
}) {
  const number = virtualAccountNumber(bank, orderNumber);
  return (
    <div className="flex flex-col gap-7">
      <div role="group" aria-label="Bank" className="grid grid-cols-2 gap-2 md:grid-cols-4">
        {(Object.keys(bankPrefixes) as Bank[]).map((option) => (
          <ToggleButton key={option} isOn={option === bank} onClick={() => onBankChange(option)} className="min-h-14 text-base">
            {option}
          </ToggleButton>
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-5 rounded-sm bg-white p-7">
        <div>
          <p className="text-[15px] text-muted">{bank} virtual account number</p>
          <p className="text-[clamp(26px,7.2vw,34px)] leading-tight font-extrabold whitespace-nowrap tabular-nums [font-stretch:88%]">{number}</p>
        </div>
        <CopyButton key={number} text={number.replaceAll(" ", "")} label="Copy number" />
      </div>
      <p className="text-[15px] text-muted">
        Sample number for this demo. Transfer exactly {total} so we can match the payment.
      </p>
    </div>
  );
}

function stepsFor(method: Method, bank: Bank, total: string) {
  return method === "QRIS"
    ? [
        "Open your bank app or e-wallet and choose Scan or QRIS.",
        "Scan the code, or save it as an image and upload it.",
        `Check that the amount is ${total}, then confirm.`,
        "Come back here. We confirm the payment within a minute or so.",
      ]
    : [
        `Open ${bank} mobile banking or go to an ATM.`,
        "Choose Transfer, then Virtual Account.",
        `Enter the number shown here and check that the amount is ${total}.`,
        "Confirm. We mark the order as paid within a minute or so.",
      ];
}

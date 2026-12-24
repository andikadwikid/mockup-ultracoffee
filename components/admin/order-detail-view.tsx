"use client";

import { use, useState, type FormEvent, type ReactNode } from "react";
import { useAdmin } from "@/components/admin/admin-provider";
import { AdminTitle, BackLink, Panel, ProductCell, TableScroll } from "@/components/admin/admin-ui";
import { Button } from "@/components/ui/button";
import { SelectField, TextField } from "@/components/ui/field";
import { StatusChip, chipClass } from "@/components/ui/status-chip";
import { countBags, subtotalOf } from "@/lib/catalog";
import { cx } from "@/lib/cx";
import { formatRupiah, formatShortDateTime, formatWeight, pluralize } from "@/lib/format";
import { hasLeftShelf } from "@/lib/inventory";
import { paymentStatusOf, totalOf } from "@/lib/orders";
import { useHydrated } from "@/lib/stores/local-store";
import { ORDER_STATUSES, type CartLine, type Order, type OrderStatus } from "@/lib/types";

export function OrderDetailView({ params }: { params: Promise<{ orderNumber: string }> }) {
  const { orderNumber } = use(params);
  const { orders } = useAdmin();
  const isHydrated = useHydrated();
  const order = orders.find((o) => o.number === decodeURIComponent(orderNumber));

  if (order) return <OrderDetail order={order} />;
  if (!isHydrated) return null;
  return (
    <>
      <BackLink href="/admin/orders">All orders</BackLink>
      <AdminTitle className="mb-4">Order not found</AdminTitle>
      <p className="text-[17px]">There is no order with this number. Check it in the list of orders.</p>
    </>
  );
}

function OrderDetail({ order }: { order: Order }) {
  const { customer, address, shipping } = order;
  const paymentStatus = paymentStatusOf(order);
  const netGrams = order.lines.reduce((sum, line) => sum + line.weightGrams * line.quantity, 0);
  return (
    <div className="text-base">
      <BackLink href="/admin/orders">All orders</BackLink>
      <div className="mb-7 flex flex-wrap items-center gap-x-5 gap-y-3">
        <AdminTitle>{order.number}</AdminTitle>
        <span className={cx(chipClass, "bg-cream ring-navy")}>{paymentStatus}</span>
        <span aria-live="polite"><StatusChip status={order.status} /></span>
      </div>
      <div className="grid items-start gap-6 xl:grid-cols-[1.7fr_1fr]">
        <div className="flex min-w-0 flex-col gap-6">
          <OrderedProducts order={order} />
          <ShippingForm order={order} />
        </div>
        <div className="grid min-w-0 gap-6 md:grid-cols-2 xl:grid-cols-1">
          <StatusForm order={order} />
          <SidePanel title="Order information">
            <Facts
              facts={[
                ["Placed", formatShortDateTime(order.placedAt)],
                ["Weight", formatWeight(netGrams)],
                ["Bags", countBags(order.lines)],
              ]}
            />
          </SidePanel>
          <SidePanel title="Customer">
            <p className="font-semibold">{customer.name}</p>
            <p>{customer.whatsapp}</p>
            <p className="wrap-anywhere">{customer.email}</p>
          </SidePanel>
          <SidePanel title="Shipping address">
            <address className="not-italic">
              {address.street}
              <br />
              {address.district}, {address.city}
              <br />
              {address.province} {address.postalCode}
            </address>
          </SidePanel>
          <SidePanel title="Payment information">
            <Facts
              facts={[
                ["Method", order.paymentMethod ?? "Not chosen yet"],
                ["Status", order.paidAt ? `Paid, ${formatShortDateTime(order.paidAt)}` : paymentStatus],
                ["Amount", formatRupiah(totalOf(order))],
              ]}
            />
          </SidePanel>
          <SidePanel title="Shipping information">
            <Facts
              facts={[
                ["Courier", `${shipping.courier} ${shipping.service}`],
                ["Tracking", shipping.trackingNumber ?? "Not added yet"],
              ]}
            />
          </SidePanel>
        </div>
      </div>
    </div>
  );
}

function SidePanel({ title, className, children }: { title: string; className?: string; children: ReactNode }) {
  return (
    <section className={cx("rounded-sm bg-white p-5 md:p-6", className)}>
      <h2 className="mb-2.5 text-lg font-extrabold">{title}</h2>
      {children}
    </section>
  );
}

function Facts({ facts }: { facts: [term: string, value: ReactNode][] }) {
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-2">
      {facts.map(([term, value]) => (
        <div key={term} className="contents">
          <dt className="text-muted">{term}</dt>
          <dd className="font-semibold wrap-anywhere">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function OrderedProducts({ order }: { order: Order }) {
  const describe = (line: CartLine) => `${formatWeight(line.weightGrams)}, ${line.grind}`;
  return (
    <Panel title="Ordered products">
      <TableScroll label="Ordered products">
        <table className="data-table min-w-[560px]">
          <thead>
            <tr>
              {["Product", "Price", "Qty", "Subtotal"].map((heading) => (
                <th key={heading} scope="col">{heading}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {order.lines.map((line) => (
              <tr key={line.id}>
                <th scope="row"><ProductCell image={line.image} name={line.productName} detail={describe(line)} /></th>
                <td>{formatRupiah(line.unitPrice)}</td>
                <td>{line.quantity}</td>
                <td className="font-bold">{formatRupiah(line.unitPrice * line.quantity)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot className="[&_td]:border-0 [&_th]:border-0 [&_tr:first-child>*]:border-t [&_tr:first-child>*]:border-line">
            <tr>
              <th scope="row" colSpan={3} className="font-normal">Product subtotal</th>
              <td className="font-bold">{formatRupiah(subtotalOf(order.lines))}</td>
            </tr>
            <tr>
              <th scope="row" colSpan={3} className="font-normal">Shipping, {order.shipping.courier} {order.shipping.service}</th>
              <td className="font-bold">{formatRupiah(order.shipping.cost)}</td>
            </tr>
            <tr className="text-lg font-extrabold">
              <th scope="row" colSpan={3}>Total</th>
              <td>{formatRupiah(totalOf(order))}</td>
            </tr>
          </tfoot>
        </table>
      </TableScroll>
    </Panel>
  );
}

const shippingHints: Record<OrderStatus, string> = {
  "Awaiting payment": "Wait for the payment before you pack this order.",
  Processing: "Save the tracking number first, then mark the order as shipped.",
  Shipped: "This order is on its way.",
  Delivered: "This order has been delivered.",
  Cancelled: "This order is cancelled, so there is nothing to ship.",
};

function ShippingForm({ order }: { order: Order }) {
  const { settings, saveShipping, changeStatus } = useAdmin();
  const { shipping, status } = order;
  const [courierName, setCourierName] = useState(shipping.courier);
  const [serviceName, setServiceName] = useState(shipping.service);
  const [trackingNumber, setTrackingNumber] = useState(shipping.trackingNumber ?? "");
  const [message, setMessage] = useState("");

  // The customer's courier stays on the list, even if it was turned off since.
  const couriers = settings.couriers.filter((c) => c.isActive || c.name === shipping.courier);
  const services = couriers.find((c) => c.name === courierName)?.services ?? [];
  const isSaved =
    !!shipping.trackingNumber &&
    trackingNumber.trim() === shipping.trackingNumber &&
    courierName === shipping.courier &&
    serviceName === shipping.service;
  const isShipped = hasLeftShelf(status);

  function edit(change: () => void) {
    change();
    setMessage("");
  }

  function save(event: FormEvent) {
    event.preventDefault();
    if (!trackingNumber.trim()) {
      setMessage("Enter a tracking number before saving.");
      return;
    }
    saveShipping(order, {
      ...shipping,
      courier: courierName,
      service: serviceName,
      eta: services.find((s) => s.name === serviceName)?.eta ?? shipping.eta,
      trackingNumber: trackingNumber.trim(),
    });
    setMessage("Tracking number saved.");
  }

  function ship() {
    changeStatus(order, "Shipped");
    setMessage("Marked as shipped. The customer gets the tracking number on WhatsApp and email.");
  }

  return (
    <Panel title="Shipping management">
      <p className="mb-5 text-muted">{shippingHints[status]}</p>
      <form onSubmit={save} className="grid gap-4 md:grid-cols-2">
        <SelectField
          label="Courier"
          options={couriers.map((c) => c.name)}
          value={courierName}
          onChange={(e) =>
            edit(() => {
              setCourierName(e.target.value);
              setServiceName(couriers.find((c) => c.name === e.target.value)?.services[0].name ?? "");
            })
          }
        />
        <SelectField
          label="Shipping service"
          options={services.map((s) => ({ value: s.name, label: `${s.name}, ${s.eta.replace(/^Arrives (in )?/, "")}` }))}
          value={serviceName}
          onChange={(e) => edit(() => setServiceName(e.target.value))}
        />
        <TextField
          label="Tracking number"
          placeholder="Type or scan the number on the label"
          autoComplete="off"
          className="md:col-span-2"
          value={trackingNumber}
          onChange={(e) => edit(() => setTrackingNumber(e.target.value))}
        />
        <Button type="submit">{isSaved ? "Tracking Number Saved" : "Save Tracking Number"}</Button>
        <Button variant="primary" disabled={!isSaved || status !== "Processing"} onClick={ship}>
          {isShipped ? "Shipped" : "Mark as Shipped"}
        </Button>
        <p role="status" className="font-semibold empty:hidden md:col-span-2">{message}</p>
      </form>
    </Panel>
  );
}

function StatusForm({ order }: { order: Order }) {
  const { changeStatus } = useAdmin();
  const [picked, setPicked] = useState<OrderStatus | null>(null);
  const [message, setMessage] = useState("");
  const [needsTracking, setNeedsTracking] = useState(false);
  const status = picked ?? order.status;
  const bagCount = countBags(order.lines);
  const bags = pluralize(bagCount, "bag");

  const hints: Record<OrderStatus, string> = {
    "Awaiting payment": "Use this if the payment was marked as paid by mistake.",
    Processing: "Paid and being roasted or packed.",
    Shipped: "Needs a saved tracking number.",
    Delivered: "The parcel has reached the customer.",
    Cancelled: `Puts the ${bags} back in stock. Refund the customer yourself if they have paid.`,
  };

  function submit(event: FormEvent) {
    event.preventDefault();
    if (status === order.status) {
      setMessage("The order already has this status.");
    } else if (hasLeftShelf(status) && !order.shipping.trackingNumber) {
      setNeedsTracking(true);
    } else {
      changeStatus(order, status);
      setPicked(null);
      setMessage(status === "Cancelled" ? `Order cancelled. ${bags} ${bagCount === 1 ? "is" : "are"} back in stock.` : `Status changed to ${status}.`);
    }
  }

  return (
    <SidePanel title="Change order status" className="md:col-span-2 xl:col-span-1">
      <form onSubmit={submit}>
        <SelectField
          label="New status"
          options={ORDER_STATUSES}
          value={status}
          onChange={(e) => {
            setPicked(e.target.value as OrderStatus);
            setMessage("");
            setNeedsTracking(false);
          }}
        />
        <p className="mt-2.5 mb-3.5 text-[15px] text-muted">{hints[status]}</p>
        <Button type="submit" className="w-full">Update Status</Button>
        <p role="status" className="mt-3 font-semibold empty:hidden">
          {needsTracking && !order.shipping.trackingNumber
            ? `Save a tracking number first, then mark the order as ${status.toLowerCase()}.`
            : message}
        </p>
      </form>
    </SidePanel>
  );
}

import { subtotalOf } from "@/lib/catalog";
import { digitsOnly, formatDateTime } from "@/lib/format";
import type { Order, OrderStatus, PaymentStatus } from "@/lib/types";

export const PAYMENT_WINDOW_MS = 60 * 60 * 1000;

export const totalOf = (order: Order) =>
  subtotalOf(order.lines) + order.shipping.cost;

export function paymentStatusOf(order: Order): PaymentStatus {
  if (order.paidAt) return "Paid";
  return order.status === "Cancelled" ? "Expired" : "Unpaid";
}

/** Open orders hold their bags until they are shipped or cancelled. */
export const isOpen = (status: OrderStatus) =>
  status === "Awaiting payment" || status === "Processing";

/** The order number alone is easy to guess, so the contact has to match too. */
export function matchesOrder(order: Order, number: string, contact: string) {
  const typed = contact.trim().toLowerCase();
  const phone = digitsOnly(typed);
  return (
    order.number === number.trim().toUpperCase() &&
    (order.customer.email.toLowerCase() === typed ||
      (phone.length >= 10 && digitsOnly(order.customer.whatsapp) === phone))
  );
}

/** Returns the order after a status change, with the matching dates filled in. */
export function withStatus(order: Order, status: OrderStatus, at: string): Order {
  const next: Order = { ...order, status };
  if (status === "Awaiting payment") {
    next.paidAt = undefined;
  } else if (status === "Cancelled") {
    next.cancelledAt = at;
    return next;
  } else {
    next.paidAt ??= at;
  }
  next.cancelledAt = undefined;
  next.shippedAt = status === "Shipped" || status === "Delivered" ? (order.shippedAt ?? at) : undefined;
  next.deliveredAt = status === "Delivered" ? (order.deliveredAt ?? at) : undefined;
  return next;
}

/** "Arrives tomorrow" is only true on the day the parcel leaves. */
function arrivalAfterShipping(eta: string) {
  if (eta === "Arrives tomorrow") return "Arrives the day after shipping";
  if (eta === "Arrives today") return "Arrives the day it ships";
  return `${eta} after shipping`;
}

export interface TimelineStep {
  title: string;
  detail: string;
  state: "done" | "current" | "upcoming";
}

export function timelineOf(order: Order): TimelineStep[] {
  const current = { "Awaiting payment": 0, Processing: 2, Shipped: 3, Delivered: 4, Cancelled: 0 }[order.status];
  const steps = [
    { title: "Order Placed", detail: formatDateTime(order.placedAt) },
    {
      title: "Payment Confirmed",
      detail: order.paidAt ? formatDateTime(order.paidAt) : `Pay before ${formatDateTime(order.payBefore)}`,
    },
    {
      title: "Processing",
      detail: current > 2 ? "Roasted and packed" : current === 2 ? "We are roasting and packing your order" : "Starts after we receive your payment",
    },
    {
      title: "Shipped",
      detail: order.shippedAt ? `Handed to ${order.shipping.courier} on ${formatDateTime(order.shippedAt)}` : "You get the tracking number on WhatsApp and email",
    },
    {
      title: "Delivered",
      detail: order.deliveredAt ? formatDateTime(order.deliveredAt) : arrivalAfterShipping(order.shipping.eta),
    },
  ];
  return steps.map((step, index) => ({
    ...step,
    state: index < current || order.status === "Delivered" ? "done" : index === current ? "current" : "upcoming",
  }));
}

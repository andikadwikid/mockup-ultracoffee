"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { applyStatusToShelf, bagsPerVariant, hasLeftShelf, moveBags } from "@/lib/inventory";
import { withStatus } from "@/lib/orders";
import { cancelExpiredOrders, updatePlacedOrder, usePlacedOrders } from "@/lib/stores/placed-orders";
import type { Order, Origin, OrderShipping, OrderStatus, Product, StockAdjustment, StoreSettings } from "@/lib/types";

/** What the server sends: the starting point for everything in the admin. */
export interface AdminData {
  origins: Origin[];
  products: Product[];
  orders: Order[];
  settings: StoreSettings;
  adjustments: StockAdjustment[];
  /** The store's current time, used for "today". */
  now: string;
}

interface AdminStore extends AdminData {
  /** A message that has to survive a page change, such as "Gayo was deleted". */
  notice: string;
  setNotice: (text: string) => void;
  saveProduct: (product: Product) => void;
  deleteProduct: (slug: string) => void;
  changeStock: (changes: Omit<StockAdjustment, "at">[]) => void;
  changeStatus: (order: Order, status: OrderStatus) => void;
  saveShipping: (order: Order, shipping: OrderShipping) => void;
  saveSettings: (settings: StoreSettings) => void;
}

const AdminContext = createContext<AdminStore | null>(null);

export function useAdmin() {
  const store = useContext(AdminContext);
  if (!store) throw new Error("useAdmin only works inside AdminProvider");
  return store;
}

/**
 * Holds the admin's data in memory while there is no backend, so changes last
 * until the page is reloaded. Orders placed in this browser are the exception:
 * they live in localStorage. To connect a backend, turn each function below
 * into a request.
 */
export function AdminProvider({ data, children }: { data: AdminData; children: ReactNode }) {
  const [shelf, setShelf] = useState(data.products);
  const [dummyOrders, setDummyOrders] = useState(data.orders);
  const [settings, setSettings] = useState(data.settings);
  const [adjustments, setAdjustments] = useState(data.adjustments);
  const [notice, setNotice] = useState("");
  const placedOrders = usePlacedOrders();

  useEffect(cancelExpiredOrders, []);

  const store = useMemo<AdminStore>(() => {
    // `shelf` doesn't know about placed orders, so take off what they shipped.
    const shippedBags = bagsPerVariant(placedOrders.filter((order) => hasLeftShelf(order.status)));

    function updateOrder(number: string, update: (order: Order) => Order) {
      if (placedOrders.some((order) => order.number === number)) {
        updatePlacedOrder(number, update);
      } else {
        setDummyOrders((orders) => orders.map((order) => (order.number === number ? update(order) : order)));
      }
    }

    return {
      origins: data.origins,
      products: moveBags(shelf, shippedBags, -1),
      orders: [...placedOrders, ...dummyOrders],
      settings,
      adjustments,
      now: data.now,
      notice,
      setNotice,

      saveProduct(product) {
        const [saved] = moveBags([product], shippedBags, 1);
        setShelf((products) =>
          products.some((p) => p.slug === saved.slug)
            ? products.map((p) => (p.slug === saved.slug ? saved : p))
            : [saved, ...products],
        );
      },

      deleteProduct(slug) {
        setShelf((products) => products.filter((product) => product.slug !== slug));
      },

      changeStock(changes) {
        const at = new Date().toISOString();
        const bags = new Map(changes.map(({ variantId, change }) => [variantId, change]));
        setShelf((products) => moveBags(products, bags, 1));
        setAdjustments((current) => [...changes.map((change) => ({ ...change, at })), ...current]);
      },

      changeStatus(order, status) {
        const at = new Date().toISOString();
        if (!placedOrders.some(({ number }) => number === order.number)) {
          setShelf((products) => applyStatusToShelf(products, order, status));
        }
        updateOrder(order.number, (current) => withStatus(current, status, at));
      },

      saveShipping(order, shipping) {
        updateOrder(order.number, (current) => ({ ...current, shipping }));
      },

      saveSettings: setSettings,
    };
  }, [shelf, dummyOrders, placedOrders, settings, adjustments, notice, data.now, data.origins]);

  return <AdminContext value={store}>{children}</AdminContext>;
}

import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminNav, CurrentAdminNav } from "@/components/admin/admin-nav";
import { AdminProvider } from "@/components/admin/admin-provider";
import { getOrders, getStockAdjustments, getStoreTime } from "@/lib/services/orders";
import { getAllProducts, getOrigins } from "@/lib/services/products";
import { getStoreSettings } from "@/lib/services/settings";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s | ULTRA COFFEE Admin" },
  robots: { index: false, follow: false },
};

// TODO: there is no sign-in yet. Add one before this goes online.
export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const [origins, products, orders, settings, adjustments, now] = await Promise.all([
    getOrigins(),
    getAllProducts(),
    getOrders(),
    getStoreSettings(),
    getStockAdjustments(),
    getStoreTime(),
  ]);
  return (
    <AdminProvider data={{ origins, products, orders, settings, adjustments, now }}>
      <div className="grid min-h-dvh grid-rows-[auto_1fr] bg-neutral text-[15px] leading-[1.45] xl:grid-cols-[14.5rem_minmax(0,1fr)] xl:grid-rows-1">
        <Suspense fallback={<AdminNav pathname={null} />}>
          <CurrentAdminNav />
        </Suspense>
        <main className="w-full max-w-[85rem] min-w-0 px-5 pt-7 pb-14 md:px-6 xl:px-10 xl:pt-9 xl:pb-16">{children}</main>
      </div>
    </AdminProvider>
  );
}

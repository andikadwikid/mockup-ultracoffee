"use client";

import { useState } from "react";
import { useAdmin } from "@/components/admin/admin-provider";
import { AdminTitle, Panel, PanelLink, ProductCell, TableScroll } from "@/components/admin/admin-ui";
import { Button, ButtonLink } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { SelectField, TextField } from "@/components/ui/field";
import { RoastLabel } from "@/components/ui/roast-label";
import { Switch } from "@/components/ui/switch";
import { weightOptions } from "@/lib/catalog";
import { formatRupiah, pluralize } from "@/lib/format";
import { stockLevel, stockRows } from "@/lib/inventory";
import { ROAST_LEVELS, type Product, type RoastLevel } from "@/lib/types";

type Visibility = "all" | "visible" | "hidden";

function priceRange(product: Product) {
  const prices = product.variants.map((variant) => variant.price);
  const [lowest, highest] = [Math.min(...prices), Math.max(...prices)];
  return lowest === highest ? formatRupiah(lowest) : `${formatRupiah(lowest)} to ${formatRupiah(highest)}`;
}

export function ProductsView() {
  const { products, orders, settings, notice, setNotice, saveProduct, deleteProduct } = useAdmin();
  const [query, setQuery] = useState("");
  const [roast, setRoast] = useState<RoastLevel | "all">("all");
  const [visibility, setVisibility] = useState<Visibility>("all");
  const [toDelete, setToDelete] = useState<Product | null>(null);

  const stock = stockRows(products, orders);
  const words = query.trim().toLowerCase();
  const listed = products.filter(
    (product) =>
      `${product.name} ${product.region}`.toLowerCase().includes(words) &&
      (roast === "all" || product.roast === roast) &&
      (visibility === "all" || product.isVisible === (visibility === "visible")),
  );
  const visibleCount = products.filter((product) => product.isVisible).length;

  function setVisible(product: Product, isVisible: boolean, message = "") {
    saveProduct({ ...product, isVisible });
    setNotice(message);
  }

  function closeDialog(action?: (product: Product) => void) {
    if (toDelete) action?.(toDelete);
    setToDelete(null);
  }

  return (
    <>
      <div className="mb-7 flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
        <AdminTitle>Products</AdminTitle>
        <ButtonLink href="/admin/products/new" variant="primary" onClick={() => setNotice("")}>Add Product</ButtonLink>
      </div>
      <div className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-[1fr_12rem_12rem]">
        <TextField label="Search" type="search" placeholder="Product or origin" className="max-md:col-span-2" value={query} onChange={(e) => setQuery(e.target.value)} />
        <SelectField
          label="Roast level"
          options={[{ value: "all", label: "All roasts" }, ...ROAST_LEVELS]}
          value={roast}
          onChange={(e) => setRoast(e.target.value as RoastLevel | "all")}
        />
        <SelectField
          label="In the shop"
          options={[
            { value: "all", label: "Visible and hidden" },
            { value: "visible", label: "Visible only" },
            { value: "hidden", label: "Hidden only" },
          ]}
          value={visibility}
          onChange={(e) => setVisibility(e.target.value as Visibility)}
        />
      </div>
      <p role="status" className="mb-4 rounded-sm bg-navy px-4 py-3.5 font-semibold text-cream empty:hidden">{notice}</p>

      <Panel className="px-3! pt-0! pb-3!">
        <TableScroll label="Products">
          <table className="data-table min-w-[920px]">
            <thead>
              <tr>
                {["Product", "Roast", "Price", "Available", "In shop", "Actions"].map((heading) => (
                  <th key={heading} scope="col">{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {listed.map((product) => {
                const rows = stock.filter((row) => row.productSlug === product.slug);
                const lowCount = rows.filter((row) => stockLevel(row.available, settings.lowStockLimit) !== "ok").length;
                return (
                  <tr key={product.slug} className="hover:bg-cream">
                    <th scope="row"><ProductCell image={product.images[0]?.src ?? ""} name={product.name} detail={product.region} /></th>
                    <td><RoastLabel roast={product.roast} /></td>
                    <td>
                      <span className="font-bold whitespace-nowrap">{priceRange(product)}</span>
                      <span className="block text-muted">
                        {pluralize(weightOptions(product).length, "weight")}, {pluralize(product.grinds.length, "grind")}
                      </span>
                    </td>
                    <td>
                      <span className="font-bold">{pluralize(rows.reduce((sum, row) => sum + row.available, 0), "bag")}</span>
                      {lowCount > 0 && (
                        <PanelLink href="/admin/stock">
                          <span className="font-normal">{lowCount} {lowCount === 1 ? "variant is" : "variants are"} low</span>
                        </PanelLink>
                      )}
                    </td>
                    <td>
                      <Switch isOn={product.isVisible} label={`Show ${product.name} in the shop`} onToggle={() => setVisible(product, !product.isVisible)} />
                    </td>
                    <td>
                      <span className="flex gap-2">
                        <ButtonLink size="sm" href={`/admin/products/${product.slug}/edit`} aria-label={`Edit ${product.name}`} onClick={() => setNotice("")}>Edit</ButtonLink>
                        <Button size="sm" variant="ghost" aria-label={`Delete ${product.name}`} onClick={() => setToDelete(product)}>Delete</Button>
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </TableScroll>
        {listed.length === 0 && (
          <p className="px-3 py-12 text-[17px]">No products match. Try another name or show all roasts.</p>
        )}
      </Panel>
      <p aria-live="polite" className="mt-4 text-muted">
        {pluralize(products.length, "product")}, {visibleCount} visible in the shop
      </p>

      <Dialog isOpen={toDelete !== null} labelledBy="delete-title" onClose={() => closeDialog()}>
        <h2 id="delete-title" className="headline mb-3 text-[40px] leading-[0.92]">Delete {toDelete?.name}?</h2>
        <p className="mb-6">
          It leaves the shop right away, with its photos, prices and stock. Past orders keep their
          record. This can’t be undone. To take it down for a while, hide it instead.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button
            variant="danger"
            className="flex-[1_1_8rem]"
            onClick={() =>
              closeDialog((product) => {
                deleteProduct(product.slug);
                setNotice(`${product.name} was deleted.`);
              })
            }
          >
            Delete
          </Button>
          <Button
            className="flex-[1_1_8rem]"
            onClick={() => closeDialog((product) => setVisible(product, false, `${product.name} is hidden from the shop.`))}
          >
            Hide Instead
          </Button>
          <Button data-autofocus className="flex-[1_1_6rem]" onClick={() => closeDialog()}>Keep</Button>
        </div>
      </Dialog>
    </>
  );
}

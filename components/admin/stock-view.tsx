"use client";

import { useState } from "react";
import { useAdmin } from "@/components/admin/admin-provider";
import { AdminTitle, Panel, ProductCell, TableFooter, TableScroll, rangeLabel } from "@/components/admin/admin-ui";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { Pagination } from "@/components/ui/pagination";
import { chipClass } from "@/components/ui/status-chip";
import { ToggleButton } from "@/components/ui/toggle-button";
import { cx } from "@/lib/cx";
import { formatRecent, parseAmount, pluralize } from "@/lib/format";
import { stockHistory, stockLevel, stockRows, type StockLevel, type StockRow } from "@/lib/inventory";

const PAGE_SIZE = 10;
const HISTORY_SIZE = 8;
const MAX_ON_SHELF = 9999;

const tabs: { level: StockLevel | "all"; label: string }[] = [
  { level: "all", label: "All" },
  { level: "low", label: "Low stock" },
  { level: "sold-out", label: "Sold out" },
];

export function StockView() {
  const { products, orders, settings, adjustments, now, changeStock, saveSettings } = useAdmin();
  const [tab, setTab] = useState<StockLevel | "all">("all");
  const [query, setQuery] = useState("");
  const [wantedPage, setPage] = useState(0);
  /** Shelf counts that are typed in but not saved, by variant id. */
  const [edits, setEdits] = useState<Record<string, number>>({});
  const [message, setMessage] = useState("");

  const limit = settings.lowStockLimit;
  // Sorted by the saved count, so a row stays put while its number changes.
  const rows = stockRows(products, orders)
    .sort((a, b) => a.available - b.available)
    .map((row) => {
      const typed = edits[row.variantId] ?? row.onShelf;
      return { ...row, typed, availableNow: Math.max(0, typed - row.reserved) };
    });
  const changed = rows.filter((row) => row.typed !== row.onShelf);

  const words = query.trim().toLowerCase();
  const found = rows.filter((row) => `${row.productName} ${row.label}`.toLowerCase().includes(words));
  const inTab = (level: StockLevel | "all") =>
    level === "all" ? found : found.filter((row) => stockLevel(row.availableNow, limit) === level);
  const listed = inTab(tab);
  const pageCount = Math.max(1, Math.ceil(listed.length / PAGE_SIZE));
  const page = Math.min(wantedPage, pageCount - 1);

  function edit({ variantId }: StockRow, count: number) {
    setEdits((current) => ({ ...current, [variantId]: Math.max(0, Math.min(MAX_ON_SHELF, count)) }));
    setMessage("");
  }

  function save() {
    const short = changed.find((row) => row.typed < row.reserved);
    if (short) {
      setMessage(`${short.productName} ${short.label} has ${short.reserved} in open orders. Keep at least that many on the shelf.`);
      return;
    }
    changeStock(changed.map(({ variantId, typed, onShelf }) => ({ variantId, change: typed - onShelf })));
    setEdits({});
    setMessage("Stock saved.");
  }

  return (
    <>
      <AdminTitle className="mb-3.5">Stock</AdminTitle>
      <p className="mb-7 max-w-[74ch] text-base">
        Available stock goes down by itself when an order comes in. It goes back up if the payment
        expires or the order is cancelled.
      </p>
      <div role="group" aria-label="Filter by stock level" className="mb-5 flex flex-wrap gap-2">
        {tabs.map(({ level, label }) => (
          <ToggleButton
            key={level}
            isOn={level === tab}
            onClick={() => {
              setTab(level);
              setPage(0);
            }}
            className="min-h-11 px-3.5"
          >
            {label} {inTab(level).length}
          </ToggleButton>
        ))}
      </div>
      <div className="mb-5 grid gap-3 md:grid-cols-[1fr_14.5rem]">
        <TextField
          label="Search"
          type="search"
          placeholder="Product, weight or grind"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setPage(0);
          }}
        />
        <TextField
          label="Call it low at"
          inputMode="numeric"
          suffix="bags or fewer"
          value={String(limit)}
          onChange={(e) => saveSettings({ ...settings, lowStockLimit: Math.min(999, parseAmount(e.target.value)) })}
        />
      </div>

      <Panel className="px-3! pt-0! pb-4!">
        <TableScroll label="Stock per variant">
          <table className="data-table min-w-[860px] [&_tbody>tr>*]:py-2">
            <thead>
              <tr>
                {["Product", "Variant", "On the shelf", "In open orders", "Available to sell"].map((heading) => (
                  <th key={heading} scope="col">{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {listed.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE).map((row) => (
                <tr key={row.variantId}>
                  <th scope="row"><ProductCell image={row.image} name={row.productName} /></th>
                  <td>{row.label}</td>
                  <td>
                    <ShelfInput
                      label={`${row.productName} ${row.label} on the shelf`}
                      value={row.typed}
                      isChanged={row.typed !== row.onShelf}
                      onChange={(count) => edit(row, count)}
                    />
                  </td>
                  <td>{row.reserved}</td>
                  <td>
                    <span className="flex items-center gap-3">
                      <strong className="min-w-8 text-lg font-extrabold">{row.availableNow}</strong>
                      <LevelChip level={stockLevel(row.availableNow, limit)} />
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableScroll>
        {listed.length === 0 && <p className="px-3 py-12 text-[17px]">Nothing here. Try another search or choose All.</p>}
        <TableFooter label={rangeLabel(page, PAGE_SIZE, listed.length, "variants")}>
          <Pagination page={page} pageCount={pageCount} onChange={setPage} />
        </TableFooter>
      </Panel>

      <div className="mt-4 flex min-h-13 flex-wrap items-center gap-x-4 gap-y-3">
        <Button variant="primary" disabled={changed.length === 0} onClick={save}>Save Stock</Button>
        {changed.length > 0 && (
          <Button
            onClick={() => {
              setEdits({});
              setMessage("");
            }}
          >
            Undo Changes
          </Button>
        )}
        <p role="status" className="text-base font-semibold">
          {message || (changed.length > 0 && `${pluralize(changed.length, "variant")} changed`)}
        </p>
      </div>

      <Panel title="Recent stock changes" className="mt-7">
        <TableScroll label="Recent stock changes">
          <table className="data-table min-w-[860px]">
            <thead>
              <tr>
                {["When", "Variant", "Change", "Why", "Available after"].map((heading) => (
                  <th key={heading} scope="col">{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {stockHistory(products, orders, adjustments, HISTORY_SIZE).map((entry) => (
                <tr key={entry.id}>
                  <td>{formatRecent(entry.at, now)}</td>
                  <td className="font-semibold">{entry.label}</td>
                  <td className="text-[17px] font-extrabold">{entry.change > 0 ? `+${entry.change}` : `−${-entry.change}`}</td>
                  <td>{entry.reason}</td>
                  <td>{entry.availableAfter}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableScroll>
      </Panel>
    </>
  );
}

function ShelfInput({ label, value, isChanged, onChange }: { label: string; value: number; isChanged: boolean; onChange: (value: number) => void }) {
  const stepClass = "h-full w-11 text-[19px] font-bold";
  return (
    <span
      role="group"
      aria-label={label}
      className={cx("inline-flex h-11 items-center rounded-sm border-[1.5px]", isChanged ? "border-navy bg-cream" : "border-field bg-white")}
    >
      <button type="button" aria-label="Remove one bag" onClick={() => onChange(value - 1)} className={stepClass}>−</button>
      <input
        inputMode="numeric"
        aria-label={label}
        value={String(value)}
        onChange={(event) => onChange(parseAmount(event.target.value))}
        className="h-full w-13 bg-transparent text-center text-base font-bold"
      />
      <button type="button" aria-label="Add one bag" onClick={() => onChange(value + 1)} className={stepClass}>+</button>
    </span>
  );
}

function LevelChip({ level }: { level: StockLevel }) {
  if (level === "ok") return null;
  return (
    <span className={cx(chipClass, level === "low" ? "bg-orange ring-orange" : "bg-navy text-cream ring-navy")}>
      {level === "low" ? "Low" : "Sold out"}
    </span>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { use, useRef, useState, useTransition, type ReactNode } from "react";
import { useAdmin } from "@/components/admin/admin-provider";
import { AdminTitle, BackLink, Panel } from "@/components/admin/admin-ui";
import { PhotoPicker } from "@/components/admin/photo-picker";
import { WeightRows } from "@/components/admin/weight-rows";
import { ProductCard } from "@/components/shop/product-card";
import { Button } from "@/components/ui/button";
import { SelectField, TextAreaField, TextField } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { ToggleButton } from "@/components/ui/toggle-button";
import { cx } from "@/lib/cx";
import { parseAmount } from "@/lib/format";
import {
  emptyProductForm,
  slugify,
  stockFields,
  toProduct,
  toProductForm,
  validateProductForm,
  type ProductForm,
} from "@/lib/product-form";
import { GRINDS, PROCESSES, ROAST_LEVELS, type Grind, type Product } from "@/lib/types";
import { focusFirstInvalid } from "@/lib/validation";

export function NewProductView() {
  const router = useRouter();
  const { origins, products, saveProduct, setNotice } = useAdmin();
  // The page stays mounted in the background, so a new key empties the form.
  const [formNumber, setFormNumber] = useState(0);

  function save(form: ProductForm) {
    const base = slugify(form.name);
    let slug = base;
    for (let n = 2; products.some((product) => product.slug === slug); n++) slug = `${base}-${n}`;
    const product = toProduct(form, slug, origins);
    saveProduct(product);
    setNotice(`${product.name} was added.${product.isVisible ? "" : " It stays hidden from the shop until you turn it on."}`);
    setFormNumber(formNumber + 1);
    router.push("/admin/products");
  }

  return <ProductEditor key={formNumber} title="Add product" initialForm={emptyProductForm} onSave={save} />;
}

export function EditProductView({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const router = useRouter();
  const { origins, products, saveProduct, deleteProduct, setNotice } = useAdmin();
  const [isLeaving, startLeaving] = useTransition();
  const product = products.find((p) => p.slug === slug);

  if (isLeaving) return null;
  if (!product) {
    return (
      <>
        <BackLink href="/admin/products">All products</BackLink>
        <AdminTitle className="mb-4">Product not found</AdminTitle>
        <p className="text-[17px]">It may have been deleted. Products you add here also disappear when the page is reloaded.</p>
      </>
    );
  }

  function remove({ name }: Product) {
    startLeaving(() => router.push("/admin/products"));
    deleteProduct(slug);
    setNotice(`${name} was deleted.`);
  }

  return (
    <ProductEditor
      title={`Edit ${product.name}`}
      product={product}
      initialForm={toProductForm(product)}
      onSave={(form) => saveProduct(toProduct(form, slug, origins, product))}
      onDelete={() => remove(product)}
    />
  );
}

function ProductEditor({
  title,
  product,
  initialForm,
  onSave,
  onDelete,
}: {
  title: string;
  product?: Product;
  initialForm: ProductForm;
  onSave: (form: ProductForm) => void;
  onDelete?: () => void;
}) {
  const { origins } = useAdmin();
  const container = useRef<HTMLDivElement>(null);
  const [form, setForm] = useState(initialForm);
  const [wasSubmitted, setWasSubmitted] = useState(false);
  const [message, setMessage] = useState("");

  // Start over from the saved product when it changes, for example on the stock page.
  const [source, setSource] = useState(product);
  if (product !== source) {
    setSource(product);
    setForm(initialForm);
  }

  const errors = validateProductForm(form);
  const shownErrors: Partial<typeof errors> = wasSubmitted ? errors : {};

  function update(change: Partial<ProductForm>) {
    setForm((current) => ({ ...current, ...change }));
    setMessage("");
  }

  const field = (key: "name" | "altitude" | "tastingNotes" | "description") => ({
    value: form[key],
    onChange: (event: { target: { value: string } }) => update({ [key]: event.target.value }),
  });

  const toggleGrind = (grind: Grind) =>
    update({ grinds: form.grinds.includes(grind) ? form.grinds.filter((g) => g !== grind) : [...form.grinds, grind] });

  function save() {
    if (Object.values(errors).some(Boolean)) {
      setWasSubmitted(true);
      setMessage("Not saved yet. Check the fields marked in red.");
      focusFirstInvalid(container.current);
      return;
    }
    setWasSubmitted(false);
    setMessage(form.isVisible ? "Saved. The product is visible in the shop." : "Saved. It stays hidden from the shop.");
    onSave(form);
  }

  return (
    <div ref={container} className="text-base">
      <BackLink href="/admin/products">All products</BackLink>
      <AdminTitle className="mb-7">{title}</AdminTitle>
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_18rem] xl:grid-cols-[1fr_21rem]">
        <div className="flex min-w-0 flex-col gap-6">
          <Panel title="Photos">
            <Hint>The first photo is the one on the product card. Choose another to put it first.</Hint>
            <PhotoPicker images={form.images} productName={form.name} onChange={(images) => update({ images })} />
          </Panel>

          <Panel title="Details">
            <div className="mt-3 grid gap-x-4 gap-y-4.5 md:grid-cols-2">
              <TextField label="Product name" placeholder="Gayo Natural" className="md:col-span-2" error={shownErrors.name} {...field("name")} />
              <SelectField
                label="Origin"
                options={origins.map(({ name, region }) => ({ value: name, label: region }))}
                value={form.origin}
                onChange={(e) => update({ origin: e.target.value as ProductForm["origin"] })}
              />
              <SelectField label="Roast level" options={ROAST_LEVELS} value={form.roast} onChange={(e) => update({ roast: e.target.value as ProductForm["roast"] })} />
              <SelectField label="Processing method" options={PROCESSES} value={form.process} onChange={(e) => update({ process: e.target.value as ProductForm["process"] })} />
              <TextField label="Altitude" placeholder="1.200–1.750 masl" {...field("altitude")} />
              <TextField label="Tasting notes" placeholder="Three notes, separated by commas" className="md:col-span-2" {...field("tastingNotes")} />
              <TextAreaField label="Description" rows={5} placeholder="How it is processed, what to expect in the cup" className="md:col-span-2" {...field("description")} />
            </div>
          </Panel>

          <Panel title="Weights and prices">
            <Hint>Parcel weight includes the bag. Couriers use it to work out shipping.</Hint>
            <WeightRows weights={form.weights} showErrors={!!shownErrors.weights} onChange={(weights) => update({ weights })} />
            <ErrorText>{shownErrors.weights}</ErrorText>
          </Panel>

          <Panel title="Grinds">
            <Hint>Customers choose from the ones you turn on. The price stays the same.</Hint>
            <div role="group" aria-label="Grinds" className="flex flex-wrap gap-2">
              {GRINDS.map((grind) => (
                <ToggleButton key={grind} isOn={form.grinds.includes(grind)} onClick={() => toggleGrind(grind)}>{grind}</ToggleButton>
              ))}
            </div>
            <ErrorText>{shownErrors.grinds}</ErrorText>
          </Panel>

          <Panel
            title="Shelf stock per variant"
            action={
              <div role="group" aria-label="Count stock by" className="flex overflow-hidden rounded-sm border-[1.5px] border-navy">
                {[
                  { label: "By weight", value: false },
                  { label: "By weight and grind", value: true },
                ].map(({ label, value }) => (
                  <button
                    key={label}
                    type="button"
                    aria-pressed={form.countsPerGrind === value}
                    onClick={() => update({ countsPerGrind: value })}
                    className={cx("min-h-11 px-4 text-[15px] font-bold -outline-offset-4!", form.countsPerGrind === value ? "bg-navy text-cream focus-visible:outline-cream" : "hover:bg-cream")}
                  >
                    {label}
                  </button>
                ))}
              </div>
            }
          >
            <Hint className="mt-2">
              {form.countsPerGrind
                ? "You keep ground coffee ready, so each grind has its own stock."
                : "You grind when you pack, so all grinds of one weight share the same stock."}
            </Hint>
            <div className="grid grid-cols-2 items-end gap-x-4 gap-y-3 md:grid-cols-3">
              {stockFields(form).map(({ key, label }) => (
                <TextField
                  key={key}
                  label={label}
                  inputMode="numeric"
                  suffix="bags"
                  value={String(form.stock[key] ?? 0)}
                  onChange={(e) => update({ stock: { ...form.stock, [key]: Math.min(9999, parseAmount(e.target.value)) } })}
                />
              ))}
            </div>
          </Panel>
        </div>

        <div className="flex min-w-0 flex-col gap-6">
          <Panel>
            <div className="mb-1 flex items-center justify-between gap-4">
              <h2 className="text-lg font-extrabold">Visible in the shop</h2>
              <Switch isOn={form.isVisible} label="Visible in the shop" onToggle={() => update({ isVisible: !form.isVisible })} />
            </div>
            <p className="mb-4.5 text-[15px] text-muted">
              {form.isVisible ? "Customers can find and buy it." : "Only you can see it until you turn this on."}
            </p>
            <Button variant="primary" className="w-full" onClick={save}>Save Product</Button>
            <p role="status" className="mt-3.5 font-semibold empty:hidden">{message}</p>
          </Panel>
          <section className="rounded-sm bg-cream p-5 inset-ring inset-ring-[#e8debd] md:p-6">
            <h2 className="mb-4 text-lg font-extrabold">How it looks in the shop</h2>
            <div className="max-w-80">
              <ProductCard isPreview product={{ ...toProduct(form, "preview", origins), name: form.name || "Product name" }} />
            </div>
          </section>
          {onDelete && <DeletePanel onDelete={onDelete} />}
        </div>
      </div>
    </div>
  );
}

function Hint({ className, children }: { className?: string; children: ReactNode }) {
  return <p className={cx("mb-4 text-muted", className)}>{children}</p>;
}

function ErrorText({ children }: { children?: string | false }) {
  return children ? <p role="alert" className="mt-3 font-semibold text-danger">{children}</p> : null;
}

function DeletePanel({ onDelete }: { onDelete: () => void }) {
  const [isAsking, setIsAsking] = useState(false);
  return (
    <Panel>
      <h2 className="mb-1.5 text-lg font-extrabold">Delete this product</h2>
      <p className="mb-3.5 text-[15px] text-muted">
        Removes its photos, prices and stock for good. Past orders keep their record.
      </p>
      {isAsking ? (
        <div className="flex gap-2">
          <Button variant="danger" className="flex-1" onClick={onDelete}>Yes, Delete</Button>
          <Button autoFocus className="flex-1" onClick={() => setIsAsking(false)}>Keep</Button>
        </div>
      ) : (
        <Button variant="dangerOutline" className="w-full" onClick={() => setIsAsking(true)}>Delete Product</Button>
      )}
    </Panel>
  );
}

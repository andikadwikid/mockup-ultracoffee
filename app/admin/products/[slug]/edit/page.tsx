import type { Metadata } from "next";
import { Suspense } from "react";
import { EditProductView } from "@/components/admin/product-editor";

export const metadata: Metadata = { title: "Edit product" };

export default function EditProductPage({ params }: PageProps<"/admin/products/[slug]/edit">) {
  return (
    <Suspense>
      <EditProductView params={params} />
    </Suspense>
  );
}

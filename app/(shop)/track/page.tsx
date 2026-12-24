import type { Metadata } from "next";
import { Suspense } from "react";
import { PageTitle } from "@/components/shop/page-title";
import { TrackView } from "@/components/shop/track-view";
import { LoadingPreview } from "@/components/ui/loading-preview";

export const metadata: Metadata = { title: "Track your order" };

export default function TrackPage({ searchParams }: PageProps<"/track">) {
  return (
    <div className="shell pt-8 pb-18 md:pt-14 md:pb-30">
      <PageTitle className="mb-8">Track your order</PageTitle>
      <Suspense fallback={<LoadingPreview><TrackView initialNumber="" /></LoadingPreview>}>
        <TrackFromUrl searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

/** The payment page links here with the number filled in: /track?order=UC-... */
async function TrackFromUrl({ searchParams }: Pick<PageProps<"/track">, "searchParams">) {
  const { order } = await searchParams;
  const initialNumber = typeof order === "string" ? order : "";
  return <TrackView key={initialNumber} initialNumber={initialNumber} />;
}

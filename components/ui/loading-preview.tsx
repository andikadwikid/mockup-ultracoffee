/**
 * A page that is still loading: it looks finished but can't be used yet, so
 * nothing typed into it is lost when the real one takes its place.
 */
export function LoadingPreview({ children }: { children: React.ReactNode }) {
  return <div inert>{children}</div>;
}

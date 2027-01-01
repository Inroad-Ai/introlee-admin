import { SourcesView } from "./_SourcesView";

export default function SourcesPage(props: {
  searchParams: Promise<{ done?: string; error?: string }>;
}) {
  return <SourcesView {...props} />;
}

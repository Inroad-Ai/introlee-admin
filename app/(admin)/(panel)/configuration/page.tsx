import { SourcesView } from "@/app/(admin)/(panel)/sources/_SourcesView";

export default function Page(props: { searchParams: Promise<{ done?: string; error?: string }> }) {
  return <SourcesView {...props} view="configuration" />;
}

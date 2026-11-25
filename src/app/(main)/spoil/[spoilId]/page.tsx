import { permanentRedirect } from "next/navigation";

import SpoilDetails from "@spt/screens/main/home/spoilDetails/spoilDetails";
import { getPublicSpoil } from "@spt/utils/getPublicSpoil";
import { getSpoilDetailsHref } from "@spt/utils/spoilRoutes";

interface SpoilPageProps {
  params: Promise<{
    spoilId: string;
  }>;
}

/**
 * Bare `/spoil/:id` URL: the mobile app shares links in this shape. It
 * permanently redirects to the canonical `/spoil/:id/:slug`, which carries the
 * OG tags link previews need. When the app is installed, the OS opens it from
 * the AASA / app links before this page is ever requested.
 */
export default async function SpoilPage({ params }: SpoilPageProps) {
  const { spoilId } = await params;
  const spoil = await getPublicSpoil(spoilId);

  if (spoil) permanentRedirect(getSpoilDetailsHref({ ...spoil, id: spoilId }));

  // API unreachable or spoil not public: still show the page rather than a dead link.
  return <SpoilDetails spoilId={spoilId} />;
}

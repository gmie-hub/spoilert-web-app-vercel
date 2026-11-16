import Image from "next/image";

import ArrowLeft from "@spt/assets/icons/arrow-left.svg";

interface BackLinkProps {
  onClick: () => void;
}

// Pinned just under the site header so it stays reachable while scrolling a
// long page. The solid background keeps content from showing through it; the
// header's height is a CSS variable because it changes with breakpoint.
const BackLink = ({ onClick }: BackLinkProps) => (
  <div className="sticky top-[var(--site-header-height)] z-40 flex bg-white">
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-2 py-2 text-base font-medium text-blue"
    >
      <Image src={ArrowLeft} alt="" width={24} height={24} aria-hidden="true" />
      Back
    </button>
  </div>
);

export default BackLink;

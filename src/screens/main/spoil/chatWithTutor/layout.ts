// Shared by ChatWithTutor, TutorProfile and the skeleton so the loading state
// lines up exactly with the page it turns into.
//
// Below `lg` the page is exactly the window under the site header (dvh follows
// mobile browser bars) and never scrolls: the top bar and chat header stay at
// the top, only the thread scrolls, and the composer is pinned to the bottom
// of the screen like a messaging app. SiteChrome drops the footer there. From
// `lg` it is an ordinary page: tutor profile beside the chat, footer below.

export const PAGE_CLASS =
  "flex h-[calc(100dvh-var(--site-header-height,96px))] flex-col overflow-hidden bg-white lg:block lg:h-auto lg:min-h-screen lg:overflow-visible lg:bg-[#FAFAFA] lg:px-10 lg:py-8 xl:px-20";

export const INNER_CLASS = "mx-auto flex min-h-0 w-full max-w-[1280px] flex-1 flex-col lg:block";

export const TOP_BAR_CLASS =
  "flex shrink-0 items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:mb-8 lg:gap-4 lg:p-0";

// The chat comes first in the markup; from `lg` the row is reversed to put the
// tutor's profile on the left. `relative` anchors the profile overlay on phones.
export const COLUMNS_CLASS =
  "relative flex min-h-0 flex-1 flex-col lg:flex-none lg:flex-row-reverse lg:items-start lg:gap-6";

// Edge to edge on phones; a bordered card of fixed height on laptops.
export const CHAT_PANEL_CLASS =
  "flex min-h-0 w-full min-w-0 flex-1 flex-col overflow-hidden border-t border-[#E9EEF2] bg-white lg:h-[calc(100dvh-var(--site-header-height,96px)-13rem)] lg:min-h-[440px] lg:rounded-2xl lg:border";

// Narrower beside the chat on laptops so the chat keeps room for its composer.
// On phones the profile fills the overlay, centred on wider tablets.
export const PROFILE_WIDTH_CLASS =
  "w-full min-w-0 max-lg:mx-auto max-lg:max-w-[560px] lg:w-[340px] lg:flex-shrink-0 xl:w-[420px]";

// Phones: the profile is an overlay over the chat (opened from the ⋮ menu) so
// the thread keeps its place. Laptops: `contents` makes this wrapper vanish and
// the profile sits in the row.
export const PROFILE_OVERLAY_OPEN_CLASS =
  "absolute inset-0 z-20 overflow-y-auto overscroll-contain bg-white px-4 py-5 sm:px-6 lg:contents";
export const PROFILE_OVERLAY_CLOSED_CLASS = "hidden lg:contents";

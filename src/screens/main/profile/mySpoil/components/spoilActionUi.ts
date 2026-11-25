import { FiCheck, FiRotateCcw, FiSend, FiTrash2 } from "react-icons/fi";

import type { MySpoilAction } from "../../types";
import type { IconType } from "react-icons";

/** Button / menu label and icon for each status change, shared by the cards and the detail page. */
export const SPOIL_ACTION_UI: Record<
  MySpoilAction,
  { label: string; Icon: IconType; isDestructive: boolean }
> = {
  publish: { label: "Publish Spoylz", Icon: FiSend, isDestructive: false },
  republish: { label: "Republish Spoylz", Icon: FiCheck, isDestructive: false },
  withdraw: { label: "Withdraw from Review", Icon: FiRotateCcw, isDestructive: false },
  unpublish: { label: "Unpublish Spoylz", Icon: FiTrash2, isDestructive: true },
};

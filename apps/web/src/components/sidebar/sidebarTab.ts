import { Schema } from "effect";
import { useSyncExternalStore } from "react";

import { useLocalStorage } from "~/hooks/useLocalStorage";

/** Which slice of the thread list the activity bar shows. "all" is the stock sidebar. */
export const SIDEBAR_TABS = ["all", "working", "pinned", "snoozed", "settled"] as const;
export type SidebarTab = (typeof SIDEBAR_TABS)[number];

const SIDEBAR_TAB_KEY = "t3code:sidebar:activity-tab";
const SidebarTabSchema = Schema.Literals(SIDEBAR_TABS);

export function useSidebarTab(): [SidebarTab, (tab: SidebarTab) => void] {
  return useLocalStorage<SidebarTab, SidebarTab>(SIDEBAR_TAB_KEY, "all", SidebarTabSchema);
}

/** Per-tab thread counts, published by the thread list so the activity bar can badge them. */
export type SidebarTabCounts = Readonly<Record<SidebarTab, number>>;

const EMPTY_COUNTS: SidebarTabCounts = { all: 0, working: 0, pinned: 0, snoozed: 0, settled: 0 };
let currentCounts: SidebarTabCounts = EMPTY_COUNTS;
const countListeners = new Set<() => void>();

export function publishSidebarTabCounts(next: SidebarTabCounts): void {
  if (SIDEBAR_TABS.every((tab) => currentCounts[tab] === next[tab])) return;
  currentCounts = next;
  for (const listener of countListeners) listener();
}

function subscribeCounts(listener: () => void): () => void {
  countListeners.add(listener);
  return () => countListeners.delete(listener);
}

export function useSidebarTabCounts(): SidebarTabCounts {
  return useSyncExternalStore(
    subscribeCounts,
    () => currentCounts,
    () => EMPTY_COUNTS,
  );
}

/** Asks the thread list to focus its search field (the activity bar's Search button). */
export const FOCUS_THREAD_SEARCH_EVENT = "t3code:sidebar:focus-thread-search";

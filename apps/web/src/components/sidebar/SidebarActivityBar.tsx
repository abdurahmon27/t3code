import {
  ActivityIcon,
  AlarmClockIcon,
  CircleCheckBigIcon,
  MessagesSquareIcon,
  PinIcon,
  SearchIcon,
  SettingsIcon,
  type LucideIcon,
} from "lucide-react";
import { useGT } from "gt-react";
import { useLocation, useNavigate } from "@tanstack/react-router";

import { cn } from "../../lib/utils";
import { useSidebar } from "../ui/sidebar";
import { Tooltip, TooltipPopup, TooltipTrigger } from "../ui/tooltip";
import {
  FOCUS_THREAD_SEARCH_EVENT,
  useSidebarTab,
  useSidebarTabCounts,
  type SidebarTab,
} from "./sidebarTab";

/** VS Code-style icon strip on the window's right edge that picks which threads the sidebar lists. */
export function SidebarActivityBar({ isElectron }: { isElectron: boolean }) {
  const gt = useGT();
  const navigate = useNavigate();
  const settingsOpen = useLocation({
    select: (location) => /^\/settings(\/|$)/.test(location.pathname),
  });
  const { open, setOpen } = useSidebar();
  const [tab, setTab] = useSidebarTab();
  const counts = useSidebarTabCounts();

  const tabs: ReadonlyArray<{ id: SidebarTab; label: string; icon: LucideIcon }> = [
    { id: "all", label: gt("All threads"), icon: MessagesSquareIcon },
    { id: "working", label: gt("Working"), icon: ActivityIcon },
    { id: "pinned", label: gt("Pinned"), icon: PinIcon },
    { id: "snoozed", label: gt("Snoozed"), icon: AlarmClockIcon },
    { id: "settled", label: gt("Done"), icon: CircleCheckBigIcon },
  ];

  // Clicking the open tab hides the sidebar, like VS Code; any other tab opens it on that tab.
  const selectTab = (next: SidebarTab) => {
    if (open && next === tab) {
      setOpen(false);
      return;
    }
    setTab(next);
    if (!open) setOpen(true);
  };

  const focusSearch = () => {
    setTab("all");
    if (!open) setOpen(true);
    // The list mounts its search field only once the sidebar is open.
    requestAnimationFrame(() => window.dispatchEvent(new Event(FOCUS_THREAD_SEARCH_EVENT)));
  };

  return (
    <nav
      aria-label={gt("Thread views")}
      className="relative z-20 hidden h-svh w-(--activity-bar-width) shrink-0 flex-col items-center border-l border-sidebar-border bg-sidebar text-sidebar-foreground md:flex"
      data-activity-bar=""
    >
      <div
        aria-hidden="true"
        className={cn(
          "h-[var(--workspace-topbar-height)] w-full shrink-0",
          isElectron && "drag-region",
        )}
      />
      <div className="flex w-full flex-col items-center gap-1">
        {tabs.map(({ id, label, icon }) => (
          <ActivityBarButton
            key={id}
            label={id === "all" ? gt("{label} (click again to hide)", { label }) : label}
            icon={icon}
            active={open && tab === id}
            count={id === "all" ? 0 : counts[id]}
            highlightCount={id === "working"}
            onClick={() => selectTab(id)}
          />
        ))}
      </div>
      <div className="mt-auto flex w-full flex-col items-center gap-1 pb-3">
        <ActivityBarButton label={gt("Search threads")} icon={SearchIcon} onClick={focusSearch} />
        <ActivityBarButton
          label={gt("Settings")}
          icon={SettingsIcon}
          active={settingsOpen}
          onClick={() => void navigate({ to: "/settings" })}
        />
      </div>
    </nav>
  );
}

function ActivityBarButton(props: {
  label: string;
  icon: LucideIcon;
  onClick: () => void;
  active?: boolean;
  count?: number;
  highlightCount?: boolean;
}) {
  const Icon = props.icon;
  const count = props.count ?? 0;
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <button
            aria-label={props.label}
            aria-pressed={props.active ?? false}
            className={cn(
              "relative flex size-10 items-center justify-center rounded-md outline-hidden transition-colors [-webkit-app-region:no-drag] focus-visible:ring-2 focus-visible:ring-ring",
              props.active
                ? "text-sidebar-foreground"
                : "text-muted-foreground hover:text-sidebar-foreground",
            )}
            onClick={props.onClick}
            type="button"
          />
        }
      >
        {props.active ? (
          <span
            aria-hidden="true"
            className="absolute inset-y-2 -right-1 w-0.5 rounded-full bg-primary"
          />
        ) : null}
        <Icon className="size-5" strokeWidth={1.75} />
        {count > 0 ? (
          <span
            aria-hidden="true"
            className={cn(
              "absolute right-0.5 bottom-0.5 min-w-4 rounded-full px-1 text-center text-[10px] leading-4 font-semibold tabular-nums",
              props.highlightCount
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground",
            )}
          >
            {count > 99 ? "99+" : count}
          </span>
        ) : null}
      </TooltipTrigger>
      <TooltipPopup side="left">
        {props.label}
        {count > 0 ? ` · ${count}` : ""}
      </TooltipPopup>
    </Tooltip>
  );
}

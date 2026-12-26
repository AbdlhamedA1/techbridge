import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Badge, Button, Icon, Input } from "@techbridge/ui";

export interface TopbarProps {
  userName: string;
  role: string;
  searchPlaceholder?: string;
  searchTarget?: string;
  /** Narrow screens: opens the navigation drawer. Hidden above the breakpoint. */
  onMenu?: () => void;
  menuOpen?: boolean;
  menuLabel?: string;
}

/** Sticky bar inside the content area: search, notifications, the signed-in user. */
export function Topbar({
  userName,
  role,
  searchPlaceholder = "Search programs",
  searchTarget = "/student/programs",
  onMenu,
  menuOpen = false,
  menuLabel = "Open menu",
}: TopbarProps) {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = query.trim();
    navigate(trimmed ? `${searchTarget}?q=${encodeURIComponent(trimmed)}` : searchTarget);
  }

  const initials = userName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="dash-topbar">
      {onMenu ? (
        <button
          type="button"
          className="dash-icon-button dash-topbar__menu"
          aria-label={menuLabel}
          aria-expanded={menuOpen}
          aria-controls="tb-sidebar"
          onClick={onMenu}
        >
          <Icon name="menu" size={18} />
        </button>
      ) : null}

      <form className="dash-topbar__search" onSubmit={submit} role="search">
        <Input
          id="global-search"
          type="search"
          placeholder={searchPlaceholder}
          aria-label={searchPlaceholder}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <Button
          type="submit"
          variant="secondary"
          size="sm"
          iconLeft={<Icon name="search" size={14} />}
        >
          Search
        </Button>
      </form>

      <div className="dash-topbar__right">
        <Badge tone="warning" dot>
          Demo data
        </Badge>
        <button type="button" className="dash-icon-button" aria-label="Notifications (2 unread)">
          <Icon name="bell" size={18} />
          <span className="dash-icon-button__dot" aria-hidden="true" />
        </button>
        <div className="dash-user">
          <span className="dash-user__avatar" aria-hidden="true">
            {initials}
          </span>
          <span className="dash-user__text">
            <strong>{userName}</strong>
            <span>{role}</span>
          </span>
        </div>
      </div>
    </div>
  );
}

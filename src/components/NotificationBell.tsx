import { useEffect, useRef, useState } from "react";

export type AppNotification = {
  id: number;
  user_id: string;
  booking_id: number | null;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
};

const fmtRelative = (iso: string) => {
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 60) return "Just now";
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return new Date(iso).toLocaleDateString("en-PH", { month: "short", day: "numeric" });
};

export default function NotificationBell({
  notifications,
  onMarkRead,
  onMarkAllRead,
  onOpenBooking,
}: {
  notifications: AppNotification[];
  onMarkRead: (id: number) => Promise<void>;
  onMarkAllRead: () => Promise<void>;
  onOpenBooking: () => void;
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const unreadCount = notifications.filter((n) => !n.is_read).length;

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  return (
    <div className="notif-wrap" ref={wrapRef}>
      <button
        type="button"
        className="notif-bell-btn"
        aria-label={`Notifications${unreadCount ? ` (${unreadCount} unread)` : ""}`}
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
      >
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>
        {unreadCount > 0 && <span className="notif-badge">{unreadCount > 9 ? "9+" : unreadCount}</span>}
      </button>

      {open && (
        <div className="notif-dropdown" role="region" aria-label="Notifications">
          <div className="notif-dropdown-head">
            <strong>Notifications</strong>
            {unreadCount > 0 && (
              <button type="button" className="notif-link-btn" onClick={onMarkAllRead}>
                Mark all read
              </button>
            )}
          </div>

          <div className="notif-list">
            {notifications.length === 0 ? (
              <p className="notif-empty">No notifications yet. We'll alert you here when CycleHub confirms a booking.</p>
            ) : (
              notifications.map((n) => (
                <div key={n.id} className={n.is_read ? "notif-item" : "notif-item unread"}>
                  <button
                    type="button"
                    className="notif-item-body"
                    onClick={() => {
                      if (!n.is_read) onMarkRead(n.id);
                      setOpen(false);
                      onOpenBooking();
                    }}
                  >
                    <div className="notif-item-top">
                      <strong>{n.title}</strong>
                      <small>{fmtRelative(n.created_at)}</small>
                    </div>
                    <p>{n.message}</p>
                  </button>
                  {!n.is_read && (
                    <button
                      type="button"
                      className="notif-mark-btn"
                      onClick={() => onMarkRead(n.id)}
                    >
                      Mark as read
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

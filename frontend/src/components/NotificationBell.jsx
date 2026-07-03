import { useState, useRef, useEffect } from "react";
import { useNotifications } from "../context/NotificationContext";

export function NotificationBell() {
  const { notifications, unreadCount, markAllRead, connected } = useNotifications();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => {
          setOpen((o) => !o);
          if (!open) markAllRead();
        }}
        className="relative w-10 h-10 rounded-full flex items-center justify-center hover:bg-clinic-teal/10 transition-colors"
        aria-label="Notifications"
      >
        <span className="text-xl">🔔</span>
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 w-4 h-4 bg-clinic-amber rounded-full text-[10px] text-white flex items-center justify-center">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
        <span
          className={`absolute bottom-1 right-1 w-2 h-2 rounded-full border border-white ${
            connected ? "bg-green-500" : "bg-gray-300"
          }`}
          title={connected ? "Live" : "Reconnecting..."}
        />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 max-h-96 overflow-y-auto bg-white dark:bg-clinic-tealDark rounded-xl shadow-card border border-black/5 z-50">
          <div className="px-4 py-3 border-b border-black/5 flex items-center justify-between">
            <p className="font-medium text-sm text-clinic-ink dark:text-clinic-mist">Notifications</p>
            <span className={`text-xs ${connected ? "text-green-600" : "text-clinic-slate"}`}>
              {connected ? "Live" : "Offline"}
            </span>
          </div>
          {notifications.length === 0 ? (
            <p className="px-4 py-6 text-sm text-clinic-slate text-center">
              Nothing yet — new bookings show up here in real time.
            </p>
          ) : (
            <ul>
              {notifications.map((n) => (
                <li
                  key={n.id}
                  className="px-4 py-3 border-b border-black/5 last:border-0 text-sm text-clinic-ink dark:text-clinic-mist/90"
                >
                  <p>{n.message}</p>
                  <p className="text-xs text-clinic-slate mt-1">
                    {new Date(n.created_at).toLocaleString()}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

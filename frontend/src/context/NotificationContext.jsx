import { createContext, useContext, useState, useEffect, useRef, useCallback, useMemo } from "react";
import { getNotificationsWsUrl } from "../services/api";
import api from "../services/api";
import { useAuth } from "./AuthContext";

const NotificationContext = createContext(null);

const RECONNECT_DELAY_MS = 3000;

export function NotificationProvider({ children }) {
  const { isAuthenticated, user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [toasts, setToasts] = useState([]);
  const [connected, setConnected] = useState(false);
  const socketRef = useRef(null);
  const reconnectTimer = useRef(null);

  const pushToast = useCallback((note) => {
    setToasts((prev) => [...prev, note]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== note.id));
    }, 5000);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const markAllRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  // Load this user's own notification history (backend already scopes it
  // to notifications addressed to them, plus general notices for staff/admin).
  useEffect(() => {
    if (!isAuthenticated) {
      setNotifications([]);
      return;
    }
    api
      .get("/api/notifications")
      .then(({ data }) => setNotifications(data))
      .catch(() => {
        /* non-fatal: the live socket will still populate new notifications */
      });
  }, [isAuthenticated, user?.id]);

  useEffect(() => {
    if (!isAuthenticated) {
      socketRef.current?.close();
      return;
    }

    function connect() {
      const socket = new WebSocket(getNotificationsWsUrl());
      socketRef.current = socket;

      socket.onopen = () => setConnected(true);
      socket.onclose = () => {
        setConnected(false);
        reconnectTimer.current = setTimeout(connect, RECONNECT_DELAY_MS);
      };
      socket.onerror = () => socket.close();
      socket.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          if (payload.event === "notification") {
            setNotifications((prev) => [payload.data, ...prev].slice(0, 50));
            pushToast(payload.data);
          }
        } catch {
          // ignore malformed messages
        }
      };
    }

    connect();
    return () => {
      clearTimeout(reconnectTimer.current);
      socketRef.current?.close();
    };
    // Reconnect (with a fresh token) whenever the logged-in user changes.
  }, [isAuthenticated, user?.id, pushToast]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const value = useMemo(
    () => ({ notifications, setNotifications, toasts, dismissToast, connected, unreadCount, markAllRead }),
    [notifications, toasts, dismissToast, connected, unreadCount, markAllRead]
  );

  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
}

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error("useNotifications must be used within NotificationProvider");
  return ctx;
}

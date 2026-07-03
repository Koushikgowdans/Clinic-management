import { useNotifications } from "../context/NotificationContext";

const typeStyles = {
  success: "border-l-4 border-green-500",
  warning: "border-l-4 border-clinic-amber",
  info: "border-l-4 border-clinic-teal",
};

export function ToastStack() {
  const { toasts, dismissToast } = useNotifications();

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 w-[calc(100%-2rem)] max-w-sm">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`bg-white dark:bg-clinic-tealDark shadow-card rounded-lg px-4 py-3 text-sm text-clinic-ink dark:text-clinic-mist ${
            typeStyles[t.type] || typeStyles.info
          }`}
          role="status"
        >
          <div className="flex justify-between items-start gap-3">
            <p>{t.message}</p>
            <button
              onClick={() => dismissToast(t.id)}
              className="text-clinic-slate hover:text-clinic-ink dark:hover:text-white"
              aria-label="Dismiss"
            >
              ✕
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

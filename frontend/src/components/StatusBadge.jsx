import { memo } from "react";

const styles = {
  Scheduled: "bg-clinic-teal/10 text-clinic-teal",
  Completed: "bg-clinic-slate/10 text-clinic-slate",
  Cancelled: "bg-red-50 text-red-600",
};

function StatusBadgeBase({ status }) {
  return (
    <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-medium ${styles[status] || styles.Scheduled}`}>
      {status}
    </span>
  );
}

export const StatusBadge = memo(StatusBadgeBase);

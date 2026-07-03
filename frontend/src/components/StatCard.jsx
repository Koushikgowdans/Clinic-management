import { memo } from "react";

function StatCardBase({ label, value, icon, accent = "teal" }) {
  const accents = {
    teal: "bg-clinic-teal/10 text-clinic-teal",
    amber: "bg-clinic-amber/15 text-clinic-amber",
    slate: "bg-clinic-slate/10 text-clinic-slate",
  };

  return (
    <div className="bg-white dark:bg-clinic-tealDark/40 rounded-2xl shadow-card p-5 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${accents[accent]}`}>
        {icon}
      </div>
      <div>
        <p className="text-sm text-clinic-slate dark:text-clinic-mist/70">{label}</p>
        <p className="text-2xl font-display font-semibold text-clinic-ink dark:text-clinic-mist">{value}</p>
      </div>
    </div>
  );
}

// Memoized: stat cards only need to re-render when their own props change.
export const StatCard = memo(StatCardBase);

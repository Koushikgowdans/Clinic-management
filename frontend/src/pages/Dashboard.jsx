import { useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { useFetch } from "../hooks/useFetch";
import { useAuth } from "../context/AuthContext";
import { StatCard } from "../components/StatCard";

const STATUS_COLORS = {
  Scheduled: "#0F6E6A",
  Completed: "#5B6B69",
  Cancelled: "#E8A33D",
};

export default function Dashboard() {
  const { user } = useAuth();
  const isDoctor = user?.role === "doctor";
  const { data: stats, loading, error, refetch } = useFetch("/api/stats");

  const pieData = useMemo(
    () => stats?.appointments_by_status?.map((s) => ({ name: s.status, value: s.count })) || [],
    [stats]
  );

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-100 text-red-700 rounded-xl p-6">
        <p className="font-medium mb-1">Couldn't load dashboard stats</p>
        <p className="text-sm mb-3">{error}</p>
        <button
          onClick={refetch}
          className="text-sm font-medium px-3 py-1.5 rounded-lg bg-white border border-red-200 hover:bg-red-100"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl text-clinic-ink dark:text-clinic-mist">
          {isDoctor ? "My Overview" : "Overview"}
        </h1>
        <p className="text-clinic-slate dark:text-clinic-mist/70 text-sm">
          {isDoctor ? "A snapshot of your schedule and patients." : "A snapshot of today's clinic activity."}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          label={isDoctor ? "Patients Seen" : "Total Patients"}
          value={stats.total_patients}
          icon="🧑‍⚕️"
          accent="teal"
        />
        {!isDoctor && (
          <StatCard label="Total Doctors" value={stats.total_doctors} icon="👩‍⚕️" accent="slate" />
        )}
        <StatCard label="Today's Appointments" value={stats.todays_appointments} icon="📅" accent="amber" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-white dark:bg-clinic-tealDark/40 rounded-2xl shadow-card p-5">
          <h2 className="font-medium text-clinic-ink dark:text-clinic-mist mb-4">Appointments by date</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={stats.appointments_by_date}>
              <XAxis dataKey="date" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="count" fill="#0F6E6A" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white dark:bg-clinic-tealDark/40 rounded-2xl shadow-card p-5">
          <h2 className="font-medium text-clinic-ink dark:text-clinic-mist mb-4">Status breakdown</h2>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={3}>
                {pieData.map((entry) => (
                  <Cell key={entry.name} fill={STATUS_COLORS[entry.name] || "#5B6B69"} />
                ))}
              </Pie>
              <Legend />
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-7 w-40 bg-black/5 rounded" />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-20 bg-white rounded-2xl shadow-card" />
        ))}
      </div>
      <div className="h-72 bg-white rounded-2xl shadow-card" />
    </div>
  );
}

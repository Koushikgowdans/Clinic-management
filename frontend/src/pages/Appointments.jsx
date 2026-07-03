import { useState, useCallback } from "react";
import { useFetch } from "../hooks/useFetch";
import { useAuth } from "../context/AuthContext";
import { AppointmentFormModal } from "../components/AppointmentFormModal";
import { StatusBadge } from "../components/StatusBadge";
import api from "../services/api";

export default function Appointments() {
  const { user } = useAuth();
  const isPatient = user?.role === "patient";
  const isDoctor = user?.role === "doctor";
  const isStaff = user?.role === "admin" || user?.role === "staff";

  const { data: appointments, loading, error, refetch, setData } = useFetch("/api/appointments");
  // Patients don't have permission to list all patients — only staff need
  // that dropdown when booking on someone's behalf.
  const { data: patients } = useFetch(isStaff ? "/api/patients" : null);
  const { data: doctors } = useFetch("/api/doctors");

  const [modalAppt, setModalAppt] = useState(undefined); // undefined = closed, null = book, obj = reschedule
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState(null);

  const handleSave = useCallback(
    async (form) => {
      setSaving(true);
      setActionError(null);
      try {
        if (modalAppt) {
          const { data } = await api.put(`/api/appointments/${modalAppt.id}`, {
            date: form.date,
            time: form.time,
            reason: form.reason,
          });
          setData((prev) => prev.map((a) => (a.id === data.id ? data : a)));
        } else {
          const { data } = await api.post("/api/appointments", form);
          setData((prev) => [data, ...(prev || [])]);
        }
        setModalAppt(undefined);
      } catch (err) {
        setActionError(err.message);
      } finally {
        setSaving(false);
      }
    },
    [modalAppt, setData]
  );

  const handleCancel = useCallback(
    async (appt) => {
      if (!window.confirm(`Cancel the appointment for ${appt.patient_name}?`)) return;
      try {
        const { data } = await api.put(`/api/appointments/${appt.id}`, { status: "Cancelled" });
        setData((prev) => prev.map((a) => (a.id === data.id ? data : a)));
      } catch (err) {
        setActionError(err.message);
      }
    },
    [setData]
  );

  const handleComplete = useCallback(
    async (appt) => {
      try {
        const { data } = await api.put(`/api/appointments/${appt.id}`, { status: "Completed" });
        setData((prev) => prev.map((a) => (a.id === data.id ? data : a)));
      } catch (err) {
        setActionError(err.message);
      }
    },
    [setData]
  );

  const isLoading = loading || !doctors || (isStaff && !patients);
  const canBook = isPatient || isStaff;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl text-clinic-ink dark:text-clinic-mist">
            {isPatient ? "My Appointments" : isDoctor ? "My Schedule" : "Appointments"}
          </h1>
          <p className="text-clinic-slate dark:text-clinic-mist/70 text-sm">
            {isPatient
              ? "Book a new appointment, or reschedule / cancel an upcoming one."
              : isDoctor
              ? "Appointments assigned to you. Mark them complete once done."
              : "Book, reschedule, and manage patient appointments."}
          </p>
        </div>
        {canBook && (
          <button
            onClick={() => setModalAppt(null)}
            className="px-4 py-2.5 rounded-lg bg-clinic-teal text-white text-sm font-medium hover:bg-clinic-tealDark transition-colors self-start sm:self-auto"
          >
            + Book appointment
          </button>
        )}
      </div>

      {actionError && (
        <div className="text-sm text-red-700 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
          {actionError}
        </div>
      )}

      <div className="bg-white dark:bg-clinic-tealDark/40 rounded-2xl shadow-card overflow-hidden">
        {isLoading ? (
          <div className="p-6 text-sm text-clinic-slate">Loading appointments...</div>
        ) : error ? (
          <div className="p-6 text-sm text-red-700 flex items-center justify-between">
            <span>{error}</span>
            <button onClick={refetch} className="font-medium underline">
              Retry
            </button>
          </div>
        ) : appointments?.length === 0 ? (
          <div className="p-10 text-center text-clinic-slate text-sm">
            {isPatient
              ? "No appointments yet — book one to get started."
              : isDoctor
              ? "No appointments assigned to you yet."
              : "No appointments yet. Book the first one to get started."}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-clinic-mist dark:bg-white/5 text-clinic-slate dark:text-clinic-mist/70 text-left">
                <tr>
                  {!isPatient && <th className="px-4 py-3 font-medium">Patient</th>}
                  {!isDoctor && <th className="px-4 py-3 font-medium">Doctor</th>}
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Time</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {appointments?.map((a) => (
                  <tr key={a.id} className="border-t border-black/5 dark:border-white/5">
                    {!isPatient && (
                      <td className="px-4 py-3 font-medium text-clinic-ink dark:text-clinic-mist">
                        {a.patient_name}
                      </td>
                    )}
                    {!isDoctor && <td className="px-4 py-3">{a.doctor_name}</td>}
                    <td className="px-4 py-3">{a.date}</td>
                    <td className="px-4 py-3">{a.time}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={a.status} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        {a.status === "Scheduled" && isDoctor && (
                          <>
                            <button
                              onClick={() => handleComplete(a)}
                              className="text-clinic-teal hover:underline font-medium"
                            >
                              Mark completed
                            </button>
                            <button
                              onClick={() => handleCancel(a)}
                              className="text-red-600 hover:underline font-medium"
                            >
                              Cancel
                            </button>
                          </>
                        )}
                        {a.status === "Scheduled" && !isDoctor && (
                          <>
                            <button
                              onClick={() => setModalAppt(a)}
                              className="text-clinic-teal hover:underline font-medium"
                            >
                              Reschedule
                            </button>
                            <button
                              onClick={() => handleCancel(a)}
                              className="text-red-600 hover:underline font-medium"
                            >
                              Cancel
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalAppt !== undefined && (
        <AppointmentFormModal
          appointment={modalAppt}
          patients={patients || []}
          doctors={doctors || []}
          isPatientBookingSelf={isPatient}
          saving={saving}
          onClose={() => setModalAppt(undefined)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}

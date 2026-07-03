import { useState, useEffect } from "react";

const emptyForm = { patient_id: "", doctor_id: "", date: "", time: "", reason: "" };

export function AppointmentFormModal({ appointment, patients, doctors, isPatientBookingSelf, onClose, onSave, saving }) {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const today = new Date().toISOString().split("T")[0];

  useEffect(() => {
    if (appointment) {
      setForm({
        patient_id: appointment.patient_id,
        doctor_id: appointment.doctor_id,
        date: appointment.date,
        time: appointment.time,
        reason: appointment.reason || "",
      });
    } else {
      setForm(emptyForm);
    }
    setErrors({});
  }, [appointment]);

  function validate() {
    const next = {};
    if (!isPatientBookingSelf && !form.patient_id) next.patient_id = "Select a patient.";
    if (!form.doctor_id) next.doctor_id = "Select a doctor.";
    if (!form.date) next.date = "Pick a date.";
    else if (form.date < today) next.date = "Date can't be in the past.";
    if (!form.time) next.time = "Pick a time.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;
    onSave({
      ...form,
      patient_id: form.patient_id ? Number(form.patient_id) : undefined,
      doctor_id: Number(form.doctor_id),
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="bg-white dark:bg-clinic-ink rounded-2xl shadow-card w-full max-w-md p-6">
        <h2 className="font-display text-xl text-clinic-ink dark:text-clinic-mist mb-4">
          {appointment ? "Reschedule appointment" : "Book appointment"}
        </h2>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {!isPatientBookingSelf && (
            <Field label="Patient" error={errors.patient_id}>
              <select
                className="input"
                value={form.patient_id}
                onChange={(e) => setForm({ ...form, patient_id: e.target.value })}
                disabled={!!appointment}
              >
                <option value="">Select patient</option>
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </Field>
          )}

          <Field label="Doctor" error={errors.doctor_id}>
            <select
              className="input"
              value={form.doctor_id}
              onChange={(e) => setForm({ ...form, doctor_id: e.target.value })}
              disabled={!!appointment}
            >
              <option value="">Select doctor</option>
              {doctors.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} — {d.specialty}
                </option>
              ))}
            </select>
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Date" error={errors.date}>
              <input
                type="date"
                min={today}
                className="input"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
            </Field>
            <Field label="Time" error={errors.time}>
              <input
                type="time"
                className="input"
                value={form.time}
                onChange={(e) => setForm({ ...form, time: e.target.value })}
              />
            </Field>
          </div>

          <Field label="Reason (optional)">
            <input
              className="input"
              value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })}
            />
          </Field>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-sm font-medium text-clinic-slate hover:bg-black/5"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-lg text-sm font-medium bg-clinic-teal text-white hover:bg-clinic-tealDark disabled:opacity-60"
            >
              {saving ? "Saving..." : appointment ? "Save changes" : "Book appointment"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({ label, error, children }) {
  return (
    <div>
      <label className="block text-sm font-medium text-clinic-ink dark:text-clinic-mist mb-1">{label}</label>
      {children}
      {error && <p className="text-red-600 text-xs mt-1">{error}</p>}
    </div>
  );
}

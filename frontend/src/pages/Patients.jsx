import { useState, useCallback, useMemo } from "react";
import { useFetch } from "../hooks/useFetch";
import { useDebounce } from "../hooks/useDebounce";
import { PatientFormModal } from "../components/PatientFormModal";
import api from "../services/api";

export default function Patients() {
  const [search, setSearch] = useState("");
  const [gender, setGender] = useState("");
  const [ageRange, setAgeRange] = useState("");
  const [modalPatient, setModalPatient] = useState(undefined); // undefined = closed, null = add, obj = edit
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState(null);

  const debouncedSearch = useDebounce(search, 350);

  const params = useMemo(() => {
    const p = {};
    if (debouncedSearch) p.search = debouncedSearch;
    if (gender) p.gender = gender;
    if (ageRange === "child") {
      p.min_age = 0;
      p.max_age = 12;
    } else if (ageRange === "adult") {
      p.min_age = 13;
      p.max_age = 59;
    } else if (ageRange === "senior") {
      p.min_age = 60;
      p.max_age = 120;
    }
    return p;
  }, [debouncedSearch, gender, ageRange]);

  const { data: patients, loading, error, refetch, setData } = useFetch(
    "/api/patients",
    params,
    [debouncedSearch, gender, ageRange]
  );

  const handleSave = useCallback(
    async (form) => {
      setSaving(true);
      setActionError(null);
      try {
        if (modalPatient) {
          const { data } = await api.put(`/api/patients/${modalPatient.id}`, form);
          setData((prev) => prev.map((p) => (p.id === data.id ? data : p)));
        } else {
          const { data } = await api.post("/api/patients", form);
          setData((prev) => [data, ...prev]);
        }
        setModalPatient(undefined);
      } catch (err) {
        setActionError(err.message);
      } finally {
        setSaving(false);
      }
    },
    [modalPatient, setData]
  );

  const handleDelete = useCallback(
    async (patient) => {
      if (!window.confirm(`Delete ${patient.name}? This can't be undone.`)) return;
      try {
        await api.delete(`/api/patients/${patient.id}`);
        setData((prev) => prev.filter((p) => p.id !== patient.id));
      } catch (err) {
        setActionError(err.message);
      }
    },
    [setData]
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl text-clinic-ink dark:text-clinic-mist">Patients</h1>
          <p className="text-clinic-slate dark:text-clinic-mist/70 text-sm">
            Search, filter, and manage patient records.
          </p>
        </div>
        <button
          onClick={() => setModalPatient(null)}
          className="px-4 py-2.5 rounded-lg bg-clinic-teal text-white text-sm font-medium hover:bg-clinic-tealDark transition-colors self-start sm:self-auto"
        >
          + Add patient
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or phone..."
          className="input sm:max-w-xs"
        />
        <select value={gender} onChange={(e) => setGender(e.target.value)} className="input sm:max-w-[160px]">
          <option value="">All genders</option>
          <option value="Male">Male</option>
          <option value="Female">Female</option>
          <option value="Other">Other</option>
        </select>
        <select value={ageRange} onChange={(e) => setAgeRange(e.target.value)} className="input sm:max-w-[180px]">
          <option value="">All ages</option>
          <option value="child">Child (0–12)</option>
          <option value="adult">Adult (13–59)</option>
          <option value="senior">Senior (60+)</option>
        </select>
      </div>

      {actionError && (
        <div className="text-sm text-red-700 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
          {actionError}
        </div>
      )}

      <div className="bg-white dark:bg-clinic-tealDark/40 rounded-2xl shadow-card overflow-hidden">
        {loading ? (
          <div className="p-6 text-sm text-clinic-slate">Loading patients...</div>
        ) : error ? (
          <div className="p-6 text-sm text-red-700 flex items-center justify-between">
            <span>{error}</span>
            <button onClick={refetch} className="font-medium underline">
              Retry
            </button>
          </div>
        ) : patients?.length === 0 ? (
          <div className="p-10 text-center text-clinic-slate text-sm">
            No patients match these filters. Try adjusting search or add a new patient.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-clinic-mist dark:bg-white/5 text-clinic-slate dark:text-clinic-mist/70 text-left">
                <tr>
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Age</th>
                  <th className="px-4 py-3 font-medium">Gender</th>
                  <th className="px-4 py-3 font-medium">Phone</th>
                  <th className="px-4 py-3 font-medium hidden md:table-cell">Address</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {patients?.map((p) => (
                  <tr key={p.id} className="border-t border-black/5 dark:border-white/5">
                    <td className="px-4 py-3 font-medium text-clinic-ink dark:text-clinic-mist">{p.name}</td>
                    <td className="px-4 py-3">{p.age}</td>
                    <td className="px-4 py-3">{p.gender}</td>
                    <td className="px-4 py-3">{p.phone}</td>
                    <td className="px-4 py-3 hidden md:table-cell text-clinic-slate">{p.address || "—"}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => setModalPatient(p)}
                          className="text-clinic-teal hover:underline font-medium"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(p)}
                          className="text-red-600 hover:underline font-medium"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalPatient !== undefined && (
        <PatientFormModal
          patient={modalPatient}
          saving={saving}
          onClose={() => setModalPatient(undefined)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import {
  Activity, Users, FileText, Brain, ClipboardList, HeartPulse,
  LayoutDashboard, Settings, Bell, Trash2, Menu, X, Droplets,
  CalendarDays, Search, Pencil, Plus
} from "lucide-react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

type Patient = {
  id: string;
  name: string;
  age: number;
  condition: string;
};

type Reading = {
  id: number;
  patient: string;
  value: string;
  date: string;
  status: string;
};

type Appointment = {
  id: number;
  patient: string;
  date: string;
  time: string;
  reason: string;
};

const navigation = [
  { name: "Overview", icon: LayoutDashboard },
  { name: "Patients", icon: Users },
  { name: "Reports", icon: FileText },
  { name: "AI Analysis", icon: Brain },
  { name: "Prescriptions", icon: ClipboardList },
  { name: "BP Monitoring", icon: HeartPulse },
  { name: "Diabetes Care", icon: Droplets },
  { name: "Medication", icon: ClipboardList },
  { name: "Appointments", icon: CalendarDays },
  { name: "Caregivers", icon: Users },
  { name: "Analytics", icon: Activity },
  { name: "Settings", icon: Settings },
];

export default function Home() {
  const [activePage, setActivePage] = useState("Overview");
  const [mobileMenu, setMobileMenu] = useState(false);

  const [patients, setPatients] = useState<Patient[]>([]);
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [condition, setCondition] = useState("");
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const [editing, setEditing] = useState<Patient | null>(null);
  const [loading, setLoading] = useState(false);

  const [bpReadings, setBpReadings] = useState<Reading[]>([]);
  const [bpPatient, setBpPatient] = useState("");
  const [systolic, setSystolic] = useState("");
  const [diastolic, setDiastolic] = useState("");
  const [pulse, setPulse] = useState("");

  const [glucoseReadings, setGlucoseReadings] = useState<Reading[]>([]);
  const [glucosePatient, setGlucosePatient] = useState("");
  const [glucose, setGlucose] = useState("");
  const [glucoseType, setGlucoseType] = useState("Fasting");

  const [prescriptions, setPrescriptions] = useState<string[]>([]);
  const [prescriptionPatient, setPrescriptionPatient] = useState("");
  const [medicine, setMedicine] = useState("");
  const [medicineDetails, setMedicineDetails] = useState("");

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [appointmentPatient, setAppointmentPatient] = useState("");
  const [appointmentDate, setAppointmentDate] = useState("");
  const [appointmentTime, setAppointmentTime] = useState("");
  const [appointmentReason, setAppointmentReason] = useState("");

  const [analysisText, setAnalysisText] = useState("");
  const [analysisResult, setAnalysisResult] = useState("");

  async function loadPatients(query = search) {
    try {
      const response = await fetch(
        `${API}/patients?search=${encodeURIComponent(query)}`
      );

      if (!response.ok) throw new Error("Unable to load patients");

      const data = await response.json();

      setPatients(data.map((p: {
        id: number;
        name: string;
        age: number;
        condition: string;
      }) => ({
        id: `PT-${String(p.id).padStart(4, "0")}`,
        name: p.name,
        age: p.age,
        condition: p.condition,
      })));
    } catch {
      setMessage("Backend connection failed. Please start FastAPI.");
    }
  }

  useEffect(() => {
    loadPatients("");
  }, []);

  async function savePatient() {
    if (!name.trim() || !age || !condition.trim()) {
      setMessage("Please complete all patient fields.");
      return;
    }

    const patientAge = Number(age);

    if (!Number.isInteger(patientAge) || patientAge < 1 || patientAge > 120) {
      setMessage("Please enter a valid age.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(`${API}/patients`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          age: patientAge,
          condition: condition.trim(),
        }),
      });

      if (!response.ok) throw new Error("Save failed");

      setName("");
      setAge("");
      setCondition("");
      setMessage("Patient registered successfully!");
      await loadPatients();
    } catch {
      setMessage("Unable to save patient. Check the backend.");
    } finally {
      setLoading(false);
    }
  }

  async function updatePatient() {
    if (!editing) return;

    if (
      !editing.name.trim() ||
      !editing.condition.trim() ||
      !Number.isInteger(Number(editing.age)) ||
      Number(editing.age) < 1 ||
      Number(editing.age) > 120
    ) {
      setMessage("Enter valid patient details.");
      return;
    }

    try {
      const id = Number(editing.id.replace("PT-", ""));
      const response = await fetch(`${API}/patients/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editing.name.trim(),
          age: Number(editing.age),
          condition: editing.condition.trim(),
        }),
      });

      if (!response.ok) throw new Error("Update failed");

      setEditing(null);
      setMessage("Patient updated successfully.");
      await loadPatients();
    } catch {
      setMessage("Unable to update patient.");
    }
  }

  async function deletePatient(id: string) {
    if (!window.confirm("Are you sure you want to delete this patient?")) return;

    try {
      const patientId = Number(id.replace("PT-", ""));
      const response = await fetch(`${API}/patients/${patientId}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Delete failed");

      setMessage("Patient deleted successfully.");
      setEditing(null);
      await loadPatients();
    } catch {
      setMessage("Unable to delete patient.");
    }
  }

  function patientName(id: string) {
    return patients.find(p => p.id === id)?.name || "Unknown patient";
  }

  function saveBP() {
    const sys = Number(systolic);
    const dia = Number(diastolic);
    const pulseValue = Number(pulse);

    if (!bpPatient || !systolic || !diastolic || !pulse ||
      sys <= dia || sys < 50 || sys > 300 ||
      dia < 30 || dia > 200 || pulseValue < 20 || pulseValue > 250) {
      alert("Enter valid BP, pulse and patient details.");
      return;
    }

    setBpReadings([
      {
        id: Date.now(),
        patient: patientName(bpPatient),
        value: `${sys}/${dia} mmHg · Pulse ${pulseValue}`,
        date: new Date().toLocaleString(),
        status: "Recorded for review",
      },
      ...bpReadings,
    ]);

    setSystolic("");
    setDiastolic("");
    setPulse("");
  }

  function saveGlucose() {
    const value = Number(glucose);

    if (!glucosePatient || !glucose || value < 20 || value > 1000) {
      alert("Enter valid glucose details.");
      return;
    }

    setGlucoseReadings([
      {
        id: Date.now(),
        patient: patientName(glucosePatient),
        value: `${value} mg/dL · ${glucoseType}`,
        date: new Date().toLocaleString(),
        status: "Clinician review",
      },
      ...glucoseReadings,
    ]);

    setGlucose("");
  }

  function savePrescription() {
    if (!prescriptionPatient || !medicine.trim() || !medicineDetails.trim()) {
      alert("Complete all prescription fields.");
      return;
    }

    setPrescriptions([
      `${patientName(prescriptionPatient)} — ${medicine} — ${medicineDetails}`,
      ...prescriptions,
    ]);

    setMedicine("");
    setMedicineDetails("");
  }

  function saveAppointment() {
    if (!appointmentPatient || !appointmentDate ||
      !appointmentTime || !appointmentReason.trim()) {
      alert("Complete all appointment fields.");
      return;
    }

    setAppointments([
      {
        id: Date.now(),
        patient: patientName(appointmentPatient),
        date: appointmentDate,
        time: appointmentTime,
        reason: appointmentReason,
      },
      ...appointments,
    ]);

    setAppointmentDate("");
    setAppointmentTime("");
    setAppointmentReason("");
  }

  const cardClass = "rounded-2xl border border-slate-700 bg-slate-900 p-6";
  const inputClass = "w-full rounded-xl border border-slate-700 bg-slate-800 p-3 text-white";
  const buttonClass = "rounded-xl bg-teal-500 px-5 py-3 font-semibold text-slate-950 hover:bg-teal-400";

  function patientOptions() {
    return patients.map(p => (
      <option key={p.id} value={p.id}>{p.name}</option>
    ));
  }

  function renderContent() {
    if (activePage === "Patients") {
      return (
        <div className="space-y-6">
          <h2 className="text-2xl font-bold">Patient Management</h2>

          <div className={cardClass}>
            <h3 className="mb-4 text-lg font-semibold">Register New Patient</h3>
            <div className="grid gap-4 md:grid-cols-3">
              <input className={inputClass} placeholder="Patient name" value={name} onChange={e => setName(e.target.value)} />
              <input className={inputClass} type="number" placeholder="Age" value={age} onChange={e => setAge(e.target.value)} />
              <input className={inputClass} placeholder="Condition" value={condition} onChange={e => setCondition(e.target.value)} />
            </div>
            <button className={`${buttonClass} mt-4`} onClick={savePatient} disabled={loading}>
              <Plus className="mr-2 inline" size={17} />
              {loading ? "Saving..." : "Register Patient"}
            </button>
            {message && <p className="mt-3 text-sm text-teal-300">{message}</p>}
          </div>

          <div className={cardClass}>
            <div className="mb-5 flex items-center gap-3">
              <Search size={20} />
              <input
                className={inputClass}
                placeholder="Search patients by name..."
                value={search}
                onChange={e => {
                  setSearch(e.target.value);
                  loadPatients(e.target.value);
                }}
              />
            </div>

            {patients.length === 0 && (
              <p className="text-slate-400">No patients found.</p>
            )}

            {patients.map(p => (
              <div key={p.id} className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-700 p-4">
                <div>
                  <p className="font-semibold">{p.name}</p>
                  <p className="text-sm text-slate-400">
                    {p.id} · Age {p.age} · {p.condition}
                  </p>
                </div>
                <div className="flex gap-3">
                  <button className="text-teal-300" onClick={() => setEditing(p)}>
                    <Pencil size={19} />
                  </button>
                  <button className="text-red-400" onClick={() => deletePatient(p.id)}>
                    <Trash2 size={19} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {editing && (
            <div className={cardClass}>
              <h3 className="mb-4 text-lg font-semibold">Edit Patient</h3>
              <div className="grid gap-4 md:grid-cols-3">
                <input className={inputClass} value={editing.name} onChange={e => setEditing({ ...editing, name: e.target.value })} />
                <input className={inputClass} type="number" value={editing.age} onChange={e => setEditing({ ...editing, age: e.target.value as unknown as number })} />
                <input className={inputClass} value={editing.condition} onChange={e => setEditing({ ...editing, condition: e.target.value })} />
              </div>
              <div className="mt-4 flex gap-3">
                <button className={buttonClass} onClick={updatePatient}>Save Changes</button>
                <button className="rounded-xl bg-slate-700 px-5 py-3" onClick={() => setEditing(null)}>Cancel</button>
              </div>
            </div>
          )}
        </div>
      );
    }

    if (activePage === "BP Monitoring") {
      return (
        <div className="space-y-6">
          <h2 className="text-2xl font-bold">BP Monitoring</h2>
          <div className={cardClass}>
            <h3 className="mb-4 font-semibold">Record BP Reading</h3>
            <div className="grid gap-4 md:grid-cols-2">
              <select className={inputClass} value={bpPatient} onChange={e => setBpPatient(e.target.value)}>
                <option value="">Select patient</option>{patientOptions()}
              </select>
              <input className={inputClass} type="number" placeholder="Systolic" value={systolic} onChange={e => setSystolic(e.target.value)} />
              <input className={inputClass} type="number" placeholder="Diastolic" value={diastolic} onChange={e => setDiastolic(e.target.value)} />
              <input className={inputClass} type="number" placeholder="Pulse" value={pulse} onChange={e => setPulse(e.target.value)} />
            </div>
            <button className={`${buttonClass} mt-4`} onClick={saveBP}>Save Reading</button>
          </div>
          <div className={cardClass}>
            <h3 className="mb-4 font-semibold">Reading History</h3>
            {bpReadings.map(r => (
              <p key={r.id} className="border-b border-slate-700 py-3 text-sm">
                {r.patient} — {r.value} — {r.date}
              </p>
            ))}
          </div>
        </div>
      );
    }

    if (activePage === "Diabetes Care") {
      return (
        <div className="space-y-6">
          <h2 className="text-2xl font-bold">Diabetes Care</h2>
          <div className={cardClass}>
            <h3 className="mb-4 font-semibold">Record Glucose Reading</h3>
            <div className="grid gap-4 md:grid-cols-2">
              <select className={inputClass} value={glucosePatient} onChange={e => setGlucosePatient(e.target.value)}>
                <option value="">Select patient</option>{patientOptions()}
              </select>
              <input className={inputClass} type="number" placeholder="Glucose mg/dL" value={glucose} onChange={e => setGlucose(e.target.value)} />
              <select className={inputClass} value={glucoseType} onChange={e => setGlucoseType(e.target.value)}>
                <option>Fasting</option><option>Post-meal</option><option>Random</option>
              </select>
            </div>
            <button className={`${buttonClass} mt-4`} onClick={saveGlucose}>Save Reading</button>
          </div>
          <div className={cardClass}>
            <h3 className="mb-4 font-semibold">Glucose History</h3>
            {glucoseReadings.map(r => (
              <p key={r.id} className="border-b border-slate-700 py-3 text-sm">
                {r.patient} — {r.value} — {r.date}
              </p>
            ))}
          </div>
        </div>
      );
    }

    if (activePage === "Prescriptions") {
      return (
        <div className="space-y-6">
          <h2 className="text-2xl font-bold">Prescriptions</h2>
          <div className={cardClass}>
            <h3 className="mb-4 font-semibold">Prescription Details</h3>
            <select className={`${inputClass} mb-4`} value={prescriptionPatient} onChange={e => setPrescriptionPatient(e.target.value)}>
              <option value="">Select patient</option>{patientOptions()}
            </select>
            <input className={`${inputClass} mb-4`} placeholder="Medicine name" value={medicine} onChange={e => setMedicine(e.target.value)} />
            <input className={inputClass} placeholder="Details from clinician's prescription" value={medicineDetails} onChange={e => setMedicineDetails(e.target.value)} />
            <button className={`${buttonClass} mt-4`} onClick={savePrescription}>Save Details</button>
            <p className="mt-3 text-xs text-slate-400">Use only clinician-authorized prescription details.</p>
          </div>
          <div className={cardClass}>
            <h3 className="mb-4 font-semibold">Saved Details</h3>
            {prescriptions.map((p, i) => <p key={i} className="border-b border-slate-700 py-3 text-sm">{p}</p>)}
          </div>
        </div>
      );
    }

    if (activePage === "Appointments") {
      return (
        <div className="space-y-6">
          <h2 className="text-2xl font-bold">Appointments</h2>
          <div className={cardClass}>
            <h3 className="mb-4 font-semibold">Schedule Appointment</h3>
            <div className="grid gap-4 md:grid-cols-2">
              <select className={inputClass} value={appointmentPatient} onChange={e => setAppointmentPatient(e.target.value)}>
                <option value="">Select patient</option>{patientOptions()}
              </select>
              <input className={inputClass} type="date" value={appointmentDate} onChange={e => setAppointmentDate(e.target.value)} />
              <input className={inputClass} type="time" value={appointmentTime} onChange={e => setAppointmentTime(e.target.value)} />
              <input className={inputClass} placeholder="Reason" value={appointmentReason} onChange={e => setAppointmentReason(e.target.value)} />
            </div>
            <button className={`${buttonClass} mt-4`} onClick={saveAppointment}>Add Appointment</button>
          </div>
          <div className={cardClass}>
            <h3 className="mb-4 font-semibold">Appointment List</h3>
            {appointments.map(a => (
              <div key={a.id} className="flex justify-between border-b border-slate-700 py-3 text-sm">
                <p>{a.patient} — {a.date} at {a.time} — {a.reason}</p>
                <button className="text-red-400" onClick={() => setAppointments(appointments.filter(x => x.id !== a.id))}><Trash2 size={17} /></button>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (activePage === "AI Analysis") {
      return (
        <div className={cardClass}>
          <h2 className="mb-4 text-2xl font-bold">AI Analysis</h2>
          <p className="mb-4 text-sm text-slate-400">Demo text review only. This does not provide a diagnosis or treatment recommendation.</p>
          <textarea className={`${inputClass} min-h-32`} placeholder="Enter fictional report observations..." value={analysisText} onChange={e => setAnalysisText(e.target.value)} />
          <button className={`${buttonClass} mt-4`} onClick={() => setAnalysisResult("Text submitted for clinician review. No diagnosis generated.")}>Review Text</button>
          {analysisResult && <p className="mt-4 text-teal-300">{analysisResult}</p>}
        </div>
      );
    }

    if (activePage === "Overview") {
      return (
        <div className="space-y-6">
          <h2 className="text-2xl font-bold">Clinical Overview</h2>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {[
              ["Total Patients", patients.length],
              ["BP Readings", bpReadings.length],
              ["Glucose Readings", glucoseReadings.length],
              ["Appointments", appointments.length],
            ].map(([label, value]) => (
              <div key={String(label)} className={cardClass}>
                <p className="text-sm text-slate-400">{label}</p>
                <p className="mt-3 text-3xl font-bold text-teal-300">{value}</p>
              </div>
            ))}
          </div>
          <div className={cardClass}>
            <h3 className="mb-3 font-semibold">Recent Patients</h3>
            {patients.slice(0, 5).map(p => (
              <p key={p.id} className="border-b border-slate-700 py-3 text-sm">{p.name} — {p.condition}</p>
            ))}
          </div>
        </div>
      );
    }

    return (
      <div className={cardClass}>
        <h2 className="text-2xl font-bold">{activePage}</h2>
        <p className="mt-3 text-slate-400">This module is planned for a future update.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#071426] text-slate-100">
      <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-800 bg-[#09172b] px-5">
        <div className="flex items-center gap-3">
          <button className="lg:hidden" onClick={() => setMobileMenu(!mobileMenu)}>
            {mobileMenu ? <X /> : <Menu />}
          </button>
          <div className="rounded-xl bg-teal-500 p-2 text-slate-950"><Activity /></div>
          <div>
            <h1 className="font-bold">MediCare AI</h1>
            <p className="text-xs text-slate-400">Clinical Workspace</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Bell className="text-slate-400" />
          <span className="hidden text-sm sm:block">Doctor Account</span>
        </div>
      </header>

      <div className="flex">
        <aside className={`${mobileMenu ? "block" : "hidden"} fixed inset-y-16 left-0 z-10 w-64 overflow-y-auto border-r border-slate-800 bg-[#09172b] p-4 lg:sticky lg:top-16 lg:block lg:h-[calc(100vh-4rem)]`}>
          <p className="mb-4 px-3 text-xs uppercase tracking-wider text-slate-500">Workspace</p>
          <nav className="space-y-1">
            {navigation.map(item => {
              const Icon = item.icon;
              return (
                <button
                  key={item.name}
                  onClick={() => {
                    setActivePage(item.name);
                    setMobileMenu(false);
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm ${
                    activePage === item.name
                      ? "bg-teal-500/15 font-semibold text-teal-300"
                      : "text-slate-400 hover:bg-slate-800 hover:text-white"
                  }`}
                >
                  <Icon size={18} />{item.name}
                </button>
              );
            })}
          </nav>
          <div className="mt-8 rounded-xl border border-slate-700 bg-slate-800 p-4">
            <p className="text-sm font-semibold">Demo Environment</p>
            <p className="mt-2 text-xs text-slate-400">Use fictional patient data only.</p>
          </div>
        </aside>

        <main className="min-w-0 flex-1 p-5 md:p-8">
          <div className="mx-auto max-w-7xl">{renderContent()}</div>
        </main>
      </div>
    </div>
  );
}
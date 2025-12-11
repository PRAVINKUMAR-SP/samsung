import React, { useState } from "react";
import { jsPDF } from "jspdf";

export default function App() {
  const STORAGE_KEY = "samsung_service_customers_v1";

  // Empty form template
  const emptyForm = {
    
    callNo: "",
    serviceType: "",
    size: "",
  };

  // Lazy state initialization: load from localStorage immediately
  const [records, setRecords] = useState(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      } catch {}
    }
    return [];
  });

  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [query, setQuery] = useState("");

  // Save records to localStorage whenever they change
  React.useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  }, [records]);

  // Handle form input changes
  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  // Add or update record
  function handleSubmit(e) {
    e.preventDefault();
    if (!form.callNo.trim()) return alert("Enter Call No or Phone");

    if (editingId) {
      const updated = records.map((r) => (r.id === editingId ? { ...form, id: editingId } : r));
      setRecords(updated);
      setEditingId(null);
    } else {
      const id = "rec_" + Date.now();
      setRecords([{ ...form, id }, ...records]);
    }
    setForm(emptyForm);
  }

  // Start editing a record
  function startEdit(rec) {
    setEditingId(rec.id);
    setForm({ ...rec });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Delete a record
  function removeRecord(id) {
    if (!window.confirm("Delete this record?")) return;
    setRecords(records.filter((r) => r.id !== id));
  }

  // Download PDF of records
  function downloadPDF() {
    const doc = new jsPDF({ unit: "pt", format: "a4" });
    const pageWidth = doc.internal.pageSize.getWidth();
    const left = 40;
    let y = 60;

    doc.setFontSize(12);
    doc.text(new Date().toLocaleDateString(), left, 30);
    doc.setFontSize(18);
    doc.setFont(undefined, "bold");
    const title = "Samsung Service Records";
    doc.text(title, (pageWidth - doc.getTextWidth(title)) / 2, 30);

    const colNoX = left;
    const colCallX = left + 60;
    const colTypeX = left + 220;
    const colSizeX = left + 420;
    const rowHeight = 26;

    // Table header
    y = 60;
    doc.setFillColor(52, 152, 219);
    doc.rect(colNoX - 6, y - 18, pageWidth - left * 2 + 12, rowHeight, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(12);
    doc.setFont(undefined, "bold");
    doc.text("No", colNoX, y);
    doc.text("Call No", colCallX, y);
    doc.text("Type", colTypeX, y);
    doc.text("Size", colSizeX, y);

    y += rowHeight;
    doc.setTextColor(0, 0, 0);
    doc.setFont(undefined, "normal");
    doc.setFontSize(11);

    if (records.length === 0) {
      doc.text("No records to export.", left, y + 10);
    } else {
      records.forEach((r, idx) => {
        doc.setFillColor(idx % 2 === 0 ? 227 : 206, idx % 2 === 0 ? 247 : 240, idx % 2 === 0 ? 227 : 206);
        doc.rect(colNoX - 6, y - 18, pageWidth - left * 2 + 12, rowHeight, "F");

        doc.text(String(idx + 1), colNoX, y);
        doc.text(r.callNo || r.phone || "-", colCallX, y);
        doc.text(r.serviceType || "-", colTypeX, y);
        doc.text(r.size || "-", colSizeX, y);

        y += rowHeight;
        if (y > 760) {
          doc.addPage();
          y = 60;
        }
      });
    }

    doc.save(`Samsung_Service_Records_${new Date().toISOString().slice(0, 10)}.pdf`);
  }

  // Import JSON file
  function importJSON(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target.result);
        if (!Array.isArray(parsed)) throw new Error("Expected array");
        const normalized = parsed.map((r) => ({
          id: r.id || "imp_" + Date.now() + Math.random().toString(36).slice(2, 8),
          callNo: r.callNo || r.phone || "",
          serviceType: r.serviceType || "",
          size: r.size || "",
          
        }));
        setRecords((prev) => [...normalized, ...prev]);
        alert("Imported " + normalized.length + " records.");
      } catch (err) {
        alert("Failed to import JSON: " + err.message);
      }
    };
    reader.readAsText(file);
    e.target.value = null;
  }

  // Filter records by search query
  const filtered = records.filter((r) => {
    if (!query) return true;
    const q = query.toLowerCase();
    return [r.name, r.callNo, r.phone, r.email, r.deviceModel, r.serviceType, r.problem, r.notes, r.size]
      .some((v) => (v || "").toLowerCase().includes(q));
  });

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        <header className="mb-6">
          <h1 className="text-2xl font-bold">Samsung Service Center — Customer Records</h1>
          <p className="text-sm text-gray-600">Add, view, import and download customer service records. Data is stored locally in your browser.</p>
        </header>

        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-white p-4 rounded shadow mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div><label className="block text-sm font-medium">Call No</label>
            <input name="callNo" value={form.callNo} onChange={handleChange} className="mt-1 w-full border rounded p-2" />
          </div>
          <div><label className="block text-sm font-medium">Service Type</label>
            <select name="serviceType" value={form.serviceType} onChange={handleChange} className="mt-1 w-full border rounded p-2">
              <option value="">-- select --</option>
              <option>Demo</option>
              <option>Lp</option>
              <option>Ow</option>
              <option>LB</option>
              <option>RT</option>
              <option>TL</option>
              <option>AC</option>
              <option>FLT</option>
              <option>RR</option>
            </select>
          </div>
          <div><label className="block text-sm font-medium">Size</label>
            <input name="size" value={form.size} onChange={handleChange} className="mt-1 w-full border rounded p-2" />
          </div>
          
          
          <div className="md:col-span-2 flex gap-2 justify-end">
            {editingId && <button type="button" onClick={() => { setEditingId(null); setForm(emptyForm); }} className="px-4 py-2 rounded border">Cancel</button>}
            <button type="submit" className="px-4 py-2 rounded bg-blue-600 text-white">{editingId ? "Update Record" : "Add Record"}</button>
          </div>
        </form>

        {/* Actions */}
        <section className="mb-6 flex flex-col md:flex-row gap-3 justify-between items-center">
          <div className="flex items-center gap-2 w-full md:w-1/2">
            <input placeholder="Search by name, call no, size, model..." value={query} onChange={(e) => setQuery(e.target.value)} className="w-full border rounded p-2" />
          </div>
          <div className="flex gap-2">
            <label className="flex items-center gap-2 cursor-pointer border rounded px-3 py-2">
              Import JSON
              <input type="file" accept="application/json" onChange={importJSON} className="hidden" />
            </label>
            <button onClick={downloadPDF} className="px-3 py-2 rounded border">Download PDF</button>
            <button onClick={() => { if (confirm('Clear all records?')) { setRecords([]); localStorage.removeItem(STORAGE_KEY); } }} className="px-3 py-2 rounded border text-red-600">Clear All</button>
          </div>
        </section>

        {/* Table */}
        <section>
          <div className="overflow-x-auto bg-white rounded shadow">
            <table className="min-w-full table-auto">
              <thead>
                <tr className="bg-gray-100 text-left">
                  <th className="p-3">Name</th>
                  <th className="p-3">Call No</th>
                  <th className="p-3">Phone</th>
                  <th className="p-3">Model</th>
                  <th className="p-3">Service</th>
                  <th className="p-3">Size</th>
                  <th className="p-3">Received</th>
                  <th className="p-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={8} className="p-4 text-center text-gray-500">No records found</td></tr>
                ) : filtered.map((r) => (
                  <tr key={r.id} className="border-t hover:bg-gray-50">
                    <td className="p-3">{r.name}</td>
                    <td className="p-3">{r.callNo}</td>
                    <td className="p-3">{r.phone}</td>
                    <td className="p-3">{r.deviceModel}</td>
                    <td className="p-3">{r.serviceType}</td>
                    <td className="p-3">{r.size}</td>
                    <td className="p-3">{r.receivedDate}</td>
                    <td className="p-3 flex gap-2">
                      <button onClick={() => startEdit(r)} className="px-2 py-1 rounded border">Edit</button>
                      <button onClick={() => removeRecord(r.id)} className="px-2 py-1 rounded border text-red-600">Delete</button>
                      <button onClick={() => { navigator.clipboard.writeText(JSON.stringify(r, null, 2)); alert('Copied to clipboard'); }} className="px-2 py-1 rounded border">Copy JSON</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}

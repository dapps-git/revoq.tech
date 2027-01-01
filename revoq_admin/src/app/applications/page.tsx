"use client";

import { useEffect, useState } from "react";
import { Trash2, Loader2, Phone, MapPin } from "lucide-react";
import AdminShell from "@/components/AdminShell";
import { apiFetch } from "@/lib/api";

type Application = {
  _id: string;
  position: string;
  workMode?: string;
  name: string;
  phone: string;
  address: string;
  createdAt?: string;
};

export default function ApplicationsPage() {
  const [items, setItems] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    try {
      setItems(await apiFetch<Application[]>("/applications"));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load applications.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleDelete(id: string) {
    if (!confirm("Delete this application?")) return;
    try {
      await apiFetch(`/applications/${id}`, { method: "DELETE" });
      setItems((prev) => prev.filter((x) => x._id !== id));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to delete application.");
    }
  }

  return (
    <AdminShell
      title="Applications"
      subtitle="Review candidate submissions from the careers page"
    >
      {error && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="size-7 animate-spin text-brand" />
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-[1.5rem] border border-dashed border-line bg-white p-12 text-center text-sm text-muted">
          No candidate applications received yet.
        </div>
      ) : (
        <div className="overflow-hidden rounded-[1.5rem] border border-line bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-mist/50 text-[0.7rem] font-bold uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-5 py-3.5">Candidate</th>
                  <th className="px-5 py-3.5">Role</th>
                  <th className="px-5 py-3.5">Contact</th>
                  <th className="px-5 py-3.5">Submitted</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {items.map((item) => (
                  <tr key={item._id} className="hover:bg-mist/25">
                    <td className="px-5 py-4 font-bold text-ink">{item.name}</td>
                    <td className="px-5 py-4">
                      <span className="font-semibold text-ink">{item.position}</span>
                      {item.workMode && (
                        <span className="ms-2 rounded-full bg-mist px-2 py-0.5 text-xs font-medium text-brand">
                          {item.workMode}
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-xs text-muted">
                      <div className="flex items-center gap-1.5 font-semibold text-ink">
                        <Phone className="size-3.5 text-brand" />
                        {item.phone}
                      </div>
                      <div className="mt-1 flex items-center gap-1.5">
                        <MapPin className="size-3.5 text-muted" />
                        {item.address}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-xs text-muted">
                      {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : "—"}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete(item._id)}
                        className="rounded-lg border border-line p-2 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </AdminShell>
  );
}


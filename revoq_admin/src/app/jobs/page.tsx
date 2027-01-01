"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react";
import AdminShell from "@/components/AdminShell";
import { Field, Modal, inputCls } from "@/components/AdminUi";
import { apiFetch } from "@/lib/api";

type Job = {
  _id: string;
  position: string;
  experience: string;
  workMode: string;
  description: string;
  isActive: boolean;
};

const emptyForm = {
  position: "",
  experience: "",
  workMode: "Onsite",
  description: "",
  isActive: true,
};

export default function JobsPage() {
  const [items, setItems] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Job | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    try {
      setItems(await apiFetch<Job[]>("/jobs"));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load jobs.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  }

  function openEdit(item: Job) {
    setEditing(item);
    setForm({
      position: item.position || "",
      experience: item.experience || "",
      workMode: item.workMode || "Onsite",
      description: item.description || "",
      isActive: item.isActive ?? true,
    });
    setModalOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      if (editing) {
        await apiFetch(`/jobs/${editing._id}`, {
          method: "PUT",
          body: JSON.stringify(form),
        });
      } else {
        await apiFetch("/jobs", {
          method: "POST",
          body: JSON.stringify(form),
        });
      }
      setModalOpen(false);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to save job.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(item: Job) {
    try {
      const updated = await apiFetch<Job>(`/jobs/${item._id}`, {
        method: "PUT",
        body: JSON.stringify({ isActive: !item.isActive }),
      });
      setItems((prev) => prev.map((x) => (x._id === item._id ? updated : x)));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to update job status.");
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this job opening?")) return;
    try {
      await apiFetch(`/jobs/${id}`, { method: "DELETE" });
      setItems((prev) => prev.filter((x) => x._id !== id));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to delete job.");
    }
  }

  return (
    <AdminShell
      title="Hiring / Jobs"
      subtitle="Manage open roles and hiring status"
      action={
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand"
        >
          <Plus className="size-4" />
          Add Job Opening
        </button>
      }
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
          No job openings yet. Click &ldquo;Add Job Opening&rdquo; to post a role.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((item) => (
            <div
              key={item._id}
              className="flex flex-col justify-between rounded-[1.5rem] border border-line bg-white p-6"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-bold text-ink">{item.position}</h3>
                    <p className="mt-0.5 text-xs font-semibold text-muted">
                      {item.experience} · {item.workMode}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleActive(item)}
                    className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                      item.isActive
                        ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                        : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200"
                    }`}
                  >
                    {item.isActive ? "Active" : "Paused"}
                  </button>
                </div>
                <p className="mt-3 line-clamp-3 text-sm text-muted">{item.description}</p>
              </div>

              <div className="mt-5 flex justify-end gap-2 border-t border-line pt-4">
                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-ink hover:border-brand hover:text-brand"
                >
                  <Pencil className="size-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item._id)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="size-3.5" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        title={editing ? "Edit Job Opening" : "Add Job Opening"}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Field label="Position Title" required>
            <input
              type="text"
              required
              placeholder="e.g. Full-Stack Next.js Developer"
              value={form.position}
              onChange={(e) => setForm((f) => ({ ...f, position: e.target.value }))}
              className={inputCls}
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Experience" required>
              <input
                type="text"
                required
                placeholder="e.g. 2-4 Years"
                value={form.experience}
                onChange={(e) => setForm((f) => ({ ...f, experience: e.target.value }))}
                className={inputCls}
              />
            </Field>
            <Field label="Work Mode" required>
              <select
                value={form.workMode}
                onChange={(e) => setForm((f) => ({ ...f, workMode: e.target.value }))}
                className={inputCls}
              >
                <option value="Onsite">Onsite</option>
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
              </select>
            </Field>
          </div>

          <Field label="Job Description" required>
            <textarea
              required
              rows={5}
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              className={inputCls}
            />
          </Field>

          <label className="inline-flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
              className="accent-brand"
            />
            Active (visible on website)
          </label>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-full border border-line px-5 py-2.5 text-xs font-semibold text-ink hover:bg-mist"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-ink px-6 py-2.5 text-xs font-semibold text-white hover:bg-brand disabled:opacity-60"
            >
              {saving ? "Saving..." : editing ? "Save Changes" : "Post Job"}
            </button>
          </div>
        </form>
      </Modal>
    </AdminShell>
  );
}


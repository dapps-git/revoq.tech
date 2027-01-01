"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Loader2, ExternalLink } from "lucide-react";
import AdminShell from "@/components/AdminShell";
import { Field, ImageUploadField, Modal, inputCls } from "@/components/AdminUi";
import { apiFetch } from "@/lib/api";

type Work = {
  _id: string;
  title: string;
  category: string;
  image: string;
  mobileImage?: string;
  laptopImage?: string;
  link?: string;
  description?: string;
};

type ServiceOption = {
  _id: string;
  title: string;
};

const emptyForm = {
  title: "",
  category: "",
  image: "",
  mobileImage: "",
  laptopImage: "",
  link: "",
  description: "",
};

export default function WorksPage() {
  const [items, setItems] = useState<Work[]>([]);
  const [services, setServices] = useState<ServiceOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Work | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    try {
      const [worksData, servicesData] = await Promise.all([
        apiFetch<Work[]>("/works"),
        apiFetch<ServiceOption[]>("/services").catch(() => []),
      ]);
      setItems(worksData);
      setServices(servicesData);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load works.");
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

  function openEdit(item: Work) {
    setEditing(item);
    setForm({
      title: item.title || "",
      category: item.category || "",
      image: item.image || "",
      mobileImage: item.mobileImage || "",
      laptopImage: item.laptopImage || "",
      link: item.link || "",
      description: item.description || "",
    });
    setModalOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      if (editing) {
        await apiFetch(`/works/${editing._id}`, {
          method: "PUT",
          body: JSON.stringify(form),
        });
      } else {
        await apiFetch("/works", {
          method: "POST",
          body: JSON.stringify(form),
        });
      }
      setModalOpen(false);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to save work.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this portfolio item?")) return;
    try {
      await apiFetch(`/works/${id}`, { method: "DELETE" });
      setItems((prev) => prev.filter((x) => x._id !== id));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to delete work.");
    }
  }

  return (
    <AdminShell
      title="Portfolio Works"
      subtitle="Manage case studies and client projects"
      action={
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand"
        >
          <Plus className="size-4" />
          Add Work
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
          No works found. Click &ldquo;Add Work&rdquo; to add a project.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => (
            <div
              key={item._id}
              className="flex flex-col justify-between rounded-[1.5rem] border border-line bg-white p-6"
            >
              <div>
                <span className="rounded-full bg-mist px-2.5 py-0.5 text-[0.7rem] font-bold uppercase tracking-wider text-brand">
                  {item.category}
                </span>
                <h3 className="mt-2 text-lg font-bold text-ink">{item.title}</h3>
                {item.description && (
                  <p className="mt-2 line-clamp-2 text-sm text-muted">{item.description}</p>
                )}
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-line pt-4">
                {item.link ? (
                  <a
                    href={item.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
                  >
                    Live <ExternalLink className="size-3" />
                  </a>
                ) : (
                  <span />
                )}
                <div className="flex gap-2">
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
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        title={editing ? "Edit Work" : "Add Work"}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Project Title" required>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                className={inputCls}
              />
            </Field>
            <Field label="Category" required>
              <select
                required
                value={form.category}
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                className={inputCls}
              >
                <option value="">Select a service category</option>
                {services.map((svc) => (
                  <option key={svc._id} value={svc.title}>
                    {svc.title}
                  </option>
                ))}
                {form.category &&
                  !services.some((svc) => svc.title === form.category) && (
                    <option value={form.category}>{form.category}</option>
                  )}
              </select>
            </Field>
          </div>

          <ImageUploadField
            label="Primary Image"
            required
            value={form.image}
            onChange={(val) => setForm((f) => ({ ...f, image: val }))}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <ImageUploadField
              label="Laptop Mockup"
              value={form.laptopImage}
              onChange={(val) => setForm((f) => ({ ...f, laptopImage: val }))}
            />
            <ImageUploadField
              label="Mobile Mockup"
              value={form.mobileImage}
              onChange={(val) => setForm((f) => ({ ...f, mobileImage: val }))}
            />
          </div>

          <Field label="Live URL">
            <input
              type="url"
              value={form.link}
              onChange={(e) => setForm((f) => ({ ...f, link: e.target.value }))}
              placeholder="https://..."
              className={inputCls}
            />
          </Field>

          <Field label="Description">
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              className={inputCls}
            />
          </Field>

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
              {saving ? "Saving..." : editing ? "Save Changes" : "Create Work"}
            </button>
          </div>
        </form>
      </Modal>
    </AdminShell>
  );
}


"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Loader2, X } from "lucide-react";
import AdminShell from "@/components/AdminShell";
import { Field, ImageUploadField, Modal, inputCls, slugify } from "@/components/AdminUi";
import { apiFetch } from "@/lib/api";

type ContentSection = {
  heading: string;
  body: string;
};

type FaqItem = {
  q: string;
  a: string;
};

type Service = {
  _id: string;
  title: string;
  slug: string;
  desc: string;
  icon?: string;
  image?: string;
  detailedContent?: string;
  contentSections?: ContentSection[];
  faqs?: FaqItem[];
  parentService?: { _id: string; title: string; slug: string } | string | null;
  seoTitle?: string;
  metaDescription?: string;
};

const emptyForm = {
  title: "",
  slug: "",
  desc: "",
  icon: "",
  image: "",
  detailedContent: "",
  parentService: "",
  contentSections: [] as ContentSection[],
  faqs: [] as FaqItem[],
  seoTitle: "",
  metaDescription: "",
};

function getParentTitle(
  parent: Service["parentService"],
  all: Service[]
): string | null {
  if (!parent) return null;
  if (typeof parent === "object") return parent.title;
  return all.find((x) => x._id === parent)?.title || null;
}

export default function ServicesPage() {
  const [items, setItems] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Service | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    try {
      const data = await apiFetch<Service[]>("/services");
      setItems(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load services.");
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

  function openEdit(item: Service) {
    setEditing(item);
    const parentId =
      typeof item.parentService === "object" && item.parentService
        ? item.parentService._id
        : typeof item.parentService === "string"
          ? item.parentService
          : "";
    setForm({
      title: item.title || "",
      slug: item.slug || "",
      desc: item.desc || "",
      icon: item.icon || "",
      image: item.image || "",
      detailedContent: item.detailedContent || "",
      parentService: parentId,
      contentSections: (item.contentSections || []).map((s) => ({
        heading: s.heading || "",
        body: s.body || "",
      })),
      faqs: (item.faqs || []).map((fq) => ({
        q: fq.q || "",
        a: fq.a || "",
      })),
      seoTitle: item.seoTitle || "",
      metaDescription: item.metaDescription || "",
    });
    setModalOpen(true);
  }

  function addSection() {
    setForm((f) => ({
      ...f,
      contentSections: [...f.contentSections, { heading: "", body: "" }],
    }));
  }

  function updateSection(idx: number, key: keyof ContentSection, val: string) {
    setForm((f) => ({
      ...f,
      contentSections: f.contentSections.map((sec, i) =>
        i === idx ? { ...sec, [key]: val } : sec
      ),
    }));
  }

  function removeSection(idx: number) {
    setForm((f) => ({
      ...f,
      contentSections: f.contentSections.filter((_, i) => i !== idx),
    }));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const payload = {
        ...form,
        slug: form.slug || slugify(form.title),
        parentService: form.parentService || null,
        contentSections: form.contentSections.filter((s) => s.heading.trim()),
        faqs: form.faqs.filter((fq) => fq.q.trim() && fq.a.trim()),
      };
      if (editing) {
        await apiFetch(`/services/${editing._id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      } else {
        await apiFetch("/services", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }
      setModalOpen(false);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to save service.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this service?")) return;
    try {
      await apiFetch(`/services/${id}`, { method: "DELETE" });
      setItems((prev) => prev.filter((x) => x._id !== id));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to delete service.");
    }
  }

  const topLevelOptions = items.filter((s) => !s.parentService && s._id !== editing?._id);

  return (
    <AdminShell
      title="Services"
      subtitle="Manage core services & nested sub-services for Dubai & GCC"
      action={
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand"
        >
          <Plus className="size-4" />
          Add Service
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
          No services found. Click &ldquo;Add Service&rdquo; to create one.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => {
            const parentTitle = getParentTitle(item.parentService, items);
            const subCount = item.contentSections?.length || 0;
            return (
              <div
                key={item._id}
                className="flex flex-col justify-between rounded-[1.5rem] border border-line bg-white p-6"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[0.7rem] font-bold uppercase tracking-wider text-brand">
                      /{item.slug}
                    </span>
                    {parentTitle ? (
                      <span className="rounded-full bg-mist px-2.5 py-0.5 text-[0.68rem] font-semibold text-brand-mid">
                        Inside: {parentTitle}
                      </span>
                    ) : (
                      <span className="rounded-full bg-brand-tint px-2.5 py-0.5 text-[0.68rem] font-semibold text-brand">
                        {subCount} sub-items
                      </span>
                    )}
                  </div>
                  <h3 className="mt-1.5 text-lg font-bold text-ink">{item.title}</h3>
                  <p className="mt-2 line-clamp-3 text-sm text-muted">{item.desc}</p>
                </div>

                <div className="mt-5 flex items-center justify-end gap-2 border-t border-line pt-4">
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
            );
          })}
        </div>
      )}

      <Modal
        open={modalOpen}
        title={editing ? "Edit Service" : "Add Service"}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-4">
          {/* Service FAQs */}
          <div className="space-y-2 rounded-2xl border border-line bg-mist/30 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-[0.08em] text-muted">
                Service FAQs ({form.faqs.length})
              </span>
              <button
                type="button"
                onClick={() =>
                  setForm((f) => ({ ...f, faqs: [...f.faqs, { q: "", a: "" }] }))
                }
                className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-semibold text-brand ring-1 ring-line hover:border-brand"
              >
                <Plus className="size-3.5" />
                Add FAQ
              </button>
            </div>
            {form.faqs.map((fq, idx) => (
              <div key={idx} className="flex items-start gap-2">
                <div className="grid flex-1 gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    placeholder="Question"
                    value={fq.q}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        faqs: f.faqs.map((item, i) =>
                          i === idx ? { ...item, q: e.target.value } : item
                        ),
                      }))
                    }
                    className={inputCls}
                  />
                  <input
                    type="text"
                    placeholder="Answer"
                    value={fq.a}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        faqs: f.faqs.map((item, i) =>
                          i === idx ? { ...item, a: e.target.value } : item
                        ),
                      }))
                    }
                    className={inputCls}
                  />
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setForm((f) => ({
                      ...f,
                      faqs: f.faqs.filter((_, i) => i !== idx),
                    }))
                  }
                  className="mt-2 rounded-lg p-1.5 text-muted hover:bg-red-50 hover:text-red-600"
                >
                  <X className="size-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Title" required>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    title: e.target.value,
                    slug: editing ? f.slug : slugify(e.target.value),
                  }))
                }
                className={inputCls}
              />
            </Field>
            <Field label="Slug" required>
              <input
                type="text"
                required
                value={form.slug}
                onChange={(e) => setForm((f) => ({ ...f, slug: slugify(e.target.value) }))}
                className={inputCls}
              />
            </Field>
          </div>

          <Field label="Parent Service (optional — nest inside a main service)">
            <select
              value={form.parentService}
              onChange={(e) => setForm((f) => ({ ...f, parentService: e.target.value }))}
              className={inputCls}
            >
              <option value="">None (Top-Level Main Service)</option>
              {topLevelOptions.map((opt) => (
                <option key={opt._id} value={opt._id}>
                  {opt.title}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Short Description" required>
            <textarea
              required
              rows={2}
              value={form.desc}
              onChange={(e) => setForm((f) => ({ ...f, desc: e.target.value }))}
              className={inputCls}
            />
          </Field>

          <ImageUploadField
            label="Cover Image"
            value={form.image}
            onChange={(val) => setForm((f) => ({ ...f, image: val }))}
          />

          <Field label="Detailed Content">
            <textarea
              rows={3}
              value={form.detailedContent}
              onChange={(e) => setForm((f) => ({ ...f, detailedContent: e.target.value }))}
              className={inputCls}
            />
          </Field>

          {/* Sub-services / Deliverables */}
          <div className="space-y-2 rounded-2xl border border-line bg-mist/30 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-[0.08em] text-muted">
                Sub-Services / Deliverables ({form.contentSections.length})
              </span>
              <button
                type="button"
                onClick={addSection}
                className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-semibold text-brand ring-1 ring-line hover:border-brand"
              >
                <Plus className="size-3.5" />
                Add Item
              </button>
            </div>
            {form.contentSections.map((sec, idx) => (
              <div key={idx} className="flex items-start gap-2">
                <div className="grid flex-1 gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    placeholder="e.g. Search Engine Optimisation (SEO)"
                    value={sec.heading}
                    onChange={(e) => updateSection(idx, "heading", e.target.value)}
                    className={inputCls}
                  />
                  <input
                    type="text"
                    placeholder="Short note (optional)"
                    value={sec.body}
                    onChange={(e) => updateSection(idx, "body", e.target.value)}
                    className={inputCls}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => removeSection(idx)}
                  className="mt-2 rounded-lg p-1.5 text-muted hover:bg-red-50 hover:text-red-600"
                >
                  <X className="size-4" />
                </button>
              </div>
            ))}
          </div>

          {/* Service FAQs */}
          <div className="space-y-2 rounded-2xl border border-line bg-mist/30 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-[0.08em] text-muted">
                Service FAQs ({form.faqs.length})
              </span>
              <button
                type="button"
                onClick={() =>
                  setForm((f) => ({ ...f, faqs: [...f.faqs, { q: "", a: "" }] }))
                }
                className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-semibold text-brand ring-1 ring-line hover:border-brand"
              >
                <Plus className="size-3.5" />
                Add FAQ
              </button>
            </div>
            {form.faqs.map((fq, idx) => (
              <div key={idx} className="flex items-start gap-2">
                <div className="grid flex-1 gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    placeholder="Question"
                    value={fq.q}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        faqs: f.faqs.map((item, i) =>
                          i === idx ? { ...item, q: e.target.value } : item
                        ),
                      }))
                    }
                    className={inputCls}
                  />
                  <input
                    type="text"
                    placeholder="Answer"
                    value={fq.a}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        faqs: f.faqs.map((item, i) =>
                          i === idx ? { ...item, a: e.target.value } : item
                        ),
                      }))
                    }
                    className={inputCls}
                  />
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setForm((f) => ({
                      ...f,
                      faqs: f.faqs.filter((_, i) => i !== idx),
                    }))
                  }
                  className="mt-2 rounded-lg p-1.5 text-muted hover:bg-red-50 hover:text-red-600"
                >
                  <X className="size-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="SEO Title">
              <input
                type="text"
                value={form.seoTitle}
                onChange={(e) => setForm((f) => ({ ...f, seoTitle: e.target.value }))}
                className={inputCls}
              />
            </Field>
            <Field label="Meta Description">
              <input
                type="text"
                value={form.metaDescription}
                onChange={(e) => setForm((f) => ({ ...f, metaDescription: e.target.value }))}
                className={inputCls}
              />
            </Field>
          </div>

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
              {saving ? "Saving..." : editing ? "Save Changes" : "Create Service"}
            </button>
          </div>
        </form>
      </Modal>
    </AdminShell>
  );
}

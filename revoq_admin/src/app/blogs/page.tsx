"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Loader2, X } from "lucide-react";
import AdminShell from "@/components/AdminShell";
import { slugify } from "@/components/AdminUi";
import { BlogFormSection, type BlogFormData } from "@/components/BlogFormSection";
import { apiFetch, uploadImage } from "@/lib/api";

type LinkItem = { label: string; url: string };

type Blog = {
  _id: string;
  title: string;
  titleAr?: string;
  slug: string;
  excerpt?: string;
  excerptAr?: string;
  content: string;
  contentAr?: string;
  image?: string;
  imageAlt?: string;
  author?: string;
  category?: string;
  categoryAr?: string;
  tags?: string[];
  status?: string;
  publishDate?: string;
  showOnHomepage?: boolean;
  isFeatured?: boolean;
  seoTitle?: string;
  metaDescription?: string;
  focusKeyword?: string;
  secondaryKeywords?: string[];
  canonicalUrl?: string;
  ogImage?: string;
  internalLinks?: LinkItem[];
  externalLinks?: LinkItem[];
  relatedBlogSlugs?: string[];
  includeInSitemap?: boolean;
  enableArticleSchema?: boolean;
};

const emptyForm: BlogFormData = {
  title: "",
  titleAr: "",
  slug: "",
  excerpt: "",
  excerptAr: "",
  content: "",
  contentAr: "",
  image: "",
  imageAlt: "",
  author: "Revoq Team",
  category: "",
  categoryAr: "",
  status: "Published",
  publishDate: new Date().toISOString().slice(0, 10),
  showOnHomepage: true,
  isFeatured: false,
  seoTitle: "",
  metaDescription: "",
  focusKeyword: "",
  secondaryKeywords: "",
  canonicalUrl: "",
  tags: "",
  ogImage: "",
  internalLinksText: "",
  externalLinksText: "",
  relatedBlogSlugs: [],
  includeInSitemap: true,
  enableArticleSchema: true,
};

function parseLinks(text: string): LinkItem[] {
  return (text || "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [label, url] = line.split("|").map((p) => p.trim());
      return { label: label || url || "", url: url || "" };
    })
    .filter((l) => l.url);
}

function formatLinks(items?: LinkItem[]): string {
  return (items || []).map((l) => `${l.label} | ${l.url}`).join("\n");
}

export default function BlogsPage() {
  const [items, setItems] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Blog | null>(null);
  const [formData, setFormData] = useState<BlogFormData>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    try {
      const data = await apiFetch<Blog[]>("/blogs");
      setItems(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load blogs.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function openCreate() {
    setEditing(null);
    setFormData({
      ...emptyForm,
      publishDate: new Date().toISOString().slice(0, 10),
    });
    setModalOpen(true);
  }

  function openEdit(item: Blog) {
    setEditing(item);
    setFormData({
      title: item.title || "",
      titleAr: item.titleAr || "",
      slug: item.slug || "",
      excerpt: item.excerpt || "",
      excerptAr: item.excerptAr || "",
      content: item.content || "",
      contentAr: item.contentAr || "",
      image: item.image || "",
      imageAlt: item.imageAlt || "",
      author: item.author || "Revoq Team",
      category: item.category || "",
      categoryAr: item.categoryAr || "",
      status: item.status || "Published",
      publishDate: item.publishDate || "",
      showOnHomepage: item.showOnHomepage ?? true,
      isFeatured: item.isFeatured ?? false,
      seoTitle: item.seoTitle || "",
      metaDescription: item.metaDescription || "",
      focusKeyword: item.focusKeyword || "",
      secondaryKeywords: (item.secondaryKeywords || []).join(", "),
      canonicalUrl: item.canonicalUrl || "",
      tags: (item.tags || []).join(", "),
      ogImage: item.ogImage || "",
      internalLinksText: formatLinks(item.internalLinks),
      externalLinksText: formatLinks(item.externalLinks),
      relatedBlogSlugs: item.relatedBlogSlugs || [],
      includeInSitemap: item.includeInSitemap ?? true,
      enableArticleSchema: item.enableArticleSchema ?? true,
    });
    setModalOpen(true);
  }

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "title" && !editing ? { slug: slugify(value) } : {}),
    }));
  }

  async function handleImageUpload(
    e: React.ChangeEvent<HTMLInputElement>,
    field: "image" | "ogImage" = "image"
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    setError("");
    try {
      const url = await uploadImage(file);
      setFormData((prev) => ({ ...prev, [field]: url }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image upload failed.");
    } finally {
      setUploadingImage(false);
    }
  }

  async function handleSubmitWithStatus(status: "Draft" | "Published") {
    if (!formData.title.trim() || !formData.content.trim()) {
      setError("Blog title and content are required.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const splitCsv = (s: string) =>
        s
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean);

      const payload = {
        title: formData.title.trim(),
        titleAr: formData.titleAr.trim(),
        slug: formData.slug.trim() || slugify(formData.title),
        excerpt: formData.excerpt.trim(),
        excerptAr: formData.excerptAr.trim(),
        content: formData.content,
        contentAr: formData.contentAr,
        image: formData.image.trim(),
        imageAlt: formData.imageAlt.trim(),
        author: formData.author.trim() || "Revoq Team",
        category: formData.category,
        categoryAr: formData.categoryAr.trim(),
        tags: splitCsv(formData.tags),
        status,
        publishDate: formData.publishDate,
        showOnHomepage: formData.showOnHomepage,
        isFeatured: formData.isFeatured,
        seoTitle: formData.seoTitle.trim(),
        metaDescription: formData.metaDescription.trim(),
        focusKeyword: formData.focusKeyword.trim(),
        secondaryKeywords: splitCsv(formData.secondaryKeywords),
        canonicalUrl: formData.canonicalUrl.trim(),
        ogImage: formData.ogImage.trim(),
        internalLinks: parseLinks(formData.internalLinksText),
        externalLinks: parseLinks(formData.externalLinksText),
        relatedBlogSlugs: formData.relatedBlogSlugs,
        includeInSitemap: formData.includeInSitemap,
        enableArticleSchema: formData.enableArticleSchema,
      };

      if (editing) {
        await apiFetch(`/blogs/${editing._id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      } else {
        await apiFetch("/blogs", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }
      setModalOpen(false);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to save blog.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this blog post?")) return;
    try {
      await apiFetch(`/blogs/${id}`, { method: "DELETE" });
      setItems((prev) => prev.filter((x) => x._id !== id));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to delete blog.");
    }
  }

  return (
    <AdminShell
      title="Blogs"
      subtitle="Publish SEO-ready articles, insights & case studies"
      action={
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand"
        >
          <Plus className="size-4" />
          New Post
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
          No blog posts yet. Click &ldquo;New Post&rdquo; to publish one.
        </div>
      ) : (
        <div className="overflow-hidden rounded-[1.5rem] border border-line bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-mist/50 text-[0.7rem] font-bold uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-5 py-3.5">Title</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Author</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {items.map((item) => (
                  <tr key={item._id} className="hover:bg-mist/25">
                    <td className="px-5 py-4">
                      <p className="font-bold text-ink">{item.title}</p>
                      <p className="text-xs text-muted">/blog/{item.slug}</p>
                    </td>
                    <td className="px-5 py-4 text-muted">{item.category || "—"}</td>
                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          item.status === "Draft"
                            ? "bg-zinc-100 text-zinc-600"
                            : "bg-brand-tint text-brand"
                        }`}
                      >
                        {item.status || "Published"}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-muted">{item.author || "Admin"}</td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          className="rounded-lg border border-line p-2 text-ink hover:border-brand hover:text-brand"
                        >
                          <Pencil className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item._id)}
                          className="rounded-lg border border-line p-2 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-3 sm:p-6 backdrop-blur-xs">
          <div className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-[1.5rem] border border-line bg-[#f9f8fc] shadow-2xl">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="absolute end-4 top-4 z-10 rounded-lg bg-white p-1.5 text-muted ring-1 ring-line hover:text-ink"
              aria-label="Close"
            >
              <X className="size-5" />
            </button>
            <div className="overflow-y-auto p-5 sm:p-7">
              <BlogFormSection
                formData={formData}
                setFormData={setFormData}
                handleChange={handleChange}
                handleImageUpload={handleImageUpload}
                allBlogs={items}
                isEditing={!!editing}
                isLoading={saving}
                uploadingImage={uploadingImage}
                onClose={() => setModalOpen(false)}
                onSubmitWithStatus={handleSubmitWithStatus}
              />
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}

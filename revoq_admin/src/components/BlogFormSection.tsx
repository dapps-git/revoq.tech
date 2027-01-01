"use client";

import React, { useState } from "react";
import { Loader2, Upload, ChevronDown, ChevronUp, Sparkles } from "lucide-react";
import { BlogRichEditor } from "@/components/BlogRichEditor";

export interface BlogFormData {
  title: string;
  titleAr: string;
  slug: string;
  excerpt: string;
  excerptAr: string;
  content: string;
  contentAr: string;
  image: string;
  imageAlt: string;
  author: string;
  category: string;
  categoryAr: string;
  status: string;
  publishDate: string;
  showOnHomepage: boolean;
  isFeatured: boolean;
  seoTitle: string;
  metaDescription: string;
  focusKeyword: string;
  secondaryKeywords: string;
  canonicalUrl: string;
  tags: string;
  ogImage: string;
  internalLinksText: string;
  externalLinksText: string;
  relatedBlogSlugs: string[];
  includeInSitemap: boolean;
  enableArticleSchema: boolean;
}

interface BlogFormSectionProps {
  formData: BlogFormData;
  setFormData: React.Dispatch<React.SetStateAction<BlogFormData>>;
  handleChange: (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => void;
  handleImageUpload: (
    e: React.ChangeEvent<HTMLInputElement>,
    field?: "image" | "ogImage"
  ) => void;
  allBlogs: { _id: string; slug: string; title: string }[];
  isEditing: boolean;
  isLoading: boolean;
  uploadingImage: boolean;
  onClose: () => void;
  onSubmitWithStatus: (status: "Draft" | "Published") => void;
}

const BLOG_CATEGORIES = [
  "Digital Marketing",
  "Website Development",
  "Software Development",
  "Branding & Creative Design",
  "Video Production",
  "AI & Automation",
  "SEO",
  "Case Study",
  "Tech & Business",
];

export const BlogFormSection = ({
  formData,
  setFormData,
  handleChange,
  handleImageUpload,
  allBlogs,
  isEditing,
  isLoading,
  uploadingImage,
  onClose,
  onSubmitWithStatus,
}: BlogFormSectionProps) => {
  const [showAdvancedSeo, setShowAdvancedSeo] = useState(false);
  const [showArabic, setShowArabic] = useState(false);

  const availableRelatedBlogs = (allBlogs || []).filter(
    (b) => b.slug !== formData.slug
  );

  const inputCls =
    "w-full bg-mist/40 border border-line text-ink rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:border-brand focus:bg-white";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-line">
        <div>
          <div className="flex items-center gap-2.5">
            <h3 className="text-xl font-bold text-ink">
              {isEditing ? "Edit Blog" : "Create New Blog"}
            </h3>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-brand-tint text-brand">
              <Sparkles className="w-3 h-3" />
              SEO Ready
            </span>
          </div>
          <p className="text-xs text-muted mt-1">
            Create, edit and publish SEO-ready blog content for Dubai &amp; GCC.
          </p>
        </div>
      </div>

      {/* 01. Basic Information */}
      <div className="rounded-xl border border-line bg-white p-4 sm:p-5 space-y-4">
        <h4 className="text-xs font-bold uppercase tracking-[0.15em] text-brand-mid">
          01. Basic Information
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-medium text-ink">
              Blog Title <span className="text-brand">*</span>
            </label>
            <input
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              placeholder="Enter blog title"
              className={inputCls}
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-ink">
              URL Slug <span className="text-brand">*</span>
            </label>
            <input
              name="slug"
              value={formData.slug}
              onChange={handleChange}
              required
              placeholder="e.g. best-digital-marketing-agency-dubai"
              className={inputCls}
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-medium text-ink">
            Short Description / Excerpt <span className="text-brand">*</span>
          </label>
          <textarea
            name="excerpt"
            value={formData.excerpt}
            onChange={handleChange}
            required
            rows={2}
            placeholder="Write a concise summary of the article..."
            className={`${inputCls} resize-none`}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-medium text-ink">Category</label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className={inputCls}
            >
              <option value="">Select category</option>
              {BLOG_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-ink">Author</label>
            <input
              name="author"
              value={formData.author}
              onChange={handleChange}
              placeholder="Author name"
              className={inputCls}
            />
          </div>
        </div>
      </div>

      {/* 02. Featured Image */}
      <div className="rounded-xl border border-line bg-white p-4 sm:p-5 space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-[0.15em] text-brand-mid">
          02. Featured Image
        </h4>

        <div className="rounded-xl border-2 border-dashed border-line bg-mist/40 p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {formData.image ? (
              <img
                src={formData.image}
                alt={formData.imageAlt || "Blog cover preview"}
                className="w-28 h-16 rounded-lg object-cover border border-line bg-white shrink-0"
              />
            ) : (
              <div className="w-28 h-16 rounded-lg bg-brand-tint flex items-center justify-center text-brand shrink-0">
                <Upload className="w-5 h-5" />
              </div>
            )}
            <div>
              <p className="text-sm font-semibold text-ink">Upload Blog Cover Image</p>
              <p className="text-xs text-muted mt-0.5">Recommended: 1200 × 630 px · WebP</p>
            </div>
          </div>

          <div>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => handleImageUpload(e, "image")}
              className="hidden"
              id="blog-cover-upload"
            />
            <label
              htmlFor="blog-cover-upload"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-ink hover:bg-brand text-white text-xs font-semibold cursor-pointer transition-colors"
            >
              {uploadingImage ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
              {uploadingImage ? "Uploading..." : "Upload Image"}
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
          <input
            name="image"
            value={formData.image}
            onChange={handleChange}
            placeholder="Or paste cover image URL..."
            className="w-full bg-mist/40 border border-line text-ink rounded-lg px-3.5 py-2 text-xs focus:outline-none focus:border-brand"
          />
          <input
            name="imageAlt"
            value={formData.imageAlt}
            onChange={handleChange}
            placeholder="Image alt text (for SEO)"
            className="w-full bg-mist/40 border border-line text-ink rounded-lg px-3.5 py-2 text-xs focus:outline-none focus:border-brand"
          />
        </div>
      </div>

      {/* 03. Blog Content */}
      <div className="rounded-xl border border-line bg-white p-4 sm:p-5 space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-[0.15em] text-brand-mid">
          03. Blog Content
        </h4>
        <BlogRichEditor
          value={formData.content || ""}
          onChange={(html) => setFormData((prev) => ({ ...prev, content: html }))}
        />
      </div>

      {/* 03B. Arabic Translation (Optional) */}
      <div className="rounded-xl border border-line bg-white p-4 sm:p-5 space-y-4">
        <button
          type="button"
          onClick={() => setShowArabic((v) => !v)}
          className="flex w-full items-center justify-between text-left"
        >
          <div>
            <h4 className="text-xs font-bold uppercase tracking-[0.15em] text-brand-mid">
              Arabic Translation (العربية) — Optional
            </h4>
            <p className="text-xs text-muted mt-0.5">
              Displayed automatically when visitors switch the site language to Arabic (/ar).
            </p>
          </div>
          {showArabic ? <ChevronUp className="w-4 h-4 text-brand-mid" /> : <ChevronDown className="w-4 h-4 text-brand-mid" />}
        </button>

        {showArabic && (
          <div className="space-y-4 border-t border-line pt-4" dir="rtl">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-medium text-ink">العنوان (Arabic Title)</label>
                <input
                  name="titleAr"
                  value={formData.titleAr}
                  onChange={handleChange}
                  placeholder="أدخل عنوان المقال بالعربية"
                  className={inputCls}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-ink">التصنيف (Arabic Category)</label>
                <input
                  name="categoryAr"
                  value={formData.categoryAr}
                  onChange={handleChange}
                  placeholder="مثال: التسويق الرقمي"
                  className={inputCls}
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-ink">الملخص (Arabic Excerpt)</label>
              <textarea
                name="excerptAr"
                value={formData.excerptAr}
                onChange={handleChange}
                rows={2}
                placeholder="ملخص قصير للمقال..."
                className={`${inputCls} resize-none`}
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-ink">المحتوى (Arabic Content)</label>
              <BlogRichEditor
                value={formData.contentAr || ""}
                onChange={(html) => setFormData((prev) => ({ ...prev, contentAr: html }))}
              />
            </div>
          </div>
        )}
      </div>

      {/* 04. SEO Settings */}
      <div className="rounded-xl border border-line bg-white p-4 sm:p-5 space-y-4">
        <h4 className="text-xs font-bold uppercase tracking-[0.15em] text-brand-mid">
          04. SEO Settings
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-medium text-ink flex justify-between">
              <span>SEO Title</span>
              <span className="text-muted">{(formData.seoTitle || "").length}/60</span>
            </label>
            <input
              name="seoTitle"
              value={formData.seoTitle}
              onChange={handleChange}
              placeholder="Custom SEO title"
              className={inputCls}
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-ink">Focus Keyword</label>
            <input
              name="focusKeyword"
              value={formData.focusKeyword}
              onChange={handleChange}
              placeholder="Primary keyword"
              className={inputCls}
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-medium text-ink flex justify-between">
            <span>Meta Description</span>
            <span className="text-muted">{(formData.metaDescription || "").length}/160</span>
          </label>
          <textarea
            name="metaDescription"
            value={formData.metaDescription}
            onChange={handleChange}
            rows={2}
            placeholder="Meta description for search engines..."
            className={`${inputCls} resize-none`}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-medium text-ink">Secondary Keywords</label>
            <input
              name="secondaryKeywords"
              value={formData.secondaryKeywords}
              onChange={handleChange}
              placeholder="keyword 1, keyword 2, ..."
              className={inputCls}
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-ink">Canonical URL</label>
            <input
              name="canonicalUrl"
              value={formData.canonicalUrl}
              onChange={handleChange}
              placeholder="https://revoqtechnologies.com/blog/..."
              className={inputCls}
            />
          </div>
        </div>

        {/* Collapsible Advanced Links & Schema */}
        <div className="border-t border-line pt-3">
          <button
            type="button"
            onClick={() => setShowAdvancedSeo((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-mid hover:text-brand"
          >
            {showAdvancedSeo ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            Advanced Links, Tags &amp; Schema
          </button>

          {showAdvancedSeo && (
            <div className="mt-3 space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs text-muted">Tags (comma-separated)</label>
                  <input
                    name="tags"
                    value={formData.tags}
                    onChange={handleChange}
                    placeholder="seo, dubai, web development"
                    className="w-full bg-mist/40 border border-line text-ink rounded-lg px-3 py-1.5 text-xs focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-muted">OG Image URL</label>
                  <input
                    name="ogImage"
                    value={formData.ogImage}
                    onChange={handleChange}
                    placeholder="Defaults to cover image"
                    className="w-full bg-mist/40 border border-line text-ink rounded-lg px-3 py-1.5 text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs text-muted">Internal Links (Label | /path)</label>
                  <textarea
                    name="internalLinksText"
                    value={formData.internalLinksText}
                    onChange={handleChange}
                    rows={2}
                    placeholder="Digital Marketing | /service/digital-marketing"
                    className="w-full bg-mist/40 border border-line text-ink rounded-lg px-3 py-1.5 text-xs focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-muted">External Links (Label | https://...)</label>
                  <textarea
                    name="externalLinksText"
                    value={formData.externalLinksText}
                    onChange={handleChange}
                    rows={2}
                    placeholder="Google Search Central | https://developers.google.com/search"
                    className="w-full bg-mist/40 border border-line text-ink rounded-lg px-3 py-1.5 text-xs focus:outline-none"
                  />
                </div>
              </div>

              {availableRelatedBlogs.length > 0 && (
                <div className="space-y-1">
                  <label className="text-xs text-muted">Related Blogs</label>
                  <div className="max-h-28 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-1.5 p-2 rounded-lg bg-mist/40 border border-line">
                    {availableRelatedBlogs.map((b) => {
                      const checked = (formData.relatedBlogSlugs || []).includes(b.slug);
                      return (
                        <label
                          key={b._id}
                          className="flex items-center gap-2 text-xs text-ink cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) => {
                              const current = formData.relatedBlogSlugs || [];
                              const next = e.target.checked
                                ? [...current, b.slug]
                                : current.filter((s) => s !== b.slug);
                              setFormData((prev) => ({ ...prev, relatedBlogSlugs: next }));
                            }}
                          />
                          <span className="truncate">{b.title}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-4 pt-1">
                <label className="flex items-center gap-2 text-xs text-ink cursor-pointer">
                  <input
                    type="checkbox"
                    checked={!!formData.includeInSitemap}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, includeInSitemap: e.target.checked }))
                    }
                  />
                  <span>Include in XML Sitemap</span>
                </label>
                <label className="flex items-center gap-2 text-xs text-ink cursor-pointer">
                  <input
                    type="checkbox"
                    checked={!!formData.enableArticleSchema}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, enableArticleSchema: e.target.checked }))
                    }
                  />
                  <span>Enable Article JSON-LD Schema</span>
                </label>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 05. Publishing Settings */}
      <div className="rounded-xl border border-line bg-white p-4 sm:p-5 space-y-4">
        <h4 className="text-xs font-bold uppercase tracking-[0.15em] text-brand-mid">
          05. Publishing Settings
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-medium text-ink">Status</label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              className={inputCls}
            >
              <option value="Draft">Draft</option>
              <option value="Published">Published</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-ink">Publish Date</label>
            <input
              type="date"
              name="publishDate"
              value={formData.publishDate}
              onChange={handleChange}
              className={inputCls}
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-6 pt-1">
          <label className="flex items-center gap-2 text-sm text-ink cursor-pointer">
            <input
              type="checkbox"
              checked={formData.showOnHomepage !== false}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, showOnHomepage: e.target.checked }))
              }
              className="accent-brand"
            />
            <span>Show on homepage</span>
          </label>

          <label className="flex items-center gap-2 text-sm text-ink cursor-pointer">
            <input
              type="checkbox"
              checked={!!formData.isFeatured}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, isFeatured: e.target.checked }))
              }
              className="accent-brand"
            />
            <span>Mark as featured blog</span>
          </label>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="flex flex-col sm:flex-row gap-3 pt-2">
        <button
          type="button"
          onClick={onClose}
          className="px-5 py-2.5 rounded-full border border-line text-muted hover:bg-mist transition-colors text-sm font-medium"
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={isLoading}
          onClick={() => onSubmitWithStatus("Draft")}
          className="flex-1 px-5 py-2.5 rounded-full border border-brand/30 bg-mist hover:bg-brand-tint text-brand font-semibold text-sm transition-colors flex items-center justify-center gap-2"
        >
          {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save Draft"}
        </button>
        <button
          type="button"
          disabled={isLoading}
          onClick={() => onSubmitWithStatus("Published")}
          className="flex-1 px-5 py-2.5 rounded-full bg-ink hover:bg-brand text-white font-bold text-sm transition-colors flex items-center justify-center gap-2"
        >
          {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Publish Blog"}
        </button>
      </div>
    </div>
  );
};


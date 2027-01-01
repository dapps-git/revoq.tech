const mongoose = require('mongoose');

const linkItemSchema = new mongoose.Schema(
  {
    label: { type: String },
    url: { type: String },
  },
  { _id: false }
);

const blogSchema = mongoose.Schema(
  {
    title: { type: String, required: true },
    titleAr: { type: String },
    slug: { type: String, required: true, unique: true },
    excerpt: { type: String },
    excerptAr: { type: String },
    content: { type: String, required: true },
    contentAr: { type: String },
    image: { type: String },
    author: { type: String, default: 'Admin' },
    category: { type: String },
    categoryAr: { type: String },
    tags: [String],

    // Publishing Settings
    status: { type: String, default: 'Published' },
    publishDate: { type: String },
    showOnHomepage: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },

    // Optional SEO & Publishing Fields
    seoTitle: { type: String },
    metaDescription: { type: String },
    focusKeyword: { type: String },
    secondaryKeywords: [String],
    imageAlt: { type: String },
    canonicalUrl: { type: String },
    ogImage: { type: String },
    internalLinks: [linkItemSchema],
    externalLinks: [linkItemSchema],
    relatedBlogSlugs: [String],
    includeInSitemap: { type: Boolean, default: true },
    enableArticleSchema: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Blog', blogSchema);

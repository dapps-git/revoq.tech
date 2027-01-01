const mongoose = require('mongoose');

const serviceSchema = mongoose.Schema(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    desc: { type: String, required: true },
    icon: { type: String }, // Store icon name or SVG path
    detailedContent: { type: String },
    image: { type: String },
    contentSections: [
      {
        heading: { type: String },
        body: { type: String },
        image: { type: String },
      },
    ],
    parentService: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Service',
      default: null,
    },
    seoTitle: { type: String },
    metaDescription: { type: String },
    faqs: [
      {
        q: { type: String },
        a: { type: String },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Service', serviceSchema);

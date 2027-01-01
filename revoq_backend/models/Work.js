const mongoose = require('mongoose');

const workSchema = mongoose.Schema(
  {
    title: { type: String, required: true },
    category: { type: String, required: true },
    image: { type: String, required: true },
    mobileImage: { type: String },
    laptopImage: { type: String },
    mockups: [{ type: String }],
    link: { type: String },
    description: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Work', workSchema);

const mongoose = require('mongoose');

const testimonialSchema = mongoose.Schema(
  {
    name: { type: String, required: true },
    role: { type: String, required: true },
    company: { type: String, required: true },
    quote: { type: String, required: true },
    image: { type: String },
    rating: { type: Number, default: 5, min: 1, max: 5 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Testimonial', testimonialSchema);

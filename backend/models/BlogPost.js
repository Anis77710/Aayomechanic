const mongoose = require('mongoose');

const blogPostSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  excerpt: { type: String, required: true, trim: true },
  content: { type: String, required: true },
  coverImage: { type: String, default: '' },
  category: {
    type: String,
    enum: ['Tips & Tricks', 'Maintenance', 'News', 'Reviews', 'Emergency Guide', 'General'],
    default: 'General',
  },
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  authorName: { type: String, required: true },
  published: { type: Boolean, default: true },
  views: { type: Number, default: 0 },
  tags: [{ type: String, trim: true, lowercase: true }],
}, { timestamps: true });

blogPostSchema.index({ title: 'text', content: 'text', tags: 'text' });

module.exports = mongoose.model('BlogPost', blogPostSchema);

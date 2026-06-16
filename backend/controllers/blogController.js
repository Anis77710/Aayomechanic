const BlogPost = require('../models/BlogPost');

// Get all published posts
exports.getPosts = async (req, res, next) => {
  try {
    const { limit = 20, category, search } = req.query;
    const query = { published: true };
    if (category) query.category = category;
    if (search) query.$text = { $search: search };

    const posts = await BlogPost.find(query)
      .select('-content')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));

    res.json({ success: true, posts });
  } catch (err) { next(err); }
};

// Get single post
exports.getPost = async (req, res, next) => {
  try {
    const post = await BlogPost.findById(req.params.id);
    if (!post || !post.published) return res.status(404).json({ success: false, message: 'Post not found' });
    post.views += 1;
    await post.save();
    res.json({ success: true, post });
  } catch (err) { next(err); }
};

// Create post (admin only)
exports.createPost = async (req, res, next) => {
  try {
    const { title, excerpt, content, category, tags } = req.body;
    if (!title || !excerpt || !content) return res.status(400).json({ success: false, message: 'Title, excerpt and content are required' });

    let coverImage = '';
    if (req.file) coverImage = req.file.path;

    const post = await BlogPost.create({
      title, excerpt, content, category, coverImage,
      tags: tags ? (Array.isArray(tags) ? tags : tags.split(',').map(t => t.trim())) : [],
      author: req.user._id,
      authorName: req.user.name,
    });

    res.status(201).json({ success: true, post });
  } catch (err) { next(err); }
};

// Update post (admin only)
exports.updatePost = async (req, res, next) => {
  try {
    const post = await BlogPost.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: 'Post not found' });

    const { title, excerpt, content, category, tags, published } = req.body;
    if (title) post.title = title;
    if (excerpt) post.excerpt = excerpt;
    if (content) post.content = content;
    if (category) post.category = category;
    if (published !== undefined) post.published = published === 'true' || published === true;
    if (tags) post.tags = Array.isArray(tags) ? tags : tags.split(',').map(t => t.trim());
    if (req.file) post.coverImage = req.file.path;

    await post.save();
    res.json({ success: true, post });
  } catch (err) { next(err); }
};

// Delete post (admin only)
exports.deletePost = async (req, res, next) => {
  try {
    const post = await BlogPost.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: 'Post not found' });
    await post.deleteOne();
    res.json({ success: true, message: 'Post deleted' });
  } catch (err) { next(err); }
};

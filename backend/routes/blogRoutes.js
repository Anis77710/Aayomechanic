const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { upload } = require('../config/cloudinary');
const { getPosts, getPost, createPost, updatePost, deletePost } = require('../controllers/blogController');

// Public
router.get('/', getPosts);
router.get('/:id', getPost);

// Admin only
router.post('/', protect, authorize('admin'), upload.single('coverImage'), createPost);
router.put('/:id', protect, authorize('admin'), upload.single('coverImage'), updatePost);
router.delete('/:id', protect, authorize('admin'), deletePost);

module.exports = router;

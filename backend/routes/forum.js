const express = require('express');
const router = express.Router();
const ForumPost = require('../models/ForumPost');
const jwt = require('jsonwebtoken');

// Middleware to verify token (optional for some routes)
const verifyToken = (req, res, next) => {
    const token = req.header('x-auth-token');
    if (!token) {
        req.user = null;
        return next();
    }
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
        req.user = decoded.user;
        next();
    } catch (err) {
        req.user = null;
        next();
    }
};

// @route   GET /api/forum
// @desc    Get all forum posts
// @access  Public
router.get('/', async (req, res) => {
    try {
        const { category, search, sort } = req.query;
        let query = {};

        if (category && category !== 'All') {
            query.category = category;
        }

        if (search) {
            query.$or = [
                { title: { $regex: search, $options: 'i' } },
                { content: { $regex: search, $options: 'i' } },
                { tags: { $in: [new RegExp(search, 'i')] } }
            ];
        }

        let sortOption = { createdAt: -1 };
        if (sort === 'popular') {
            sortOption = { views: -1 };
        } else if (sort === 'most-liked') {
            sortOption = { likes: -1 };
        } else if (sort === 'most-commented') {
            sortOption = { 'comments.length': -1 };
        }

        // Get pinned posts first, then regular posts
        const pinnedPosts = await ForumPost.find({ ...query, isPinned: true }).sort(sortOption);
        const regularPosts = await ForumPost.find({ ...query, isPinned: false }).sort(sortOption);

        res.json([...pinnedPosts, ...regularPosts]);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET /api/forum/stats
// @desc    Get forum statistics
// @access  Public
router.get('/stats', async (req, res) => {
    try {
        const totalPosts = await ForumPost.countDocuments();
        const totalComments = await ForumPost.aggregate([
            { $project: { commentCount: { $size: '$comments' } } },
            { $group: { _id: null, total: { $sum: '$commentCount' } } }
        ]);
        const categoryDistribution = await ForumPost.aggregate([
            { $group: { _id: '$category', count: { $sum: 1 } } },
            { $sort: { count: -1 } }
        ]);
        const recentActivity = await ForumPost.find()
            .sort({ updatedAt: -1 })
            .limit(5)
            .select('title author updatedAt');

        res.json({
            totalPosts,
            totalComments: totalComments[0]?.total || 0,
            categoryDistribution,
            recentActivity
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   POST /api/forum
// @desc    Create a new forum post
// @access  Public (with optional auth)
router.post('/', verifyToken, async (req, res) => {
    try {
        const { title, content, category, tags, author } = req.body;

        const newPost = new ForumPost({
            title,
            content,
            author: author || 'Anonymous',
            authorId: req.user?.id || null,
            category: category || 'General Discussion',
            tags: tags || []
        });

        const post = await newPost.save();
        res.json(post);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET /api/forum/:id
// @desc    Get forum post by ID
// @access  Public
router.get('/:id', async (req, res) => {
    try {
        const post = await ForumPost.findById(req.params.id);
        if (!post) {
            return res.status(404).json({ msg: 'Post not found' });
        }

        // Increment view count
        post.views += 1;
        await post.save();

        res.json(post);
    } catch (err) {
        console.error(err.message);
        if (err.kind === 'ObjectId') {
            return res.status(404).json({ msg: 'Post not found' });
        }
        res.status(500).send('Server Error');
    }
});

// @route   POST /api/forum/:id/comments
// @desc    Add comment to a post
// @access  Public
router.post('/:id/comments', verifyToken, async (req, res) => {
    try {
        const post = await ForumPost.findById(req.params.id);
        if (!post) {
            return res.status(404).json({ msg: 'Post not found' });
        }

        const { content, author } = req.body;
        const newComment = {
            author: author || 'Anonymous',
            authorId: req.user?.id || null,
            content,
            createdAt: new Date()
        };

        post.comments.push(newComment);
        post.updatedAt = new Date();
        await post.save();

        res.json(post);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   PUT /api/forum/:id/like
// @desc    Like a post
// @access  Public
router.put('/:id/like', async (req, res) => {
    try {
        const post = await ForumPost.findById(req.params.id);
        if (!post) {
            return res.status(404).json({ msg: 'Post not found' });
        }

        post.likes += 1;
        await post.save();

        res.json({ likes: post.likes });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   PUT /api/forum/:id
// @desc    Update a post
// @access  Private
router.put('/:id', verifyToken, async (req, res) => {
    try {
        const post = await ForumPost.findById(req.params.id);
        if (!post) {
            return res.status(404).json({ msg: 'Post not found' });
        }

        const { title, content, category, tags, isResolved } = req.body;

        if (title) post.title = title;
        if (content) post.content = content;
        if (category) post.category = category;
        if (tags) post.tags = tags;
        if (isResolved !== undefined) post.isResolved = isResolved;
        post.updatedAt = new Date();

        await post.save();
        res.json(post);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   DELETE /api/forum/:id
// @desc    Delete a post
// @access  Private
router.delete('/:id', verifyToken, async (req, res) => {
    try {
        const post = await ForumPost.findById(req.params.id);
        if (!post) {
            return res.status(404).json({ msg: 'Post not found' });
        }

        await post.deleteOne();
        res.json({ msg: 'Post removed' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;

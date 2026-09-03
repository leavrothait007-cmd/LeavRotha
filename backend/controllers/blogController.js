const Blog = require('../models/blogModel');

// ទាញយក Blog ទាំងអស់
exports.getAllBlogs = async (req, res) => {
    try {
        const blogs = await Blog.getAll();
        res.json(blogs);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// បង្កើត Blog ថ្មី
exports.createBlog = async (req, res) => {
    try {
        const { title, slug, category, content, author_name } = req.body;
        const thumbnail = req.file ? req.file.filename : null;

        await Blog.create({ title, slug, category, thumbnail, content, author_name });
        res.status(201).json({ message: 'Blog បានបង្កើតដោយជោគជ័យ!' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// លុប Blog
exports.deleteBlog = async (req, res) => {
    try {
        await Blog.delete(req.params.id);
        res.json({ message: 'លុប Blog បានជោគជ័យ!' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
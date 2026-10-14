const db = require('../config/db');

const Blog = {
  getAll: async () => {
    const [rows] =    await db.promise().query('SELECT * FROM pages_Blog ORDER BY created_at DESC');
    return rows;
  },

  create: async (data) => {
    const { title, slug, category, thumbnail, content, author_name } = data;
    const sql = `INSERT INTO pages_Blog (title, slug, category, thumbnail, content, author_name) VALUES (?, ?, ?, ?, ?, ?)`;
    const [result] =    await db.promise().query(sql, [title, slug, category, thumbnail, content, author_name]);
    return result;
  },

  delete: async (id) => {
    const [result] =    await db.promise().query('DELETE FROM pages_Blog WHERE id = ?', [id]);
    return result;
  }
};

module.exports = Blog;
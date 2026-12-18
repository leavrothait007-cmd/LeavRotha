const db = require('../config/db');

const Career = {

  // GET ALL CAREERS
  getAll: (callback) => {
    const sql = `
      SELECT
        id,
        title,
        department,
        description,
        salary_range,
        poster_image,
        created_at
      FROM careers
      ORDER BY id DESC
    `;

    db.query(sql, callback);
  },

  // GET CAREER BY ID
  getById: (id, callback) => {
    const sql = `
      SELECT *
      FROM careers
      WHERE id = ?
      LIMIT 1
    `;

    db.query(sql, [id], callback);
  },

  // CREATE CAREER
  create: (data, callback) => {
    const sql = `
      INSERT INTO careers
      (
        title,
        department,
        description,
        salary_range,
        poster_image
      )
      VALUES (?, ?, ?, ?, ?)
    `;

    const values = [
      data.title,
      data.department,
      data.description,
      data.salary_range || null,
      data.poster_image || null
    ];

    db.query(sql, values, callback);
  },

  // UPDATE CAREER
  update: (id, data, callback) => {
    const sql = `
      UPDATE careers
      SET
        title = ?,
        department = ?,
        description = ?,
        salary_range = ?,
        poster_image = COALESCE(?, poster_image)
      WHERE id = ?
    `;

    const values = [
      data.title,
      data.department,
      data.description,
      data.salary_range || null,
      data.poster_image || null,
      id
    ];

    db.query(sql, values, callback);
  },

  // DELETE CAREER
  delete: (id, callback) => {
    const sql = `
      DELETE FROM careers
      WHERE id = ?
    `;

    db.query(sql, [id], callback);
  }

};

module.exports = Career;
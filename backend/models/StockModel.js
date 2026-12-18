// backend/models/StockModel.js
// ប្រើ config/dbPool.js (mysql2/promise pool) ព្រោះ db.js ចាស់ជា callback connection
const db = require('../config/dbPool');

const httpError = (status, message) => {
  const err = new Error(message);
  err.status = status;
  return err;
};

// ស្តុកនៅសល់ = ចូល - ចេញ
const balanceOf = async (conn, productId) => {
  const [rows] = await conn.query(
    `SELECT CAST(COALESCE(SUM(CASE WHEN movement_type='IN' THEN quantity ELSE -quantity END), 0) AS SIGNED) AS balance
     FROM stock_movements WHERE product_id = ?`,
    [productId]
  );
  return Number(rows[0].balance);
};

// ដំណើរការក្នុង transaction ហើយ lock ជួរផលិតផលដើម្បីការពារការកត់ត្រាជាន់គ្នា
const withTransaction = async (productIds, work) => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const ids = [...new Set(productIds.filter(Boolean))].sort((a, b) => a - b);
    for (const id of ids) {
      const [rows] = await conn.query('SELECT id FROM stock_products WHERE id = ? FOR UPDATE', [id]);
      if (rows.length === 0) throw httpError(404, 'រកមិនឃើញផលិតផល');
    }
    const result = await work(conn);
    // ពិនិត្យថាស្តុកមិនអវិជ្ជមាន
    for (const id of ids) {
      const bal = await balanceOf(conn, id);
      if (bal < 0) throw httpError(400, `ស្តុកមិនគ្រប់ (នឹងអវិជ្ជមាន ${bal})`);
    }
    await conn.commit();
    return result;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
};

const StockModel = {
  // ===== ផលិតផល =====
  async getProducts() {
    const [rows] = await db.query(
      `SELECT p.id, p.name, p.type, p.category, p.price, p.image_url,
              CAST(COALESCE(SUM(CASE WHEN m.movement_type='IN'  THEN m.quantity END), 0) AS SIGNED) AS total_in,
              CAST(COALESCE(SUM(CASE WHEN m.movement_type='OUT' THEN m.quantity END), 0) AS SIGNED) AS total_out
       FROM stock_products p
       LEFT JOIN stock_movements m ON m.product_id = p.id
       GROUP BY p.id
       ORDER BY p.type, p.id`
    );
    return rows.map((r) => ({
      ...r,
      price: Number(r.price),
      total_in: Number(r.total_in),
      total_out: Number(r.total_out),
    }));
  },

  async createProduct({ name, type, category, price, image_url }) {
    const [res] = await db.query(
      'INSERT INTO stock_products (name, type, category, price, image_url) VALUES (?,?,?,?,?)',
      [name, type, category || null, price, image_url || null]
    );
    return res.insertId;
  },

  async updateProduct(id, { name, type, category, price, image_url }) {
    // image_url = undefined => រក្សារូបចាស់
    const [res] = await db.query(
      `UPDATE stock_products
       SET name = ?, type = ?, category = ?, price = ?, image_url = COALESCE(?, image_url)
       WHERE id = ?`,
      [name, type, category || null, price, image_url ?? null, id]
    );
    if (res.affectedRows === 0) throw httpError(404, 'រកមិនឃើញផលិតផល');
  },

  async deleteProduct(id) {
    try {
      const [res] = await db.query('DELETE FROM stock_products WHERE id = ?', [id]);
      if (res.affectedRows === 0) throw httpError(404, 'រកមិនឃើញផលិតផល');
    } catch (err) {
      if (err.code === 'ER_ROW_IS_REFERENCED_2') {
        throw httpError(400, 'មិនអាចលុបបានទេ ព្រោះផលិតផលនេះមានកំណត់ត្រា ចូល/ចេញ រួចហើយ');
      }
      throw err;
    }
  },

  // ===== ចូល / ចេញ =====
  async getMovements(productId) {
    const params = [];
    let where = '';
    if (productId) {
      where = 'WHERE m.product_id = ?';
      params.push(productId);
    }
    const [rows] = await db.query(
      `SELECT m.id, m.product_id, p.name AS product_name, m.movement_type, m.quantity,
              DATE_FORMAT(m.movement_date, '%Y-%m-%d') AS movement_date, m.note
       FROM stock_movements m
       JOIN stock_products p ON p.id = m.product_id
       ${where}
       ORDER BY m.movement_date DESC, m.id DESC`,
      params
    );
    return rows;
  },

  async createMovement({ product_id, movement_type, quantity, movement_date, note, created_by }) {
    return withTransaction([product_id], async (conn) => {
      const [res] = await conn.query(
        `INSERT INTO stock_movements (product_id, movement_type, quantity, movement_date, note, created_by)
         VALUES (?,?,?,?,?,?)`,
        [product_id, movement_type, quantity, movement_date, note || null, created_by || null]
      );
      return res.insertId;
    });
  },

  async updateMovement(id, { product_id, movement_type, quantity, movement_date, note }) {
    const [old] = await db.query('SELECT product_id FROM stock_movements WHERE id = ?', [id]);
    if (old.length === 0) throw httpError(404, 'រកមិនឃើញកំណត់ត្រា');
    return withTransaction([old[0].product_id, product_id], async (conn) => {
      await conn.query(
        `UPDATE stock_movements
         SET product_id = ?, movement_type = ?, quantity = ?, movement_date = ?, note = ?
         WHERE id = ?`,
        [product_id, movement_type, quantity, movement_date, note || null, id]
      );
    });
  },

  async deleteMovement(id) {
    const [old] = await db.query('SELECT product_id FROM stock_movements WHERE id = ?', [id]);
    if (old.length === 0) throw httpError(404, 'រកមិនឃើញកំណត់ត្រា');
    return withTransaction([old[0].product_id], async (conn) => {
      await conn.query('DELETE FROM stock_movements WHERE id = ?', [id]);
    });
  },
};

module.exports = StockModel;
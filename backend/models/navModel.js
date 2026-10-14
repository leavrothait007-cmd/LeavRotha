const db = require('../config/db');

const Nav = {
  // ទាញយកមឺនុយទាំងអស់ (រៀបចំជា Tree Structure សម្រាប់ Main Menu និង Sub Menu)
  getNavTree: async () => {
    const [rows] =    await db.promise().query('SELECT * FROM nav_items ORDER BY `order` ASC');
    
    const map = {};
    const roots = [];

    rows.forEach(item => {
      map[item.id] = { ...item, subMenus: [] };
    });

    rows.forEach(item => {
      if (item.parent_id && item.parent_id !== 0) {
        if (map[item.parent_id]) {
          map[item.parent_id].subMenus.push(map[item.id]);
        }
      } else {
        roots.push(map[item.id]);
      }
    });

    return roots;
  },

  // បន្ថែមមឺនុយថ្មី
  create: async (data) => {
    const { name, link, order, parent_id } = data;
    const sql = `INSERT INTO nav_items (name, link, \`order\`, parent_id) VALUES (?, ?, ?, ?)`;
    const [result] =    await db.promise().query(sql, [name, link, order || 0, parent_id === '' || parent_id === null ? null : parent_id]);
    return result;
  },

  // កែប្រែមឺនុយ
  update: async (id, data) => {
    const { name, link, order, parent_id } = data;
    const sql = `UPDATE nav_items SET name = ?, link = ?, \`order\` = ?, parent_id = ? WHERE id = ?`;
    const [result] =    await db.promise().query(sql, [name, link, order || 0, parent_id === '' || parent_id === null ? null : parent_id, id]);
    return result;
  },

  // លុបមឺនុយ
  delete: async (id) => {
    const sql = `DELETE FROM nav_items WHERE id = ?`;
    const [result] =    await db.promise().query(sql, [id]);
    return result;
  }
};

module.exports = Nav;
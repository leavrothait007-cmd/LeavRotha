const db = require('../config/db');

const Visitor = {
  getCount: async () => {
    const [rows] =    await db.promise().query('SELECT visit_count FROM site_visitors WHERE id = 1');
    return rows[0] ? rows[0].visit_count : 0;
  },

  incrementCount: async () => {
       await db.promise().query('UPDATE site_visitors SET visit_count = visit_count + 1 WHERE id = 1');
    return await Visitor.getCount();
  }
};

module.exports = Visitor;
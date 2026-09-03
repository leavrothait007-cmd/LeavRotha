const Visitor = require('../models/visitorModel');

exports.getVisitorCount = async (req, res) => {
  try {
    // ប្រើ LocalStorage ឬ Session ត្រួតពិនិត្យ ដើម្បីកុំឱ្យពេល Refresh ម្តងៗឡើងខុសប្រក្រតី (ທາງເລືອກ)
    const count = await Visitor.incrementCount();
    res.json({ visit_count: count });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
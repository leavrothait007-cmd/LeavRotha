// backend/controllers/stockController.js
const StockModel = require('../models/StockModel');

const TYPES = ['MACHINE', 'FILTER'];
const MOVE_TYPES = ['IN', 'OUT'];

const fail = (res, err) => {
  console.error('[stock]', err);
  res.status(err.status || 500).json({ message: err.status ? err.message : 'កំហុសម៉ាស៊ីនបម្រើ (server)' });
};

// ---------- validation ----------
const readProduct = (req) => {
  const name = String(req.body.name || '').trim();
  const type = String(req.body.type || '');
  const category = String(req.body.category || '').trim();
  const price = Number(req.body.price);
  if (!name) return { error: 'សូមបញ្ចូលឈ្មោះផលិតផល' };
  if (!TYPES.includes(type)) return { error: 'ប្រភេទផលិតផលមិនត្រឹមត្រូវ' };
  if (req.body.price === '' || !Number.isFinite(price) || price < 0) return { error: 'តម្លៃមិនត្រឹមត្រូវ' };
  const image_url = req.file ? req.file.filename : undefined;
  return { data: { name, type, category, price, image_url } };
};

const readMovement = (req) => {
  const product_id = Number(req.body.product_id);
  const quantity = Number(req.body.quantity);
  const { movement_type, movement_date } = req.body;
  if (!Number.isInteger(product_id) || product_id <= 0) return { error: 'សូមជ្រើសរើសផលិតផល' };
  if (!MOVE_TYPES.includes(movement_type)) return { error: 'ប្រភេទ ចូល/ចេញ មិនត្រឹមត្រូវ' };
  if (!Number.isInteger(quantity) || quantity <= 0) return { error: 'ចំនួនត្រូវជាចំនួនគត់ធំជាង 0' };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(movement_date || '')) return { error: 'កាលបរិច្ឆេទមិនត្រឹមត្រូវ' };
  return {
    data: {
      product_id,
      movement_type,
      quantity,
      movement_date,
      note: String(req.body.note || '').trim().slice(0, 255),
    },
  };
};

// ---------- ផលិតផល ----------
exports.getProducts = async (req, res) => {
  try {
    res.json(await StockModel.getProducts());
  } catch (err) {
    fail(res, err);
  }
};

exports.createProduct = async (req, res) => {
  const { data, error } = readProduct(req);
  if (error) return res.status(400).json({ message: error });
  try {
    const id = await StockModel.createProduct(data);
    res.status(201).json({ id, message: 'បានបន្ថែមផលិតផល' });
  } catch (err) {
    fail(res, err);
  }
};

exports.updateProduct = async (req, res) => {
  const { data, error } = readProduct(req);
  if (error) return res.status(400).json({ message: error });
  try {
    await StockModel.updateProduct(Number(req.params.id), data);
    res.json({ message: 'បានកែប្រែផលិតផល' });
  } catch (err) {
    fail(res, err);
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    await StockModel.deleteProduct(Number(req.params.id));
    res.json({ message: 'បានលុបផលិតផល' });
  } catch (err) {
    fail(res, err);
  }
};

// ---------- ចូល / ចេញ ----------
exports.getMovements = async (req, res) => {
  try {
    const productId = req.query.product_id ? Number(req.query.product_id) : null;
    res.json(await StockModel.getMovements(productId));
  } catch (err) {
    fail(res, err);
  }
};

exports.createMovement = async (req, res) => {
  const { data, error } = readMovement(req);
  if (error) return res.status(400).json({ message: error });
  try {
    const id = await StockModel.createMovement({ ...data, created_by: req.user?.id });
    res.status(201).json({ id, message: 'បានកត់ត្រា' });
  } catch (err) {
    fail(res, err);
  }
};

exports.updateMovement = async (req, res) => {
  const { data, error } = readMovement(req);
  if (error) return res.status(400).json({ message: error });
  try {
    await StockModel.updateMovement(Number(req.params.id), data);
    res.json({ message: 'បានកែប្រែកំណត់ត្រា' });
  } catch (err) {
    fail(res, err);
  }
};

exports.deleteMovement = async (req, res) => {
  try {
    await StockModel.deleteMovement(Number(req.params.id));
    res.json({ message: 'បានលុបកំណត់ត្រា' });
  } catch (err) {
    fail(res, err);
  }
};
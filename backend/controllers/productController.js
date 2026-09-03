const Product = require('../models/productModel');
const fs = require('fs');
const path = require('path');

// ១. ទាញយកផលិតផលទាំងអស់
exports.getAllProducts = (req, res) => {
  Product.getAll((err, results) => {
    if (err) return res.status(500).send({ message: "Error retrieving products." });
    res.json(results);
  });
};

// ២. បង្កើតផលិតផលថ្មី
exports.createProduct = (req, res) => {
  // ពិនិត្យឈ្មោះផលិតផលចាំបាច់ (Price ត្រូវបានដកចេញ ឬកំណត់តម្លៃដើម ទុកការពារកុំឱ្យទติด Error ពេល Frontend មិនបានផ្ញើ price មក)
  if (!req.body.name) {
    return res.status(400).send({ message: "Product name is required!" });
  }

  const data = {
    name: req.body.name,
    description: req.body.description || "",
    category: req.body.category || "",
    price: req.body.price ? req.body.price : 0, // កំណត់តម្លៃស្វ័យប្រវត្តិនាំយក 0 បើគ្មានការបញ្ជូន
    image_url: req.file ? req.file.filename : null 
  };

  Product.create(data, (err, result) => {
    if (err) {
      console.error("Database Error:", err);
      return res.status(500).send({ message: "Error creating product." });
    }
    res.status(201).send({ message: "Product created successfully!" });
  });
};

// ៣. កែប្រែផលិតផល
exports.updateProduct = (req, res) => {
  Product.getById(req.params.id, (err, oldProduct) => {
    if (err || !oldProduct) return res.status(404).send({ message: "Product not found." });

    const newImage = req.file ? req.file.filename : req.body.image_url;

    // ប្រសិនបើមានការ Upload រូបភាពថ្មី ហើយរូបភាពចាស់មានស្រាប់ ត្រូវលុបវាចេញពី Server
    if (req.file && oldProduct.image_url) {
      const oldImagePath = path.join(__dirname, '../uploads/', oldProduct.image_url);
      if (fs.existsSync(oldImagePath)) {
        fs.unlinkSync(oldImagePath);
      }
    }

    const data = {
      name: req.body.name || oldProduct.name,
      description: req.body.description || oldProduct.description,
      category: req.body.category || oldProduct.category,
      price: req.body.price !== undefined ? req.body.price : oldProduct.price,
      image_url: newImage
    };

    Product.update(req.params.id, data, (err, result) => {
      if (err) {
        console.error("Database Error:", err);
        return res.status(500).send({ message: "Error updating product." });
      }
      res.send({ message: "Product updated successfully!" });
    });
  });
};

// ៤. លុបផលិតផល
exports.deleteProduct = (req, res) => {
  Product.getById(req.params.id, (err, product) => {
    if (product && product.image_url) {
      const filePath = path.join(__dirname, '../uploads/', product.image_url);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    Product.delete(req.params.id, (err, result) => {
      if (err) return res.status(500).send({ message: "Error deleting product." });
      res.send({ message: "Product deleted successfully!" });
    });
  });
};
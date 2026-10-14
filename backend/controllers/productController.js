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

// ១.១ (បន្ថែមថ្មី) ទាញយកផលិតផល១ និងព័ត៌មានលម្អិតតាម ID (Product Detail Page)
exports.getProductById = (req, res) => {
  const productId = req.params.id;
  Product.getById(productId, (err, product) => {
    if (err) return res.status(500).send({ message: "Error retrieving product detail." });
    if (!product) return res.status(404).send({ message: "Product not found." });

    // Parse specifications ត្រឡប់ទៅជា JSON object វិញបើវាជា string
    if (product.specifications && typeof product.specifications === 'string') {
      try {
        product.specifications = JSON.parse(product.specifications);
      } catch (e) {
        // រក្សាទុកដដែលបើ parse មិនចេញ
      }
    }

    res.json(product);
  });
};

// ២. បង្កើតផលិតផលថ្មី (រួមទាំង Detail)
exports.createProduct = (req, res) => {
  if (!req.body.name) {
    return res.status(400).send({ message: "Product name is required!" });
  }

  const data = {
    name: req.body.name,
    category: req.body.category || "",
    price: req.body.price ? req.body.price : 0,
    full_description: req.body.description || "",
    specifications: req.body.specifications || null,
    warranty_info: req.body.warranty_info || "",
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

    const newImage = req.file ? req.file.filename : oldProduct.image_url;

    if (req.file && oldProduct.image_url) {
      const oldImagePath = path.join(__dirname, '../uploads/', oldProduct.image_url);
      if (fs.existsSync(oldImagePath)) {
        fs.unlinkSync(oldImagePath);
      }
    }

    const data = {
      name: req.body.name || oldProduct.name,
      category: req.body.category || oldProduct.category,
      price: req.body.price !== undefined ? req.body.price : oldProduct.price,
      full_description: req.body.description !== undefined ? req.body.description : oldProduct.full_description,
      specifications: req.body.specifications !== undefined ? req.body.specifications : oldProduct.specifications,
      warranty_info: req.body.warranty_info !== undefined ? req.body.warranty_info : oldProduct.warranty_info,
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
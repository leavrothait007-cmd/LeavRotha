const Filter = require('../models/FilterModel');
const fs = require('fs');
const path = require('path');

const removeImage = (filename) => {
  if (!filename) return;
  const filePath = path.join(__dirname, '../uploads/', filename);
  if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
};

// ១. ទាញយកតំរងទាំងអស់
exports.getAllFilters = (req, res) => {
  Filter.getAll((err, results) => {
    if (err) {
      console.error('Database Error:', err);
      return res.status(500).send({ message: 'Error retrieving filters.' });
    }
    res.json(results);
  });
};

// ២. ទាញយកតំរងមួយតាម ID
exports.getFilterById = (req, res) => {
  Filter.getById(req.params.id, (err, filter) => {
    if (err) {
      console.error('Database Error:', err);
      return res.status(500).send({ message: 'Error retrieving filter.' });
    }
    if (!filter) return res.status(404).send({ message: 'Filter not found.' });
    res.json(filter);
  });
};

// ៣. បង្កើតតំរងថ្មី
exports.createFilter = (req, res) => {
  if (!req.body.name) {
    return res.status(400).send({ message: 'Filter name is required!' });
  }

  const data = {
    name: req.body.name,
    origin: req.body.origin || '',
    description: req.body.description || '',
    price: req.body.price ? req.body.price : 0,
    replace_interval: req.body.replace_interval || '',
    image_url: req.file ? req.file.filename : null,
  };

  Filter.create(data, (err) => {
    if (err) {
      console.error('Database Error:', err);
      return res.status(500).send({ message: 'Error creating filter.' });
    }
    res.status(201).send({ message: 'Filter created successfully!' });
  });
};

// ៤. កែប្រែតំរង
exports.updateFilter = (req, res) => {
  Filter.getById(req.params.id, (err, oldFilter) => {
    if (err || !oldFilter) return res.status(404).send({ message: 'Filter not found.' });

    // បើមានរូបថ្មី លុបរូបចាស់
    if (req.file) removeImage(oldFilter.image_url);

    const data = {
      name: req.body.name || oldFilter.name,
      origin: req.body.origin !== undefined ? req.body.origin : oldFilter.origin,
      description: req.body.description !== undefined ? req.body.description : oldFilter.description,
      price: req.body.price !== undefined && req.body.price !== '' ? req.body.price : oldFilter.price,
      replace_interval:
        req.body.replace_interval !== undefined ? req.body.replace_interval : oldFilter.replace_interval,
      image_url: req.file ? req.file.filename : oldFilter.image_url,
    };

    Filter.update(req.params.id, data, (err2) => {
      if (err2) {
        console.error('Database Error:', err2);
        return res.status(500).send({ message: 'Error updating filter.' });
      }
      res.send({ message: 'Filter updated successfully!' });
    });
  });
};

// ៥. លុបតំរង
exports.deleteFilter = (req, res) => {
  Filter.getById(req.params.id, (err, filter) => {
    if (filter) removeImage(filter.image_url);

    Filter.delete(req.params.id, (err2) => {
      if (err2) {
        console.error('Database Error:', err2);
        return res.status(500).send({ message: 'Error deleting filter.' });
      }
      res.send({ message: 'Filter deleted successfully!' });
    });
  });
};
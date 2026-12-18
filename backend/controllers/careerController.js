
const Career = require('../models/careerModel');
const fs = require('fs');
const path = require('path');

// ======================================
// DELETE IMAGE FILE
// ======================================

const removePoster = (posterPath) => {
  if (!posterPath) return;

  const filename = path.basename(posterPath);
  const fullPath = path.join(__dirname, '..', 'uploads', filename);

  fs.unlink(fullPath, (err) => {
    if (err && err.code !== 'ENOENT') {
      console.error('Remove Poster Error:', err);
    }
  });
};

// ======================================
// CHECK VALID ID
// ======================================

const isValidId = (id) => {
  return /^[1-9]\d*$/.test(String(id));
};

// ======================================
// VALIDATE CAREER DATA
// ======================================

const validateCareer = (data) => {
  if (
    !data.title ||
    !data.department ||
    !data.description ||
    !String(data.title).trim() ||
    !String(data.department).trim() ||
    !String(data.description).trim()
  ) {
    return 'Title, department and description are required.';
  }

  return null;
};

// ======================================
// GET ALL CAREERS
// Used by Admin and Public Website
// ======================================

exports.getAllCareers = (req, res) => {
  Career.getAll((err, results) => {
    if (err) {
      console.error('Get Careers Error:', err);

      return res.status(500).json({
        success: false,
        message: 'Failed to retrieve careers.'
      });
    }

    res.status(200).json({
      success: true,
      count: results.length,
      data: results
    });
  });
};

// ======================================
// GET CAREER BY ID
// ======================================

exports.getCareerById = (req, res) => {
  const { id } = req.params;

  if (!isValidId(id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid career ID.'
    });
  }

  Career.getById(id, (err, results) => {
    if (err) {
      console.error('Get Career Error:', err);

      return res.status(500).json({
        success: false,
        message: 'Failed to retrieve career.'
      });
    }

    if (!results.length) {
      return res.status(404).json({
        success: false,
        message: 'Career not found.'
      });
    }

    res.status(200).json({
      success: true,
      data: results[0]
    });
  });
};

// ======================================
// CREATE CAREER
// ======================================

exports.createCareer = (req, res) => {
  const error = validateCareer(req.body);

  if (error) {
    if (req.file) {
      removePoster(req.file.filename);
    }

    return res.status(400).json({
      success: false,
      message: error
    });
  }

  const careerData = {
    title: String(req.body.title).trim(),
    department: String(req.body.department).trim(),
    description: String(req.body.description).trim(),

    salary_range: req.body.salary_range
      ? String(req.body.salary_range).trim()
      : null,

    poster_image: req.file
      ? `uploads/${req.file.filename}`
      : null
  };

  Career.create(careerData, (err, result) => {
    if (err) {
      console.error('Create Career Error:', err);

      if (careerData.poster_image) {
        removePoster(careerData.poster_image);
      }

      return res.status(500).json({
        success: false,
        message: 'Failed to create career.'
      });
    }

    res.status(201).json({
      success: true,
      message: 'Career created successfully!',
      id: result.insertId,
      data: careerData
    });
  });
};

// ======================================
// UPDATE CAREER
// ======================================

exports.updateCareer = (req, res) => {
  const { id } = req.params;

  if (!isValidId(id)) {
    if (req.file) removePoster(req.file.filename);

    return res.status(400).json({
      success: false,
      message: 'Invalid career ID.'
    });
  }

  const error = validateCareer(req.body);

  if (error) {
    if (req.file) removePoster(req.file.filename);

    return res.status(400).json({
      success: false,
      message: error
    });
  }

  // FIND EXISTING CAREER
  Career.getById(id, (findErr, results) => {
    if (findErr) {
      if (req.file) removePoster(req.file.filename);

      console.error('Find Career Error:', findErr);

      return res.status(500).json({
        success: false,
        message: 'Failed to find career.'
      });
    }

    if (!results || results.length === 0) {
      if (req.file) removePoster(req.file.filename);

      return res.status(404).json({
        success: false,
        message: 'Career not found.'
      });
    }

    const oldCareer = results[0];
    const oldPoster = oldCareer.poster_image || null;

    // KEEP OLD IMAGE IF NO NEW IMAGE IS UPLOADED
    const newPoster = req.file
      ? `uploads/${req.file.filename}`
      : oldPoster;

    const careerData = {
      title: String(req.body.title).trim(),
      department: String(req.body.department).trim(),
      description: String(req.body.description).trim(),

      salary_range: req.body.salary_range !== undefined
        ? (String(req.body.salary_range).trim() || null)
        : oldCareer.salary_range,

      poster_image: newPoster
    };

    Career.update(id, careerData, (err) => {
      if (err) {
        if (req.file) {
          removePoster(req.file.filename);
        }

        console.error('Update Career Error:', err);

        return res.status(500).json({
          success: false,
          message: 'Failed to update career.'
        });
      }

      // DELETE OLD POSTER ONLY AFTER SUCCESSFUL UPDATE
      if (req.file && oldPoster) {
        removePoster(oldPoster);
      }

      res.status(200).json({
        success: true,
        message: 'Career updated successfully!',
        data: {
          id,
          ...careerData
        }
      });
    });
  });
};

// ======================================
// DELETE CAREER
// ======================================

exports.deleteCareer = (req, res) => {
  const { id } = req.params;

  if (!isValidId(id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid career ID.'
    });
  }

  Career.getById(id, (findErr, results) => {
    if (findErr) {
      console.error('Find Career Error:', findErr);

      return res.status(500).json({
        success: false,
        message: 'Failed to find career.'
      });
    }

    if (!results || results.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Career not found.'
      });
    }

    const posterImage = results[0].poster_image;

    Career.delete(id, (err) => {
      if (err) {
        console.error('Delete Career Error:', err);

        return res.status(500).json({
          success: false,
          message: 'Failed to delete career.'
        });
      }

      if (posterImage) {
        removePoster(posterImage);
      }

      res.status(200).json({
        success: true,
        message: 'Career deleted successfully!'
      });
    });
  });
};

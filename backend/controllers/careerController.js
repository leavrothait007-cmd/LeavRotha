const Career = require('../models/careerModel');
exports.getAllCareers = (req, res) => {
  Career.getAll((err, results) => {
    if (err) return res.status(500).send(err);
    res.json(results);
  });
};
exports.createCareer = (req, res) => {
  Career.create(req.body, (err, result) => {
    if (err) return res.status(500).send(err);
    res.status(201).send({ message: "Created!" });
  });
};
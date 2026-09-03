const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
  const token = req.headers['authorization'];

  if (!token) {
    return res.status(403).json({ message: "No token provided!" });
  }

  jwt.verify(token, 'YOUR_SECRET_KEY', (err, decoded) => {
    if (err) return res.status(401).json({ message: "Unauthorized!" });
    req.userId = decoded.id; // រក្សាទុក userId ដើម្បីប្រើប្រាស់បន្ត
    next(); // អនុញ្ញាតឱ្យដំណើរការទៅមុខទៀត
  });
};

module.exports = verifyToken;
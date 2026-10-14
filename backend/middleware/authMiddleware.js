const jwt = require('jsonwebtoken');

// ១. ពិនិត្យថា Login ហើយឬនៅ (dedode token)
const verifyToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // ទទួល "Bearer xxxxx"

  if (!token) {
    return res.status(403).json({ message: "No token provided!" });
  }

  jwt.verify(token, 'YOUR_SECRET_KEY', (err, decoded) => {
    if (err) return res.status(401).json({ message: "Unauthorized!" });

    req.userId = decoded.id;
    req.userRole = decoded.role;   // 👈 សំខាន់៖ រក្សាទុក role សម្រាប់ middleware បន្ទាប់
    next();
  });
};

// ២. ពិនិត្យថាមាន role ត្រឹមត្រូវសម្រាប់ចូល route នេះ
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!allowedRoles.includes(req.userRole)) {
      return res.status(403).json({ message: "អ្នកមិនមានសិទ្ធិចូលមើលទិន្នន័យនេះទេ!" });
    }
    next();
  };
};

module.exports = { verifyToken, authorize };
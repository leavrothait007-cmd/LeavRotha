const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'campure_dev_secret_change_in_prod';

// ១. ពិនិត្យថា Login ហើយឬនៅ (decode token)
const verifyToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // ទទួល "Bearer xxxxx"

  if (!token) {
    return res.status(403).json({ message: "No token provided!" });
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) return res.status(401).json({ message: "Unauthorized!" });

    req.user = decoded;
    req.userId = decoded.id;
    req.userRole = decoded.role;
    next();
  });
};

// ២. ពិនិត្យថាមាន role ត្រឹមត្រូវសម្រាប់ចូល route នេះ
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    const allowed = allowedRoles.map((r) => String(r).toLowerCase());
    const currentRole = String(req.userRole || req.user?.role || '').toLowerCase();
    if (!allowed.includes(currentRole)) {
      return res.status(403).json({ message: "អ្នកមិនមានសិទ្ធិចូលមើលទិន្នន័យនេះទេ!" });
    }
    next();
  };
};

module.exports = { verifyToken, authorize };
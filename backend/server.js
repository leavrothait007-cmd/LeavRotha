const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

// Import Routes
const careerRoutes = require('./routes/careerRoutes');
const productRoutes = require('./routes/productRoutes');
const authRoutes = require('./routes/authRoutes');
const navRoutes = require('./routes/navRoutes');
const bannerRoutes = require('./routes/bannerRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const masterListRoutes = require('./routes/masterListRoutes');
const staffRoutes = require('./routes/staffRoutes');
const pageContentRoutes = require('./routes/pageContentRoutes');
const blogRoutes = require('./routes/blogRoutes');
const visitorRoutes = require('./routes/visitorRoutes');

const app = express();

// --- Middleware ---
app.use(cors());
app.use(express.json({ limit: '10mb' })); // កំណត់ទំហំទិន្នន័យ JSON
app.use(express.urlencoded({ extended: true, limit: '10mb' })); // សំខាន់សម្រាប់ Form Data

const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}
app.use('/uploads', express.static(uploadDir));

// --- API Routes ---
app.use('/api/careers', careerRoutes);
app.use('/api/products', productRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/nav', navRoutes);
app.use('/api/banners', bannerRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/customers', masterListRoutes);
app.use('/api/staffs-management', staffRoutes);
app.use('/api/page-contents', pageContentRoutes);
app.use('/api/blogs', blogRoutes);
app.use('/api/visitors', visitorRoutes);


// តេស្តសាកល្បង Server
app.get('/', (req, res) => {
  res.send('✅ Server is running and API is active!');
});

// --- Error Handling Middleware (សម្រាប់ Debug) ---
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: "មានបញ្ហានៅលើ Server!", error: err.message });
});

// --- Start Server ---
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
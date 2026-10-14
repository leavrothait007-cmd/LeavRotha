const db = require('../config/db');

// ១. ទាញយកបញ្ជីច្បាប់សម្រាកតាមខែ និងឆ្នាំ
exports.getStaffLeaves = async (req, res) => {
  const { month, year } = req.params;
  try {
    const query = `
      SELECT sl.*, s.name, s.staff_code, s.dept 
      FROM staff_leaves sl
      JOIN staffs s ON sl.staff_id = s.id
      WHERE MONTH(sl.start_date) = ? AND YEAR(sl.start_date) = ?
    `;
    const [rows] =    await db.promise().query(query, [month, year]);
    res.json(rows);
  } catch (err) {
    console.error("Error fetching staff leaves:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

// ២. បន្ថែមសេចក្តីស្នើសុំច្បាប់សម្រាកថ្មី
exports.createStaffLeave = async (req, res) => {
  const { staff_id, leave_type, start_date, end_date, total_days, reason, status } = req.body;
  try {
    const query = `
      INSERT INTO staff_leaves (staff_id, leave_type, start_date, end_date, total_days, reason, status)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
       await db.promise().query(query, [staff_id, leave_type, start_date, end_date, total_days, reason, status || 'Approved']);
    res.status(201).json({ message: "Staff leave created successfully" });
  } catch (err) {
    console.error("Error creating staff leave:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

// ៣. ទាញយករបាយការណ៍ប្រាក់ខែប្រចាំខែ និងឆ្នាំ
exports.getPayrollReport = async (req, res) => {
  const { month, year } = req.params;
  try {
    // ទាញយកទិន្នន័យបុគ្គលិក និងគណនាថ្ងៃអត់មក (Absent) ផ្អែកលើ staff_leaves
    const query = `
      SELECT 
        s.id, 
        s.staff_code, 
        s.name, 
        s.dept, 
        s.base_salary,
        COALESCE(SUM(CASE WHEN sl.leave_type = 'Unpaid Leave' THEN sl.total_days ELSE 0 END), 0) AS absent_days,
        (COALESCE(SUM(CASE WHEN sl.leave_type = 'Unpaid Leave' THEN sl.total_days ELSE 0 END), 0) * (s.base_salary / 30)) AS total_deduction,
        (s.base_salary - (COALESCE(SUM(CASE WHEN sl.leave_type = 'Unpaid Leave' THEN sl.total_days ELSE 0 END), 0) * (s.base_salary / 30))) AS net_salary
      FROM staffs s
      LEFT JOIN staff_leaves sl ON s.id = sl.staff_id AND MONTH(sl.start_date) = ? AND YEAR(sl.start_date) = ?
      GROUP BY s.id
    `;
    const [rows] =    await db.promise().query(query, [month, year]);
    res.json(rows);
  } catch (err) {
    console.error("Error fetching payroll report:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
};
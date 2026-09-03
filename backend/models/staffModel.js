const db = require('../config/db');

const Staff = {
    // យកបញ្ជីបុគ្គលិកទាំងអស់
    getAllStaffs: (callback) => {
        const sql = "SELECT * FROM staffs";
        db.query(sql, callback);
    },

    // បន្ថែមបុគ្គលិកថ្មី
    createStaff: (data, callback) => {
        const sql = `INSERT INTO staffs (staff_code, name, dept, role, base_salary, allowance, bank_account, hired_date) 
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
        db.query(sql, [data.staff_code, data.name, data.dept, data.role, data.base_salary, data.allowance, data.bank_account, data.hired_date], callback);
    },

    // បញ្ចូលទិន្នន័យស្កេនមេដៃ (វត្តមានប្រចាំថ្ងៃ)
    createAttendance: (data, callback) => {
        const sql = `INSERT INTO attendances (staff_id, work_date, status, check_in, check_out, late_minutes, early_leave_minutes, overtime_hours) 
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
        db.query(sql, [data.staff_id, data.work_date, data.status, data.check_in, data.check_out, data.late_minutes, data.early_leave_minutes, data.overtime_hours], callback);
    },

    // គណនាប្រាក់ខែ និងកាត់ប្រាក់តាមថ្ងៃអវត្តមាន (Absent) ប្រចាំខែ/ឆ្នាំ
    getPayrollReport: (month, year, callback) => {
        const sql = `
            SELECT 
                s.id,
                s.staff_code,
                s.name,
                s.dept,
                s.base_salary,
                s.allowance,
                COUNT(CASE WHEN a.status = 'Absent' THEN 1 END) AS absent_days,
                ROUND((s.base_salary / 30) * COUNT(CASE WHEN a.status = 'Absent' THEN 1 END), 2) AS total_deduction,
                ROUND((s.base_salary + s.allowance) - ((s.base_salary / 30) * COUNT(CASE WHEN a.status = 'Absent' THEN 1 END)), 2) AS net_salary
            FROM staffs s
            LEFT JOIN attendances a ON s.id = a.staff_id 
                AND MONTH(a.work_date) = ? 
                AND YEAR(a.work_date) = ?
            GROUP BY s.id
        `;
        db.query(sql, [month, year], callback);
    },

    // --- មុខងារបន្ថែមថ្មីសម្រាប់គ្រប់គ្រងច្បាប់សម្រាក (Staff Leaves) ---

    // បញ្ចូលការស្នើសុំច្បាប់សម្រាកថ្មី
    createLeave: (data, callback) => {
        const sql = `INSERT INTO staff_leaves (staff_id, leave_type, start_date, end_date, total_days, reason, status) 
                     VALUES (?, ?, ?, ?, ?, ?, ?)`;
        db.query(sql, [data.staff_id, data.leave_type, data.start_date, data.end_date, data.total_days, data.reason, data.status || 'Approved'], callback);
    },

    // ទាញយកទិន្នន័យច្បាប់សម្រាកតាមខែ និងឆ្នាំ
    getLeavesReport: (month, year, callback) => {
        const sql = `
            SELECT 
                sl.id,
                sl.staff_id,
                s.staff_code,
                s.name,
                sl.leave_type,
                sl.start_date,
                sl.end_date,
                sl.total_days,
                sl.reason,
                sl.status
            FROM staff_leaves sl
            JOIN staffs s ON sl.staff_id = s.id
            WHERE MONTH(sl.start_date) = ? AND YEAR(sl.start_date) = ?
        `;
        db.query(sql, [month, year], callback);
    }
};

module.exports = Staff;
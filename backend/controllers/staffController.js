const Staff = require('../models/staffModel');

// យកបញ្ជីបុគ្គលិក
exports.getStaffs = (req, res) => {
    Staff.getAllStaffs((err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
};

// បន្ថែមបុគ្គលិកថ្មី
exports.addStaff = (req, res) => {
    Staff.createStaff(req.body, (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Staff added successfully", id: result.insertId });
    });
};

// --- បន្ថែមមុខងារ Update Staff នៅទីនេះ ---
exports.updateStaff = (req, res) => {
    const { id } = req.params;
    Staff.updateStaff(id, req.body, (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Staff updated successfully" });
    });
};

// --- បន្ថែមមុខងារ Delete Staff នៅទីនេះ ---
exports.deleteStaff = (req, res) => {
    const { id } = req.params;
    Staff.deleteStaff(id, (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Staff deleted successfully" });
    });
};

// កត់ត្រាវត្តមានស្កេនមេដៃ
exports.addAttendance = (req, res) => {
    Staff.createAttendance(req.body, (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Attendance logged successfully" });
    });
};

// របាយការណ៍ប្រាក់ខែ និងកាត់ប្រាក់អវត្តមាន
exports.getPayroll = (req, res) => {
    const { month, year } = req.params;
    Staff.getPayrollReport(month, year, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
};

// --- មុខងារសម្រាប់គ្រប់គ្រងច្បាប់សម្រាក (Staff Leaves) ---

// បន្ថែមការស្នើសុំច្បាប់សម្រាកថ្មី
exports.addLeave = (req, res) => {
    Staff.createLeave(req.body, (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Leave added successfully", id: result.insertId });
    });
};

// ទាញយករបាយការណ៍ច្បាប់សម្រាកតាមខែ និងឆ្នាំ
exports.getLeaves = (req, res) => {
    const { month, year } = req.params;
    Staff.getLeavesReport(month, year, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
};

// --- បន្ថែមមុខងារ Delete Leave នៅទីនេះ ---
exports.deleteLeave = (req, res) => {
    const { id } = req.params;
    Staff.deleteLeave(id, (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Leave deleted successfully" });
    });
};
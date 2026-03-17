const express = require('express');
const router = express.Router();
const Attendance = require('../models/Attendance');

router.get('/:employeeId', async (req, res, next) => {
  try {
    const records = await Attendance.find({ employeeId: req.params.employeeId }).sort({ date: -1 });
    res.json(records);
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { employeeId, date, status } = req.body;

    const [year, month, day] = date.split('-').map(Number);
    const attendanceDate = new Date(Date.UTC(year, month - 1, day));

    const record = await Attendance.findOneAndUpdate(
      { employeeId, date: attendanceDate },
      { $set: { status } },
      { new: true, upsert: true, runValidators: true }
    );

    res.status(201).json(record);
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    if (err.code === 11000) {
      return res.status(400).json({ message: 'Attendance already marked for this date' });
    }
    next(err);
  }
});

module.exports = router;

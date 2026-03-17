const express = require('express');
const router = express.Router();
const Employee = require('../models/Employee');

router.get('/', async (req, res, next) => {
  try {
    const employees = await Employee.find().sort({ createdAt: -1 });
    res.json(employees);
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { employeeId, name, email, department } = req.body;

    const existingById = await Employee.findOne({ employeeId });
    if (existingById) {
      return res.status(400).json({ message: 'Employee ID already exists' });
    }

    const existingByEmail = await Employee.findOne({ email });
    if (existingByEmail) {
      return res.status(400).json({ message: 'Email already in use' });
    }

    const employee = new Employee({ employeeId, name, email, department });
    await employee.save();
    res.status(201).json(employee);
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const employee = await Employee.findByIdAndDelete(req.params.id);
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }
    res.json({ message: 'Employee deleted' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

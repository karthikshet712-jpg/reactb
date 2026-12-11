const express = require('express');
const { body } = require('express-validator');
const Staff = require('../models/Staff');
const {
  getAllStaff,
  createStaff,
  updateStaff,
  deleteStaff,
} = require('../controllers/staffController');
const protect = require('../middleware/auth');
const authorizeRoles = require('../middleware/roleCheck');

const router = express.Router();

router.use(protect, authorizeRoles('admin'));

router.get('/', getAllStaff);

router.post(
  '/',
  [
    body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Name must be 2–80 characters'),
    body('phone').trim().notEmpty().withMessage('Phone number is required'),
    body('specialization')
      .isIn(Staff.SPECIALIZATIONS)
      .withMessage('Please select a valid specialization'),
    body('isAvailable').optional().isBoolean(),
  ],
  createStaff
);

router.put(
  '/:id',
  [
    body('name').optional().trim().isLength({ min: 2, max: 80 }).withMessage('Name must be 2–80 characters'),
    body('phone').optional().trim().notEmpty().withMessage('Phone number cannot be empty'),
    body('specialization')
      .optional()
      .isIn(Staff.SPECIALIZATIONS)
      .withMessage('Please select a valid specialization'),
    body('isAvailable').optional().isBoolean(),
  ],
  updateStaff
);

router.delete('/:id', deleteStaff);

module.exports = router;

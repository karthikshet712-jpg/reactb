const express = require('express');
const { body } = require('express-validator');
const Complaint = require('../models/Complaint');
const {
  createComplaint,
  getMyComplaints,
  getAllComplaints,
  getComplaintById,
  updateComplaint,
  deleteComplaint,
  assignStaff,
  updateComplaintStatus,
  submitFeedback,
  getComplaintStats,
} = require('../controllers/complaintController');
const protect = require('../middleware/auth');
const authorizeRoles = require('../middleware/roleCheck');
const upload = require('../middleware/upload');

const router = express.Router();

const complaintValidation = [
  body('title')
    .trim()
    .isLength({ min: 4, max: 150 })
    .withMessage('Title must be between 4 and 150 characters'),
  body('description')
    .trim()
    .isLength({ min: 10, max: 2000 })
    .withMessage('Description must be between 10 and 2000 characters'),
  body('category')
    .isIn(Complaint.CATEGORIES)
    .withMessage('Please select a valid category'),
  body('priority')
    .optional()
    .isIn(Complaint.PRIORITIES)
    .withMessage('Please select a valid priority'),
];

const complaintUpdateValidation = [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 4, max: 150 })
    .withMessage('Title must be between 4 and 150 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ min: 10, max: 2000 })
    .withMessage('Description must be between 10 and 2000 characters'),
  body('category')
    .optional()
    .isIn(Complaint.CATEGORIES)
    .withMessage('Please select a valid category'),
  body('priority')
    .optional()
    .isIn(Complaint.PRIORITIES)
    .withMessage('Please select a valid priority'),
];

// Specific paths must appear before /:id
router.get('/stats/summary', protect, authorizeRoles('admin'), getComplaintStats);
router.get('/mine', protect, authorizeRoles('student'), getMyComplaints);

router.post(
  '/',
  protect,
  authorizeRoles('student'),
  upload.single('image'),
  complaintValidation,
  createComplaint
);

router.get('/', protect, authorizeRoles('admin'), getAllComplaints);

router.get('/:id', protect, getComplaintById);

router.put(
  '/:id',
  protect,
  authorizeRoles('student'),
  upload.single('image'),
  complaintUpdateValidation,
  updateComplaint
);

router.delete('/:id', protect, authorizeRoles('student'), deleteComplaint);

router.patch(
  '/:id/assign',
  protect,
  authorizeRoles('admin'),
  [body('staffId').notEmpty().withMessage('Staff member ID is required')],
  assignStaff
);

router.patch(
  '/:id/status',
  protect,
  authorizeRoles('admin'),
  [
    body('status').isIn(Complaint.STATUSES).withMessage('Invalid complaint status'),
    body('remarks').optional().trim().isLength({ max: 1000 }),
  ],
  updateComplaintStatus
);

router.post(
  '/:id/feedback',
  protect,
  authorizeRoles('student'),
  [
    body('rating')
      .isInt({ min: 1, max: 5 })
      .withMessage('Rating must be a whole number from 1 to 5'),
    body('feedback').optional().trim().isLength({ max: 1000 }),
  ],
  submitFeedback
);

module.exports = router;

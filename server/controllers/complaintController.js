const fs = require('fs');
const path = require('path');
const { validationResult } = require('express-validator');
const Complaint = require('../models/Complaint');
const Staff = require('../models/Staff');
const User = require('../models/User');

const handleValidation = (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    // Clean up uploaded file if validation failed
    if (req.file) {
      fs.unlink(req.file.path, () => {});
    }
    res.status(400).json({
      success: false,
      message: errors.array()[0].msg,
      errors: errors.array(),
    });
    return true;
  }
  return false;
};

const removeImageIfExists = (imageUrl) => {
  if (!imageUrl) return;
  const filename = path.basename(imageUrl);
  const fullPath = path.join(__dirname, '..', 'uploads', filename);
  if (fs.existsSync(fullPath)) {
    fs.unlink(fullPath, () => {});
  }
};

/**
 * POST /api/complaints
 * Student submits a new complaint.
 */
const createComplaint = async (req, res, next) => {
  try {
    if (handleValidation(req, res)) return;

    const { title, description, category, priority, hostelBlock, roomNumber } = req.body;
    const block = (hostelBlock || req.user.hostelBlock || '').trim();
    const room = (roomNumber || req.user.roomNumber || '').trim();

    if (!block || !room) {
      if (req.file) fs.unlink(req.file.path, () => {});
      return res.status(400).json({
        success: false,
        message: 'Hostel block and room number are required',
      });
    }

    const complaint = await Complaint.create({
      title: title.trim(),
      description: description.trim(),
      category,
      priority: priority || 'Medium',
      status: 'Pending',
      student: req.user._id,
      hostelBlock: block,
      roomNumber: room,
      image: req.file ? `/uploads/${req.file.filename}` : null,
      statusHistory: [
        {
          status: 'Pending',
          note: 'Complaint submitted by student',
          changedAt: new Date(),
        },
      ],
    });

    const populated = await Complaint.findById(complaint._id)
      .populate('student', 'name email rollNumber hostelBlock roomNumber phone')
      .populate('assignedTo', 'name phone specialization isAvailable');

    res.status(201).json({
      success: true,
      complaint: populated,
    });
  } catch (err) {
    if (req.file) fs.unlink(req.file.path, () => {});
    next(err);
  }
};

/**
 * GET /api/complaints/mine
 * Student lists their own complaints with optional filtering.
 */
const getMyComplaints = async (req, res, next) => {
  try {
    const { status, category, priority, search } = req.query;
    const query = { student: req.user._id };

    if (status && status !== 'All') query.status = status;
    if (category && category !== 'All') query.category = category;
    if (priority && priority !== 'All') query.priority = priority;
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [{ title: regex }, { description: regex }, { category: regex }];
    }

    const complaints = await Complaint.find(query)
      .populate('assignedTo', 'name phone specialization isAvailable')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      complaints,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/complaints
 * Admin lists all complaints with filters, search, and pagination.
 */
const getAllComplaints = async (req, res, next) => {
  try {
    const {
      status,
      category,
      priority,
      block,
      search,
      page = 1,
      limit = 10,
    } = req.query;

    const query = {};
    if (status && status !== 'All') query.status = status;
    if (category && category !== 'All') query.category = category;
    if (priority && priority !== 'All') query.priority = priority;
    if (block && block !== 'All') query.hostelBlock = block;

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      const matchingStudents = await User.find({
        role: 'student',
        $or: [{ name: regex }, { email: regex }, { rollNumber: regex }],
      }).select('_id');

      const studentIds = matchingStudents.map((s) => s._id);

      query.$or = [
        { title: regex },
        { description: regex },
        { roomNumber: regex },
        { hostelBlock: regex },
        { student: { $in: studentIds } },
      ];
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
    const skip = (pageNum - 1) * limitNum;

    const [complaints, total] = await Promise.all([
      Complaint.find(query)
        .populate('student', 'name email rollNumber hostelBlock roomNumber phone')
        .populate('assignedTo', 'name phone specialization isAvailable')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Complaint.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      complaints,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        pages: Math.ceil(total / limitNum) || 1,
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/complaints/:id
 * Fetch a single complaint (accessible to the owner student or admin).
 */
const getComplaintById = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .populate('student', 'name email rollNumber hostelBlock roomNumber phone')
      .populate('assignedTo', 'name phone specialization isAvailable');

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found',
      });
    }

    const isOwner = complaint.student._id.toString() === req.user._id.toString();
    if (req.user.role !== 'admin' && !isOwner) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to view this complaint',
      });
    }

    res.status(200).json({
      success: true,
      complaint,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/complaints/:id
 * Student edits their own complaint while it is still Pending.
 */
const updateComplaint = async (req, res, next) => {
  try {
    if (handleValidation(req, res)) return;

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      if (req.file) fs.unlink(req.file.path, () => {});
      return res.status(404).json({
        success: false,
        message: 'Complaint not found',
      });
    }

    if (complaint.student.toString() !== req.user._id.toString()) {
      if (req.file) fs.unlink(req.file.path, () => {});
      return res.status(403).json({
        success: false,
        message: 'You can only edit your own complaints',
      });
    }

    if (complaint.status !== 'Pending') {
      if (req.file) fs.unlink(req.file.path, () => {});
      return res.status(400).json({
        success: false,
        message: 'Only complaints with Pending status can be edited',
      });
    }

    const { title, description, category, priority, hostelBlock, roomNumber } = req.body;
    if (title !== undefined) complaint.title = title.trim();
    if (description !== undefined) complaint.description = description.trim();
    if (category !== undefined) complaint.category = category;
    if (priority !== undefined) complaint.priority = priority;
    if (hostelBlock !== undefined) complaint.hostelBlock = hostelBlock.trim();
    if (roomNumber !== undefined) complaint.roomNumber = roomNumber.trim();

    if (req.file) {
      removeImageIfExists(complaint.image);
      complaint.image = `/uploads/${req.file.filename}`;
    }

    await complaint.save();

    const populated = await Complaint.findById(complaint._id)
      .populate('student', 'name email rollNumber hostelBlock roomNumber phone')
      .populate('assignedTo', 'name phone specialization isAvailable');

    res.status(200).json({
      success: true,
      complaint: populated,
    });
  } catch (err) {
    if (req.file) fs.unlink(req.file.path, () => {});
    next(err);
  }
};

/**
 * DELETE /api/complaints/:id
 * Student deletes their own complaint while it is still Pending.
 */
const deleteComplaint = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found',
      });
    }

    if (complaint.student.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only delete your own complaints',
      });
    }

    if (complaint.status !== 'Pending') {
      return res.status(400).json({
        success: false,
        message: 'Only complaints with Pending status can be deleted',
      });
    }

    removeImageIfExists(complaint.image);
    await complaint.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Complaint deleted successfully',
    });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/complaints/:id/assign
 * Admin assigns a maintenance staff member to a complaint.
 */
const assignStaff = async (req, res, next) => {
  try {
    if (handleValidation(req, res)) return;

    const { staffId } = req.body;

    const [complaint, staff] = await Promise.all([
      Complaint.findById(req.params.id),
      Staff.findById(staffId),
    ]);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found',
      });
    }

    if (!staff) {
      return res.status(404).json({
        success: false,
        message: 'Staff member not found',
      });
    }

    if (complaint.status === 'Resolved' || complaint.status === 'Rejected') {
      return res.status(400).json({
        success: false,
        message: `Cannot assign staff to a ${complaint.status.toLowerCase()} complaint`,
      });
    }

    complaint.assignedTo = staff._id;

    if (complaint.status === 'Pending') {
      complaint.status = 'Assigned';
      complaint.statusHistory.push({
        status: 'Assigned',
        note: `Assigned to ${staff.name} (${staff.specialization})`,
        changedAt: new Date(),
      });
    } else {
      complaint.statusHistory.push({
        status: complaint.status,
        note: `Reassigned to ${staff.name} (${staff.specialization})`,
        changedAt: new Date(),
      });
    }

    await complaint.save();

    const populated = await Complaint.findById(complaint._id)
      .populate('student', 'name email rollNumber hostelBlock roomNumber phone')
      .populate('assignedTo', 'name phone specialization isAvailable');

    res.status(200).json({
      success: true,
      complaint: populated,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/complaints/:id/status
 * Admin updates complaint status and adds remarks, recording statusHistory.
 */
const updateComplaintStatus = async (req, res, next) => {
  try {
    if (handleValidation(req, res)) return;

    const { status, remarks } = req.body;
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found',
      });
    }

    complaint.status = status;
    if (remarks !== undefined) {
      complaint.adminRemarks = remarks.trim();
    }

    if (status === 'Resolved') {
      complaint.resolvedAt = new Date();
    } else {
      complaint.resolvedAt = null;
    }

    complaint.statusHistory.push({
      status,
      note: (remarks && remarks.trim()) || `Status updated to ${status}`,
      changedAt: new Date(),
    });

    await complaint.save();

    const populated = await Complaint.findById(complaint._id)
      .populate('student', 'name email rollNumber hostelBlock roomNumber phone')
      .populate('assignedTo', 'name phone specialization isAvailable');

    res.status(200).json({
      success: true,
      complaint: populated,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/complaints/:id/feedback
 * Student submits rating (1-5) and feedback after complaint is Resolved.
 */
const submitFeedback = async (req, res, next) => {
  try {
    if (handleValidation(req, res)) return;

    const { rating, feedback } = req.body;
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found',
      });
    }

    if (complaint.student.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only submit feedback for your own complaints',
      });
    }

    if (complaint.status !== 'Resolved') {
      return res.status(400).json({
        success: false,
        message: 'Feedback can only be submitted after a complaint is resolved',
      });
    }

    complaint.rating = Number(rating);
    complaint.feedback = (feedback || '').trim();
    await complaint.save();

    const populated = await Complaint.findById(complaint._id)
      .populate('student', 'name email rollNumber hostelBlock roomNumber phone')
      .populate('assignedTo', 'name phone specialization isAvailable');

    res.status(200).json({
      success: true,
      complaint: populated,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/complaints/stats/summary
 * Admin dashboard statistics: totals by status, category, block, avg resolution time.
 */
const getComplaintStats = async (_req, res, next) => {
  try {
    const [
      total,
      statusAgg,
      categoryAgg,
      blockAgg,
      priorityAgg,
      resolutionAgg,
      recentComplaints,
      urgentComplaints,
    ] = await Promise.all([
      Complaint.countDocuments(),
      Complaint.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Complaint.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      Complaint.aggregate([
        { $group: { _id: '$hostelBlock', count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
      Complaint.aggregate([{ $group: { _id: '$priority', count: { $sum: 1 } } }]),
      Complaint.aggregate([
        { $match: { status: 'Resolved', resolvedAt: { $ne: null } } },
        {
          $project: {
            diffHours: {
              $divide: [{ $subtract: ['$resolvedAt', '$createdAt'] }, 1000 * 60 * 60],
            },
          },
        },
        {
          $group: {
            _id: null,
            avgHours: { $avg: '$diffHours' },
          },
        },
      ]),
      Complaint.find()
        .populate('student', 'name rollNumber hostelBlock roomNumber')
        .populate('assignedTo', 'name specialization')
        .sort({ createdAt: -1 })
        .limit(6),
      Complaint.find({
        priority: { $in: ['Urgent', 'High'] },
        status: { $nin: ['Resolved', 'Rejected'] },
      })
        .populate('student', 'name rollNumber hostelBlock roomNumber')
        .populate('assignedTo', 'name specialization')
        .sort({ priority: -1, createdAt: -1 })
        .limit(6),
    ]);

    const byStatus = {
      Pending: 0,
      Assigned: 0,
      'In Progress': 0,
      Resolved: 0,
      Rejected: 0,
    };
    statusAgg.forEach((item) => {
      if (item._id in byStatus) {
        byStatus[item._id] = item.count;
      }
    });

    const byPriority = {
      Low: 0,
      Medium: 0,
      High: 0,
      Urgent: 0,
    };
    priorityAgg.forEach((item) => {
      if (item._id in byPriority) {
        byPriority[item._id] = item.count;
      }
    });

    const avgResolutionHours =
      resolutionAgg.length > 0 && resolutionAgg[0].avgHours != null
        ? Number(resolutionAgg[0].avgHours.toFixed(1))
        : 0;

    res.status(200).json({
      success: true,
      stats: {
        total,
        byStatus,
        byCategory: categoryAgg.map((item) => ({ category: item._id, count: item.count })),
        byBlock: blockAgg.map((item) => ({ block: item._id, count: item.count })),
        byPriority,
        avgResolutionHours,
        recentComplaints,
        urgentComplaints,
      },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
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
};

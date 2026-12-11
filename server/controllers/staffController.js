const { validationResult } = require('express-validator');
const Staff = require('../models/Staff');
const Complaint = require('../models/Complaint');

const checkValidation = (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({
      success: false,
      message: errors.array()[0].msg,
      errors: errors.array(),
    });
    return true;
  }
  return false;
};

/**
 * GET /api/staff
 * Admin retrieves all maintenance staff members.
 */
const getAllStaff = async (req, res, next) => {
  try {
    const { specialization, available } = req.query;
    const query = {};
    if (specialization && specialization !== 'All') {
      query.specialization = specialization;
    }
    if (available === 'true' || available === 'false') {
      query.isAvailable = available === 'true';
    }

    const staff = await Staff.find(query).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      staff,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/staff
 * Admin adds a new maintenance staff member.
 */
const createStaff = async (req, res, next) => {
  try {
    if (checkValidation(req, res)) return;

    const { name, phone, specialization, isAvailable } = req.body;
    const staff = await Staff.create({
      name: name.trim(),
      phone: phone.trim(),
      specialization,
      isAvailable: isAvailable !== undefined ? Boolean(isAvailable) : true,
    });

    res.status(201).json({
      success: true,
      staff,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/staff/:id
 * Admin updates an existing staff member's details or availability.
 */
const updateStaff = async (req, res, next) => {
  try {
    if (checkValidation(req, res)) return;

    const staff = await Staff.findById(req.params.id);
    if (!staff) {
      return res.status(404).json({
        success: false,
        message: 'Staff member not found',
      });
    }

    const { name, phone, specialization, isAvailable } = req.body;
    if (name !== undefined) staff.name = name.trim();
    if (phone !== undefined) staff.phone = phone.trim();
    if (specialization !== undefined) staff.specialization = specialization;
    if (isAvailable !== undefined) staff.isAvailable = Boolean(isAvailable);

    await staff.save();

    res.status(200).json({
      success: true,
      staff,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/staff/:id
 * Admin removes a staff member and clears references on complaints.
 */
const deleteStaff = async (req, res, next) => {
  try {
    const staff = await Staff.findById(req.params.id);
    if (!staff) {
      return res.status(404).json({
        success: false,
        message: 'Staff member not found',
      });
    }

    await Complaint.updateMany(
      { assignedTo: staff._id },
      { $set: { assignedTo: null } }
    );

    await staff.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Staff member deleted successfully',
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAllStaff,
  createStaff,
  updateStaff,
  deleteStaff,
};

const mongoose = require('mongoose');

const SPECIALIZATIONS = [
  'Electrician',
  'Plumber',
  'Carpenter',
  'Cleaner',
  'Network Technician',
  'Other',
];

const staffSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Staff name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [80, 'Name cannot exceed 80 characters'],
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
    },
    specialization: {
      type: String,
      required: [true, 'Specialization is required'],
      enum: {
        values: SPECIALIZATIONS,
        message: 'Invalid specialization',
      },
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

staffSchema.statics.SPECIALIZATIONS = SPECIALIZATIONS;

module.exports = mongoose.model('Staff', staffSchema);

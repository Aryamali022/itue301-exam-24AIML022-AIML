const mongoose = require('mongoose');
const { TIME_SLOTS, VISIT_TYPES } = require('../config/constants');

// Validates the POST /appointments body BEFORE any database call.
// Responds 400 with every problem found; otherwise normalises
// req.body.date to midnight UTC and calls next().
const validateAppointment = (req, res, next) => {
  const { doctorId, date, timeSlot, visitType } = req.body || {};
  const errors = [];

  // doctorId must look like a MongoDB ObjectId (no DB lookup needed)
  if (!doctorId) errors.push('doctorId is required');
  else if (!mongoose.isValidObjectId(doctorId)) errors.push('doctorId is not a valid id');

  // date must be a real calendar date in YYYY-MM-DD form, today or later
  let bookingDate;
  const match = typeof date === 'string' && date.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!date) {
    errors.push('date is required');
  } else if (!match) {
    errors.push('date must be in YYYY-MM-DD format');
  } else {
    const [, y, m, d] = match.map(Number);
    bookingDate = new Date(Date.UTC(y, m - 1, d));
    // Rejects impossible dates such as 2026-02-30 (JS would roll them over)
    if (bookingDate.getUTCMonth() !== m - 1 || bookingDate.getUTCDate() !== d) {
      errors.push('date is not a valid calendar date');
    } else {
      const now = new Date();
      const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
      if (bookingDate.getTime() < today) errors.push('date cannot be in the past');
    }
  }

  // timeSlot must be one of the 8 allowed slots
  if (!timeSlot) errors.push('timeSlot is required');
  else if (!TIME_SLOTS.includes(timeSlot)) {
    errors.push(`timeSlot must be one of ${TIME_SLOTS.join(', ')}`);
  }

  // visitType is optional (defaults to in-person) but must be allowed if sent
  if (visitType !== undefined && !VISIT_TYPES.includes(visitType)) {
    errors.push('visitType must be in-person or video');
  }

  if (errors.length) {
    return res.status(400).json({ success: false, message: 'Invalid appointment details', errors });
  }

  req.body.date = bookingDate; // midnight UTC, so same-day bookings compare equal
  next();
};

module.exports = validateAppointment;

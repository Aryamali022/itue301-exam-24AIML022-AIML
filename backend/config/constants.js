// Shared values used by schemas, validation middleware and controllers

const TIME_SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];

const VISIT_TYPES = ['in-person', 'video'];

// Order matters: a status may only move forward one step at a time
const STATUS_FLOW = ['booked', 'checked-in', 'in-consultation', 'completed'];
const APPOINTMENT_STATUSES = [...STATUS_FLOW, 'cancelled'];

const ROLES = ['patient', 'doctor', 'admin'];

// Video visits cost 80% of the doctor's consultation fee
const VIDEO_FEE_RATE = 0.8;

module.exports = {
  TIME_SLOTS,
  VISIT_TYPES,
  STATUS_FLOW,
  APPOINTMENT_STATUSES,
  ROLES,
  VIDEO_FEE_RATE,
};

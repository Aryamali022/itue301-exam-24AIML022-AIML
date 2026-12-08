const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const AppError = require('../utils/AppError');
const calculateFee = require('../utils/calculateFee');
const generateAppointmentNo = require('../utils/generateAppointmentNo');
const { STATUS_FLOW } = require('../config/constants');
const appointmentEvents = require('../events/appointmentEvents');
const { EVENTS } = require('../events/appointmentEvents');

const DOCTOR_FIELDS = 'name specialization';

// POST /api/v1/appointments  (patient)
// Body already checked by validateAppointment (date normalised to midnight UTC).
const bookAppointment = async (req, res) => {
  const { doctorId, date, timeSlot } = req.body;
  const visitType = req.body.visitType || 'in-person';

  // (a) the doctor must exist and be available
  const doctor = await Doctor.findById(doctorId);
  if (!doctor) throw new AppError('Doctor not found', 400);
  if (!doctor.isAvailable) throw new AppError(`${doctor.name} is not available for booking`, 400);

  // (b) slot clash: same doctor, same day, same slot, not cancelled
  const clash = await Appointment.findOne({
    doctorId,
    date,
    timeSlot,
    status: { $ne: 'cancelled' },
  });
  if (clash) {
    throw new AppError(`${doctor.name} is already booked at ${timeSlot} on this date. Please pick another slot.`, 409);
  }

  // (c) fee is always computed on the server; any fee sent by the client is ignored
  // (d) unique appointment number
  const appointment = await Appointment.create({
    appointmentNo: generateAppointmentNo(),
    patientId: req.user.id,
    doctorId,
    date,
    timeSlot,
    visitType,
    fee: calculateFee(doctor.consultationFee, visitType),
  });

  await appointment.populate('doctorId', DOCTOR_FIELDS);

  // Background work: fire the event and move on. The reminder listener runs
  // asynchronously, so the 201 below is sent without waiting for it.
  appointmentEvents.emit(EVENTS.BOOKED, {
    appointmentNo: appointment.appointmentNo,
    doctorName: doctor.name,
    date: appointment.date.toISOString().slice(0, 10),
    timeSlot: appointment.timeSlot,
  });

  // (e) saved -> 201
  res.status(201).json({
    success: true,
    message: `Appointment ${appointment.appointmentNo} booked`,
    appointment,
  });
};

// GET /api/v1/appointments/my  (patient): newest first
const getMyAppointments = async (req, res) => {
  const appointments = await Appointment.find({ patientId: req.user.id })
    .sort({ date: -1, timeSlot: -1 })
    .populate('doctorId', DOCTOR_FIELDS);

  res.status(200).json({ success: true, count: appointments.length, appointments });
};

// PATCH /api/v1/appointments/:id/cancel  (owner only)
const cancelAppointment = async (req, res) => {
  const appointment = await Appointment.findById(req.params.id); // bad id -> CastError -> 400
  if (!appointment) throw new AppError('Appointment not found', 404);

  if (appointment.patientId.toString() !== req.user.id) {
    throw new AppError('You can only cancel your own appointments', 403);
  }
  if (appointment.status !== 'booked') {
    throw new AppError(`Only booked appointments can be cancelled (current status: ${appointment.status})`, 400);
  }

  // A cancelled slot is ignored by the clash check, so it can be booked again
  appointment.status = 'cancelled';
  await appointment.save();
  await appointment.populate('doctorId', DOCTOR_FIELDS);

  res.status(200).json({ success: true, message: 'Appointment cancelled', appointment });
};

// PATCH /api/v1/appointments/:id/status  (doctor)
// Forward only, one step at a time: booked -> checked-in -> in-consultation -> completed.
// Body { "status": "<next status>" }; an empty body moves to the next status.
const updateStatus = async (req, res) => {
  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) throw new AppError('Appointment not found', 404);

  const current = appointment.status;
  const index = STATUS_FLOW.indexOf(current);

  if (current === 'cancelled' || index === STATUS_FLOW.length - 1) {
    throw new AppError(`Status cannot be changed: appointment is already ${current}`, 400);
  }

  const next = STATUS_FLOW[index + 1];
  const requested = (req.body && req.body.status) || next;

  if (requested !== next) {
    throw new AppError(`Invalid status change from "${current}" to "${requested}". Next allowed status is "${next}".`, 400);
  }

  appointment.status = next;
  await appointment.save();
  await appointment.populate('doctorId', DOCTOR_FIELDS);

  res.status(200).json({ success: true, message: `Status updated to ${next}`, appointment });
};

module.exports = { bookAppointment, getMyAppointments, cancelAppointment, updateStatus };

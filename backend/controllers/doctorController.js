const Doctor = require('../models/Doctor');
const AppError = require('../utils/AppError');

// GET /api/v1/doctors  (public): list doctors with fees
// (node-cache with an X-Cache header is added in Phase 5)
const getDoctors = async (req, res) => {
  const doctors = await Doctor.find().sort({ name: 1 }).select('-__v').lean();
  res.status(200).json({ success: true, count: doctors.length, doctors });
};

// PATCH /api/v1/doctors/:id  (doctor): toggle isAvailable
// Send { "isAvailable": true|false } to set it explicitly; an empty body flips it.
const toggleAvailability = async (req, res) => {
  const doctor = await Doctor.findById(req.params.id); // bad id -> CastError -> 400
  if (!doctor) throw new AppError('Doctor not found', 404);

  const { isAvailable } = req.body || {};
  doctor.isAvailable = typeof isAvailable === 'boolean' ? isAvailable : !doctor.isAvailable;
  await doctor.save();

  res.status(200).json({
    success: true,
    message: `${doctor.name} is now ${doctor.isAvailable ? 'available' : 'unavailable'}`,
    doctor,
  });
};

module.exports = { getDoctors, toggleAvailability };

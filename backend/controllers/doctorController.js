const Doctor = require('../models/Doctor');
const AppError = require('../utils/AppError');
const { cache, CACHE_KEYS } = require('../utils/cache');

// GET /api/v1/doctors  (public): list doctors with fees
// Served from node-cache for 60s. X-Cache header: MISS = from MongoDB, HIT = from cache.
const getDoctors = async (req, res) => {
  const cached = cache.get(CACHE_KEYS.DOCTORS);
  if (cached) {
    res.set('X-Cache', 'HIT');
    return res.status(200).json(cached);
  }

  const doctors = await Doctor.find().sort({ name: 1 }).select('-__v').lean();
  const body = { success: true, count: doctors.length, doctors };

  cache.set(CACHE_KEYS.DOCTORS, body); // uses the default 60s TTL
  res.set('X-Cache', 'MISS');
  res.status(200).json(body);
};

// PATCH /api/v1/doctors/:id  (doctor): toggle isAvailable
// Send { "isAvailable": true|false } to set it explicitly; an empty body flips it.
const toggleAvailability = async (req, res) => {
  const doctor = await Doctor.findById(req.params.id); // bad id -> CastError -> 400
  if (!doctor) throw new AppError('Doctor not found', 404);

  const { isAvailable } = req.body || {};
  doctor.isAvailable = typeof isAvailable === 'boolean' ? isAvailable : !doctor.isAvailable;
  await doctor.save();

  // Cache invalidation: the next GET /doctors is a MISS and shows the new availability
  cache.del(CACHE_KEYS.DOCTORS);

  res.status(200).json({
    success: true,
    message: `${doctor.name} is now ${doctor.isAvailable ? 'available' : 'unavailable'}`,
    doctor,
  });
};

module.exports = { getDoctors, toggleAvailability };

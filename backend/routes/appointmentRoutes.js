const express = require('express');
const {
  bookAppointment,
  getMyAppointments,
  cancelAppointment,
  updateStatus,
} = require('../controllers/appointmentController');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateAppointment = require('../middleware/validateAppointment');

const router = express.Router();

// Every appointment route needs a valid JWT
router.use(authGuard);

router.post('/', authorize('patient'), validateAppointment, bookAppointment);
router.get('/my', authorize('patient'), getMyAppointments);
router.patch('/:id/cancel', cancelAppointment); // ownership checked in the controller (403)
router.patch('/:id/status', authorize('doctor'), updateStatus);

module.exports = router;

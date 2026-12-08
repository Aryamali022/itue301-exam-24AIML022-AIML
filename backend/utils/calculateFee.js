const { VIDEO_FEE_RATE } = require('../config/constants');

// Fee rule: the doctor's consultationFee, or 80% of it for a video visit,
// rounded to the nearest rupee. Example: ₹500 doctor, video visit = ₹400.
const calculateFee = (consultationFee, visitType) =>
  visitType === 'video' ? Math.round(consultationFee * VIDEO_FEE_RATE) : consultationFee;

module.exports = calculateFee;

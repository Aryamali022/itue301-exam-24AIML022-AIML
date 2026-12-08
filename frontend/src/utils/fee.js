import { VIDEO_FEE_RATE } from './constants'

// Fee rule: consultationFee, or 80% of it for a video visit, rounded to the nearest rupee.
// Example: ₹500 doctor, video visit = ₹400.
export const calculateFee = (consultationFee, visitType) =>
  visitType === 'video' ? Math.round(consultationFee * VIDEO_FEE_RATE) : consultationFee

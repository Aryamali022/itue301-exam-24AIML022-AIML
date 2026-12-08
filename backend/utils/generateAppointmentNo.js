// Unique, readable appointment number: "MS" + timestamp + 3 random digits
// e.g. MS1765180800123482
const generateAppointmentNo = () => {
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `MS${Date.now()}${random}`;
};

module.exports = generateAppointmentNo;

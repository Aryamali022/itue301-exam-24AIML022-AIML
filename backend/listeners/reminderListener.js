const appointmentEvents = require('../events/appointmentEvents');
const { EVENTS } = require('../events/appointmentEvents');

const SMS_DELAY_MS = 2000;
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const now = () => new Date().toISOString();

// Simulates sending an SMS reminder. It takes 2 seconds, but runs in the
// background: the API has already sent its 201 response by the time it ends.
const sendReminder = async ({ appointmentNo, doctorName, date, timeSlot }) => {
  try {
    console.log(`[REMINDER] start ${now()} ${appointmentNo}: ${doctorName} on ${date} at ${timeSlot}`);

    await delay(SMS_DELAY_MS); // pretend to call an SMS gateway

    // Set SIMULATE_REMINDER_FAILURE=true in .env to show that a failure is caught
    if (process.env.SIMULATE_REMINDER_FAILURE === 'true') {
      throw new Error('SMS gateway timeout (simulated)');
    }

    console.log(`[REMINDER] done  ${now()} ${appointmentNo}: SMS sent`);
  } catch (err) {
    // Never let a reminder failure crash the server
    console.error(`[REMINDER] failed ${now()} ${appointmentNo}: ${err.message}`);
  }
};

appointmentEvents.on(EVENTS.BOOKED, sendReminder);

module.exports = { sendReminder };

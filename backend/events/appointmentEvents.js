const EventEmitter = require('events');

// Custom event bus for appointment-related background work.
// captureRejections: if an async listener ever rejects, the error is routed
// to the 'error' event below instead of becoming an unhandled rejection.
class AppointmentEvents extends EventEmitter {
  constructor() {
    super({ captureRejections: true });

    // Without an 'error' listener, an emitted 'error' would crash the process
    this.on('error', (err) => {
      console.error(`[EVENT ERROR] ${new Date().toISOString()} ${err.message}`);
    });
  }
}

// Event names in one place so emitters and listeners never mistype them
AppointmentEvents.BOOKED = 'appointment-booked';

// Export ONE shared instance: every require() gets the same emitter
module.exports = new AppointmentEvents();
module.exports.EVENTS = { BOOKED: AppointmentEvents.BOOKED };

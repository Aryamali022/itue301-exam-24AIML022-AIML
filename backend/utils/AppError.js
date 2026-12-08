// An error that carries an HTTP status code.
// Throw it from a controller and the global error handler turns it into
// { success: false, message } with that status.
class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
  }
}

module.exports = AppError;

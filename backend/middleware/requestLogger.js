// Global request logger.
// Prints: [METHOD] [PATH] [STATUS] [RESPONSE-TIME ms]
// res.on('finish') fires after the response has been sent, so the final
// status code and the full response time are known at that point.
const requestLogger = (req, res, next) => {
  const start = process.hrtime.bigint();

  res.on('finish', () => {
    const ms = Number(process.hrtime.bigint() - start) / 1e6;
    console.log(`[${req.method}] [${req.originalUrl}] [${res.statusCode}] [${ms.toFixed(2)} ms]`);
  });

  next();
};

module.exports = requestLogger;

require('dotenv').config({ quiet: true });

const app = require('./app');
const connectDB = require('./config/db');

// Register background event listeners once at startup
require('./listeners/reminderListener');

const PORT = process.env.PORT || 5000;

const start = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
};

start();

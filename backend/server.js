require('dotenv').config({ path: '../.env.local' });
const express = require('express');
const cors = require('cors');
const apiRoutes = require('./src/routes/index');
const { globalApiLimiter } = require('./src/middleware/rateLimiter');
const { errorHandler } = require('./src/middleware/errorHandler');

const app = express();

app.use(cors());
app.use(express.json());

// Apply rate limiting to all /api routes
app.use('/api', globalApiLimiter);
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
require('dotenv').config();

const app = express();

// Middleware
app.use(helmet());
app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
}));
app.use(express.json());
app.use(morgan('dev'));

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Routes
app.use('/api/auth', require('./routes/auth'));
// app.use('/api/contractors', require('./routes/contractors')); // Legacy DynamoDB route - removed
app.use('/api/invoices', require('./routes/invoices'));
app.use('/api/paystubs', require('./routes/paystubs'));
app.use('/api/statements', require('./routes/statements'));
app.use('/api/people', require('./routes/people'));
app.use('/api/operations', require('./routes/operations'));
app.use('/api/finance', require('./routes/finance'));
app.use('/api/documents', require('./routes/documents'));
app.use('/api/comms', require('./routes/communications'));
app.use('/api/pdf', require('./routes/pdf'));
app.use('/api/email', require('./routes/email'));





// Basic 404 handler
app.use((req, res) => {
    res.status(404).json({ error: 'Not Found' });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Internal Server Error' });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

module.exports = app;

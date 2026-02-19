require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const connectDB = require('./config/db');
const initializeAdmin = require('./config/initAdmin');

const app = express();


connectDB();


initializeAdmin();


app.use(cors({
  origin: function(origin, callback) {
    
    if (!origin) return callback(null, true);
    
    
    callback(null, true);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));


app.use('/uploads', express.static(path.join(__dirname, 'uploads')));




app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});


app.use('/api/auth', require('./routes/auth'));
app.use('/api/tokens', require('./routes/tokens'));
app.use('/api/complaints', require('./routes/complaints'));


app.get('/api/health', (req, res) => {
  res.json({ 
    message: 'Student Complaint System API',
    status: 'running',
    environment: process.env.NODE_ENV || 'development',
    timestamp: new Date().toISOString()
  });
});




app.use(/^\/api\/.*/, (req, res) => {
  res.status(404).json({ 
    message: 'API route not found',
    path: req.path
  });
});


app.use((err, req, res, next) => {
  console.error(' Server Error:', err.message);
  console.error(err.stack);
  
  res.status(err.status || 500).json({ 
    message: err.message || 'Server error',
    error: process.env.NODE_ENV === 'development' ? err.stack : 'Internal server error'
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, '0.0.0.0', () => {
  
  console.log(` Server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(` Admin Email: ${process.env.ADMIN_EMAIL || 'admin@12345'}`);
  
});


process.on('unhandledRejection', (err) => {
  console.error(' Unhandled Promise Rejection:', err);
});


process.on('uncaughtException', (err) => {
  console.error(' Uncaught Exception:', err);
  process.exit(1);
});

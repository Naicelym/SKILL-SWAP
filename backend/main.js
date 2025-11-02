console.log('Starting...');

import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import connectDB from './config/db.js';
import userRoutes from './routes/userRoutes.js';
import skillRoutes from './routes/skillRoutes.js';
import path from 'path';

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.get('/', (req, res) => {
    res.send('SkillSwap API is running');
});

app.use('/api/users', userRoutes);
app.use('/api/skills', skillRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Error caught:', err);
    res.status(500).json({ 
        message: 'Server error',
    });
});


const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`✅ Server running on http://localhost:${PORT}`);
});

connectDB().catch(err => console.error('DB Error:', err.message));
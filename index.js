require('dotenv').config();

const express = require('express');
const cors = require('cors');

const app = express();

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const adminRoutes = require('./routes/adminRoutes');
const homeRoutes = require('./routes/homeRoutes');

const { uploadImage } = require('./middleware/upload');
const errorHandler = require('./middleware/errorHandler');

// Middleware
app.use(cors());
app.use(express.json());
app.use('/api/home', homeRoutes);
app.use('/uploads', express.static('uploads'));
app.use(errorHandler);

// Test Route
app.get('/', (req, res) => {
    res.send('Mandir Backend API Running...');
});

// Port
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});



app.get('/test-db', async (req, res) => {
    try {
        await prisma.$connect();
        res.send('Database connected successfully');
    } catch (error) {
        res.status(500).send('DB connection failed');
    }
});

// Test Upload API
app.post('/upload-image', uploadImage.single('file'), (req, res) => {
    res.json({
        message: "File uploaded",
        file: req.file
    });
});

app.use('/api/admin', adminRoutes);
require('dotenv').config();

const express = require('express');
const cors = require('cors');

const app = express();

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Routes
const adminRoutes = require('./routes/adminRoutes');
const homeRoutes = require('./routes/homeRoutes');
const userRoutes = require('./routes/userRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const mandirRoutes = require('./routes/mandirRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const subcategoryRoutes = require('./routes/subcategoryRoutes');
const contentRoutes = require('./routes/contentRoutes');
const aartiBhajanRoutes = require('./routes/aartiBhajanRoutes');

const templeCategoryRoutes = require('./routes/templeCategory.routes');
const templeRoutes = require('./routes/temple.routes');
const templeTimingRoutes = require('./routes/templeTiming.routes');

const pujaRoutes = require('./routes/puja.routes');
const pujaBookingRoutes = require("./routes/pujaBooking.routes");

const adminUserRoutes = require("./routes/adminUser.routes");

const yogaHomeRoutes = require('./routes/yogaHome.routes');
const yogaTeacherRoutes = require('./routes/yogaTeacher.routes');
const yogaClassRoutes = require('./routes/yogaClass.routes');
const yogaClassScheduleRoutes = require('./routes/yogaClassSchedule.routes');
const yogaRetreatRoutes = require('./routes/yogaRetreat.routes');
const yogaWorkshopRoutes =  require('./routes/yogaWorkshop.routes');
const yogaProgramRoutes =  require('./routes/yogaProgram.routes');

// for app
const yogaPublicRoutes = require('./routes/yogaPublic.routes');

// Middleware
const errorHandler = require('./middleware/errorHandler');

// Global middleware
app.use(cors());
app.use(express.json());

// Static uploads
app.use('/uploads', express.static('uploads'));

// Routes
app.use('/api/admin', adminRoutes);
app.use('/api/home', homeRoutes);
app.use('/api/user', userRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/mandir', mandirRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/subcategories', subcategoryRoutes);
app.use('/api/content', contentRoutes);
app.use('/api/aarti-bhajan', aartiBhajanRoutes);

// New Temple APIs
app.use('/api/temple-categories', templeCategoryRoutes);
app.use('/api/temples', templeRoutes);
app.use('/api', templeTimingRoutes);

app.use('/api/pujas', pujaRoutes);
app.use("/api/puja-bookings", pujaBookingRoutes);

app.use("/api/admin/users", adminUserRoutes);

app.use('/api/admin/yoga/home', yogaHomeRoutes);
app.use('/api/admin/yoga/teachers', yogaTeacherRoutes);
app.use('/api/admin/yoga/classes', yogaClassRoutes);
app.use('/api/admin/yoga', yogaClassScheduleRoutes);
app.use('/api/admin/yoga/retreats', yogaRetreatRoutes);
app.use('/api/admin/yoga/workshops', yogaWorkshopRoutes);
app.use('/api/admin/yoga/programs', yogaProgramRoutes);

// for app
app.use('/api/yoga', yogaPublicRoutes);

// Test Route
app.get('/', (req, res) => {
    res.send('Mandir Backend API Running...');
});

// Database Test
app.get('/test-db', async (req, res, next) => {
    try {
        await prisma.$connect();

        res.status(200).json({
            success: true,
            message: 'Database connected successfully'
        });
    } catch (error) {
        console.error('DATABASE CONNECTION ERROR:', error);
        next(error);
    }
});

// Error Handler
// IMPORTANT: This must be AFTER all routes
app.use(errorHandler);

// Port
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
if (process.env.NODE_ENV !== 'production') {
    require('dotenv').config();
}

const express = require('express')
const app = express();
const port = process.env.PORT
const mongoose = require('mongoose')
const cors = require('cors')
const cookieParser = require('cookie-parser')
const userRoutes = require('./routes/userRoutes');
const profileRoutes = require('./routes/profileRoutes');
const productRoutes = require('./routes/productRoutes');
const cartRoutes = require('./routes/cartRoutes');
const addressRoutes = require('./routes/addressRoutes');
const payRoutes = require('./routes/payRoutes');

const AppError = require('./utils/AppError');
const { isLoggedIn } = require('./middleware/auth');
const { catchAsync } = require('./utils/catchAsync');
const User = require('./models/User');




mongoose.connect(process.env.DB_URL).then(() => {
    console.log(`Mongo connection active `)
}).catch((err) => {
    console.log(`Mongo failed because`, err)
})

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors({
    origin: process.env.CLIENT_URL,
    credentials: true
}));
app.use(cookieParser());

app.use(express.json({
    verify: (req, res, buf) => { req.rawBody = buf }
}))

const cleanPayload = (obj) => {
    if (!obj || typeof obj !== 'object') return;
    for (const key of Object.keys(obj)) {
        if (key.startsWith('$')) {
            delete obj[key];
        } else {
            cleanPayload(obj[key]);
        }
    }
};

app.use((req, res, next) => {
    cleanPayload(req.body);
    cleanPayload(req.params);
    cleanPayload(req.query);
    next();
})


app.use('/products', productRoutes)
app.use('/cart', cartRoutes)
app.use('/', userRoutes)
app.use('/profile', profileRoutes)
app.use('/addresses', addressRoutes)
app.use('/orders', payRoutes)


app.get('/check-auth', isLoggedIn, catchAsync(async (req, res) => {
    const user = await User.findById(req.user.userId).select('-password')
    res.json({
        isLoggedIn: true,
        user
    })
}))


app.post('/logout', async (req, res) => {
    res.clearCookie('token')
    res.json({
        message: 'Logged Out'
    })
})

app.all(/(.*)/, (req, res, next) => {
    next(new AppError('Page not found', 404))
})

app.use((err, req, res, next) => {
    console.error('CRASHING ROUTE:', req.method, req.originalUrl, err.message);
    if (res.headersSent) {
        return next(err);
    }
    const statusCode = err.statusCode || 500;
    res.status(statusCode).json({
        message: err.message || 'Internal Server Error',
    });
});
app.use((err, req, res, next) => {

    console.error(err); // ← log full error server-side for debugging

    // Invalid MongoDB ObjectId


    if (err.name === "CastError") {
        return res.status(400).json({
            message: `Invalid ID: ${err.value} is not a valid ID`
        });
    }

    // Mongoose validation errors (missing required fields, etc)
    if (err.name === "ValidationError") {
        const messages = Object.values(err.errors).map(e => e.message);
        return res.status(400).json({ message: messages.join(", ") });
    }

    // Duplicate key error (e.g. unique email/username already exists)
    if (err.code === 11000) {
        const field = Object.keys(err.keyValue)[0];
        return res.status(409).json({ message: `${field} already exists` });
    }


    // Multer file upload errors
    if (err.name === "MulterError") {
        return res.status(400).json({ message: err.message });
    }

    const { statusCode = 500, message = 'something went wrong' } = err;
    res.status(statusCode).json({ statusCode, message })
})


app.listen(port, () => {
    console.log(`Server running on ${port}`)
})
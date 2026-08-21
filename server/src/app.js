require('dotenv').config();
const express = require('express')
const http = require('http')
const socketio = require('socket.io')
const mongoose = require('mongoose')
const cookieParser = require('cookie-parser')
const cors = require('cors')
const authRoutes = require("./routes/authRoutes")
const userRoutes = require("./routes/userRoutes")
const listingRoutes = require("./routes/listingRoutes")
const reservationRoutes = require("./routes/reservationRoutes")
const reviewRoutes = require("./routes/reviewRoutes")
const notificationRoutes = require("./routes/notificationRoutes")
const reportRoutes = require("./routes/reportRoutes")
const adminRoutes = require("./routes/adminRoutes")
const conversationRoutes = require("./routes/conversationRoutes")
const messageRoutes = require("./routes/messageRoutes")
const setupSocket = require("./socket")

const app = express()
const server = http.createServer(app)
const io = socketio(server, {
    cors: {
        origin: "http://localhost:5173",
        credentials: true
    }
});
setupSocket(io);
app.set("io", io);

mongoose.connect("mongodb://localhost:27017/hostelhub")
    .then(() => console.log("MongoDB connected"))
    .catch((err) => console.log("MongoDB connection error:", err));

app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}));
app.use(express.json())
app.use(cookieParser())

app.get('/',(req,res)=>{
    res.json({
        message : "Welcome to HostelHub API"
    })
})

app.use('/api/auth',authRoutes);
app.use('/api/users',userRoutes);
app.use('/api/listings',listingRoutes);
app.use('/api/reservations',reservationRoutes);
app.use('/api/reviews',reviewRoutes);
app.use('/api/notifications',notificationRoutes);
app.use('/api/reports',reportRoutes);
app.use('/api/admin',adminRoutes);
app.use('/api/conversations',conversationRoutes);
app.use('/api/conversations',messageRoutes);

const PORT = process.env.PORT || 3000;
server.listen(PORT,()=>{
    console.log(`server running on port ${PORT}`);
})
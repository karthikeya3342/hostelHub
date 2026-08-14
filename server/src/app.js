require('dotenv').config();
const express = require('express')
const mongoose = require('mongoose')
const cookieParser = require('cookie-parser')
const authRoutes = require("./routes/authRoutes")
const userRoutes = require("./routes/userRoutes")
const listingRoutes = require("./routes/listingRoutes")

const app = express()
mongoose.connect("mongodb://localhost:27017/hostelhub")
    .then(() => console.log("MongoDB connected"))
    .catch((err) => console.log("MongoDB connection error:", err));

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

app.listen(3000,()=>{
    console.log("server running on port 3000");
})
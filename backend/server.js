require('dotenv').config();
const express = require('express');
const nodemailer = require('nodemailer');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(bodyParser.json());

const PORT = 5000;

// Allowed emails (only these users can receive OTPs)
const allowedEmails =  [
    "user1@example.com",
    "user2@example.com",
    "vu2f2223063@pvppcoe.ac.in",
    "pingalwadsankalp1729@gmail.com"       // Add another email here
];

// Store OTPs temporarily
const otpStore = {};

// Configure nodemailer
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER, 
        pass: process.env.EMAIL_PASS 
    }
});

// API to Send OTP
app.post('/send-otp', (req, res) => {
    const { email } = req.body;

    if (!allowedEmails.includes(email)) {
        return res.status(403).json({ message: "Your email doesn't have access to the system." });
    }

    const otp = Math.floor(10000 + Math.random() * 90000); // Generate 5-digit OTP
    otpStore[email] = otp;

    const mailOptions = {
        from: process.env.EMAIL_USER,
        to: email,
        subject: "Your OTP for Steganography Decryption",
        text: `Your OTP is: ${otp}. It is valid for 5 minutes.`
    };

    transporter.sendMail(mailOptions, (error, info) => {
        if (error) {
            console.log(error);
            return res.status(500).json({ message: "Error sending OTP." });
    }
        res.json({ message: "OTP sent successfully." });
    });
});

// API to Verify OTP
app.post('/verify-otp', (req, res) => {
    const { email, otp } = req.body;

    if (otpStore[email] && otpStore[email] == otp) {
        delete otpStore[email]; 
        res.json({ success: true, message: "OTP verified successfully." });
    } else {
        res.status(400).json({ success: false, message: "Invalid OTP or expired OTP." });
    }
});

// Start the Server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

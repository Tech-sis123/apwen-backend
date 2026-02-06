const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const cors = require('cors');

dotenv.config();

const app = express();

// Middleware
app.use(express.json({ limit: '10mb' }));
app.use(cors()); // ← in production: cors({ origin: 'https://apwenunilag.vercel.app' })

// Models
const Member = require('./models/Member');

// MongoDB connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected successfully'))
  .catch((err) => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });

// Health check
app.get('/', (req, res) => {
  res.json({ message: 'APWEN Unilag Backend is running' });
});

// ────────────────────────────────────────────────
//                CREATE MEMBER ENDPOINT
// ────────────────────────────────────────────────
app.post('/api/members', async (req, res) => {
  try {
    const data = req.body;

    // Basic validation (you can make this more strict later)
    if (!data.fullName || !data.email) {
      return res.status(400).json({
        success: false,
        message: 'fullName and email are required fields',
      });
    }

    // Optional: normalize some fields
    if (data.email) {
      data.email = data.email.toLowerCase().trim();
    }
    if (data.matricNumber) {
      data.matricNumber = data.matricNumber.trim();
    }
    if (data.session) {
      data.session = data.session.trim();
    }
    if (data.role) {
      data.role = data.role.toLowerCase().trim();
    }

    // Create and save
    const newMember = new Member(data);
    await newMember.save();

    res.status(201).json({
      success: true,
      message: 'Member created successfully',
      member: {
        id: newMember._id,
        fullName: newMember.fullName,
        email: newMember.email,
        matricNumber: newMember.matricNumber,
        session: newMember.session,
        role: newMember.role,
        createdAt: newMember.createdAt,
      },
    });
  } catch (error) {
    console.error('Error creating member:', error);

    // Handle MongoDB duplicate key errors
    if (error.code === 11000) {
      const field = Object.keys(error.keyValue)[0];
      let message = 'Duplicate entry';

      if (field === 'email') message = 'This email is already registered';
      if (field === 'matricNumber') message = 'This matric number is already registered';

      return res.status(409).json({
        success: false,
        message,
        field,
      });
    }

    // Other validation errors from Mongoose
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors,
      });
    }

    // Generic server error
    res.status(500).json({
      success: false,
      message: 'Failed to save member',
      error: error.message,
    });
  }
});

//get all members
app.get('/api/members', async (req, res) => {
  try {
    const members = await Member.find()
      .select('fullName email matricNumber faculty department level session role createdAt')
      .sort({ createdAt: -1 })
      .lean();

    res.json({
      success: true,
      count: members.length,
      members,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Could not fetch members',
      error: err.message,
    });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
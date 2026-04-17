const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { verifyToken } = require('../middleware/auth');

router.post('/register', async (req, res) => {
  try {
    const { 
      name, email, password, role, specialization,
      age, phone, gender, bloodGroup, experience, education, consultationFee 
    } = req.body;
    
    // Hard restriction for Admin creation
    if (role === 'admin' && email !== 'sruthi@gmail.com') {
      return res.status(403).json({ error: 'Unauthorized: Cannot register as admin with this email.' });
    }

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ error: 'Email already in use' });

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const isApproved = role === 'doctor' ? false : true; // Doctors need approval

    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      role,
      age,
      phone,
      gender,
      bloodGroup,
      specialization,
      experience,
      education,
      consultationFee,
      isApproved
    });

    await newUser.save();
    res.status(201).json({ message: 'User registered successfully!', isApproved });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password, role } = req.body;

    // Hard restriction for Admin login
    if (role === 'admin' && email !== 'sruthi@gmail.com') {
      return res.status(403).json({ error: 'Unauthorized: Only designated admin can login.' });
    }

    const user = await User.findOne({ email, role });
    if (!user) return res.status(400).json({ error: 'Invalid email or role' });

    const validPass = await bcrypt.compare(password, user.password);
    if (!validPass) return res.status(400).json({ error: 'Invalid password' });

    if (user.role === 'doctor' && !user.isApproved) {
      return res.status(403).json({ error: 'Your account is pending admin approval' });
    }

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET || 'fallbacksecret', { expiresIn: '1d' });
    
    // Return completely stripped user object for frontend consumption
    const userPayload = user.toObject();
    delete userPayload.password;

    res.json({ token, user: userPayload });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.put('/profile', verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const { 
      name, phone, age, gender, bloodGroup, 
      specialization, experience, education, consultationFee 
    } = req.body;

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { 
        name, phone, age, gender, bloodGroup,
        specialization, experience, education, consultationFee
      },
      { new: true, runValidators: true }
    );

    if (!updatedUser) return res.status(404).json({ error: 'User not found' });

    const userPayload = updatedUser.toObject();
    delete userPayload.password;

    res.json({ message: 'Profile updated successfully', user: userPayload });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;

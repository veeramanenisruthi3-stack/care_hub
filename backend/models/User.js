const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['admin', 'doctor', 'patient'], required: true },
  
  // Common User profile data
  age: { type: Number },
  phone: { type: String },

  // Specific to patient
  gender: { type: String, enum: ['Male', 'Female', 'Other'] },
  bloodGroup: { type: String },

  // Specific to doctor
  specialization: { type: String },
  experience: { type: Number }, // Years
  education: { type: String }, // Degrees
  isApproved: { type: Boolean, default: false }, // Admin needs to approve doctors
  consultationFee: { type: Number }, // Doctor consultation fee
  
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', UserSchema);

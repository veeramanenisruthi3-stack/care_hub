const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const { verifyToken, verifyRole } = require('../middleware/auth');

// Doctor Dashboard Stats
router.get('/dashboard', verifyToken, verifyRole(['doctor']), async (req, res) => {
  try {
    // Get distinct patients treated by this doctor
    const uniquePatientsArray = await Appointment.distinct("patientId", { doctorId: req.user.id });
    const uniquePatients = uniquePatientsArray.length;

    const completedAppointments = await Appointment.countDocuments({ doctorId: req.user.id, status: 'completed' });
    const pendingAppointments = await Appointment.countDocuments({ doctorId: req.user.id, status: 'pending' });

    res.json({ uniquePatients, completedAppointments, pendingAppointments });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Daily Queue (Appointments based on specific date)
router.get('/queue', verifyToken, verifyRole(['doctor']), async (req, res) => {
  try {
    // If a date is provided in the query string, use it, otherwise use current date
    const targetDate = req.query.date ? new Date(req.query.date) : new Date();
    targetDate.setHours(0, 0, 0, 0);
    const tomorrow = new Date(targetDate);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const appointments = await Appointment.find({
      doctorId: req.user.id,
      date: { $gte: targetDate, $lt: tomorrow }
    }).populate('patientId', 'name email').sort({ date: -1 });

    res.json(appointments);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Search Patient
router.get('/search-patient', verifyToken, verifyRole(['doctor']), async (req, res) => {
  try {
    const { name } = req.query;
    // 1. Find matching patients
    const patients = await User.find({ role: 'patient', name: { $regex: name, $options: 'i' } }).select('_id name email');
    
    const patientIds = patients.map(p => p._id);

    // 2. Load all appointments for these matching patients (specifically for this doctor)
    // Though maybe the doctor wants to see all appointments for this patient regardless of doctor? 
    // Usually a doctor can only see records for treatments they gave, but let's assume they can see the patient's full medical history.
    const appointments = await Appointment.find({ patientId: { $in: patientIds } })
      .populate('patientId', 'name email')
      .populate('doctorId', 'name specialization')
      .sort({ date: -1 });

    res.json(appointments);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Confirm / Complete appointment and Add Prescription
router.put('/appointments/:id', verifyToken, verifyRole(['doctor']), async (req, res) => {
  try {
    const { status, prescription, medications } = req.body;
    const appointment = await Appointment.findOne({ _id: req.params.id, doctorId: req.user.id });
    
    if (!appointment) return res.status(404).json({ error: 'Appointment not found' });
    
    if (status) appointment.status = status;
    if (prescription) appointment.prescription = prescription;
    
    // Add structured medications
    if (medications && Array.isArray(medications)) {
      appointment.medications = medications;
    }
    
    await appointment.save();
    res.json({ message: 'Appointment updated successfully', appointment });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;

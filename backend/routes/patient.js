const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const { verifyToken, verifyRole } = require('../middleware/auth');

// Get doctors list for booking
router.get('/doctors', verifyToken, verifyRole(['patient']), async (req, res) => {
  try {
    const doctors = await User.find({ role: 'doctor', isApproved: true }).select('-password');
    res.json(doctors);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Book an appointment
router.post('/appointments', verifyToken, verifyRole(['patient']), async (req, res) => {
  try {
    const { doctorId, date } = req.body;
    const appointment = new Appointment({
      patientId: req.user.id,
      doctorId,
      date
    });
    await appointment.save();
    res.status(201).json({ message: 'Appointment booked successfully', appointment });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get own appointments
router.get('/appointments', verifyToken, verifyRole(['patient']), async (req, res) => {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .populate('doctorId', 'name specialization')
      .sort({ date: -1 });
    res.json(appointments);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Update appointment (Cancel / Reschedule)
router.put('/appointments/:id', verifyToken, verifyRole(['patient']), async (req, res) => {
  try {
    const { status, date, cancelReason } = req.body; 
    const appointment = await Appointment.findOne({ _id: req.params.id, patientId: req.user.id });
    
    if (!appointment) return res.status(404).json({ error: 'Appointment not found' });
    
    if (status) appointment.status = status;
    if (date) {
      appointment.date = date; // For rescheduling
      appointment.status = 'pending'; // Require doctor confirmation again
    }
    if (cancelReason) appointment.cancelReason = cancelReason;
    
    await appointment.save();
    res.json({ message: 'Appointment updated successfully', appointment });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Hide / Delete a specific medication
router.put('/appointments/:id/medications/:medId', verifyToken, verifyRole(['patient']), async (req, res) => {
  try {
    const appointment = await Appointment.findOne({ _id: req.params.id, patientId: req.user.id });
    if (!appointment) return res.status(404).json({ error: 'Appointment not found' });

    const med = appointment.medications.id(req.params.medId);
    if (!med) return res.status(404).json({ error: 'Medication not found' });

    med.isDeletedByUser = true;
    await appointment.save();

    res.json({ message: 'Medication marked as completed/deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;

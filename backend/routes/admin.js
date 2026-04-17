const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { verifyToken, verifyRole } = require('../middleware/auth');

// Get dashboard stats
router.get('/dashboard', verifyToken, verifyRole(['admin']), async (req, res) => {
  try {
    const totalDoctors = await User.countDocuments({ role: 'doctor', isApproved: true });
    const totalPatients = await User.countDocuments({ role: 'patient' });
    const pendingDoctors = await User.find({ role: 'doctor', isApproved: false }).select('-password');
    
    // Top Doctors aggregation based on appointment counts
    // Assuming 'Appointment' is available. We need to require it!
    const Appointment = require('../models/Appointment');

    const completedAppointments = await Appointment.countDocuments({ status: 'completed' });
    const pendingAppointments = await Appointment.countDocuments({ status: 'pending' });

    let topDoctorsRaw = await Appointment.aggregate([
      { $group: { _id: "$doctorId", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 3 } // Let's return top 3 doctors
    ]);

    // Populate doctor names
    const topDoctors = await Promise.all(
      topDoctorsRaw.map(async (doc) => {
        const user = await User.findById(doc._id).select('name specialization');
        return { count: doc.count, doctor: user };
      })
    );

    // Fetch list of active doctors
    const activeDoctors = await User.find({ role: 'doctor', isApproved: true }).select('-password');

    res.json({ totalDoctors, totalPatients, pendingDoctors, topDoctors, activeDoctors, completedAppointments, pendingAppointments });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Approve a doctor
router.post('/approve-doctor/:id', verifyToken, verifyRole(['admin']), async (req, res) => {
  try {
    const doctor = await User.findByIdAndUpdate(req.params.id, { isApproved: true }, { new: true });
    if (!doctor) return res.status(404).json({ error: 'Doctor not found' });
    res.json({ message: 'Doctor approved successfully', doctor });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Reject a doctor
router.post('/reject-doctor/:id', verifyToken, verifyRole(['admin']), async (req, res) => {
  try {
    const doctor = await User.findByIdAndDelete(req.params.id);
    if (!doctor) return res.status(404).json({ error: 'Doctor not found' });
    res.json({ message: 'Doctor rejected and deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;

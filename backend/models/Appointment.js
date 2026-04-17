const mongoose = require('mongoose');

const MedicationSchema = new mongoose.Schema({
  tabletName: { type: String, required: true },
  dosage: { type: String, required: true },
  duration: { type: String, required: true },
  timing: { type: String, required: true },
  note: { type: String },
  isDeletedByUser: { type: Boolean, default: false } // Controlled by patient
});

const AppointmentSchema = new mongoose.Schema({
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, required: true },
  status: { 
    type: String, 
    enum: ['pending', 'confirmed', 'completed', 'cancelled'], 
    default: 'pending' 
  },
  cancelReason: { type: String }, // Provided by patient if they cancel
  prescription: { type: String }, // Legacy
  medications: [MedicationSchema], // Structured prescriptions
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Appointment', AppointmentSchema);

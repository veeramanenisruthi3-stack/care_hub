import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../api';
import { LogOut, Activity, CalendarPlus, Clock, XCircle, Calendar as CalendarIcon, RefreshCw, Pill, CheckCircle2, Edit } from 'lucide-react';

const PatientDashboard = () => {
  const { user, logout, updateUser } = useContext(AuthContext);
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Booking Form State
  const [selectedDoctor, setSelectedDoctor] = useState('');
  const [appointmentDate, setAppointmentDate] = useState('');
  const [appointmentTime, setAppointmentTime] = useState('');

  // Modals state
  const [cancelModal, setCancelModal] = useState({ isOpen: false, id: null, reason: '' });
  const [rescheduleModal, setRescheduleModal] = useState({ isOpen: false, id: null, date: '', time: '' });
  
  // Profile Edit
  const [isEditProfile, setIsEditProfile] = useState(false);
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    age: user?.age || '',
    gender: user?.gender || '',
    bloodGroup: user?.bloodGroup || ''
  });

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    const result = await updateUser(profileData);
    if (result.success) {
      alert('Profile updated successfully!');
      setIsEditProfile(false);
    } else {
      alert(result.message);
    }
  };

  const fetchData = async () => {
    try {
      const [docRes, apptRes] = await Promise.all([
        api.get('/patient/doctors'),
        api.get('/patient/appointments')
      ]);
      setDoctors(docRes.data);
      setAppointments(apptRes.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleBook = async (e) => {
    e.preventDefault();
    try {
      const dateTime = new Date(`${appointmentDate}T${appointmentTime}`);
      await api.post('/patient/appointments', {
        doctorId: selectedDoctor,
        date: dateTime
      });
      alert('Appointment booked effectively!');
      // Reset form
      setSelectedDoctor('');
      setAppointmentDate('');
      setAppointmentTime('');
      fetchData();
    } catch (error) {
      alert('Failed to book appointment');
    }
  };

  const handleCancelSubmit = async () => {
    if (!cancelModal.reason.trim()) {
      alert("Please provide a reason for cancellation.");
      return;
    }
    
    try {
      await api.put(`/patient/appointments/${cancelModal.id}`, { 
        status: 'cancelled',
        cancelReason: cancelModal.reason
      });
      setCancelModal({ isOpen: false, id: null, reason: '' });
      fetchData();
    } catch (error) {
      alert('Failed to cancel');
    }
  };

  const handleRescheduleSubmit = async () => {
    if (!rescheduleModal.date || !rescheduleModal.time) {
      alert("Please select both a new date and time.");
      return;
    }

    try {
      const dateTime = new Date(`${rescheduleModal.date}T${rescheduleModal.time}`);
      await api.put(`/patient/appointments/${rescheduleModal.id}`, { 
        date: dateTime 
      });
      setRescheduleModal({ isOpen: false, id: null, date: '', time: '' });
      fetchData();
      alert('Appointment rescheduled successfully!');
    } catch (error) {
      alert('Failed to reschedule');
    }
  };

  const deleteMedication = async (apptId, medId) => {
    if (window.confirm("Mark this medication course as finished/deleted?")) {
      try {
        await api.put(`/patient/appointments/${apptId}/medications/${medId}`);
        fetchData();
      } catch (error) {
        alert("Action failed.");
      }
    }
  };

  if (loading) return <div className="flex justify-center items-center h-screen bg-slate-50">Loading...</div>;

  // Extract flattened active prescriptions list for the dedicated section
  const activePrescriptions = [];
  appointments.forEach(appt => {
    if (appt.medications && appt.medications.length > 0) {
       appt.medications.forEach(med => {
         if (!med.isDeletedByUser) {
            activePrescriptions.push({ ...med, appointmentId: appt._id, doctor: appt.doctorId?.name, date: appt.date });
         }
       });
    }
  });

  return (
    <div className="min-h-screen bg-slate-50 relative">
      <nav className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center gap-2 text-sky-600 font-bold text-xl">
              <Activity className="h-6 w-6" /> Patient Portal
            </div>
            <div className="flex items-center gap-4">
               <span className="text-sm text-slate-600 font-medium">Hello, {user.name}</span>
               <button onClick={logout} className="p-2 rounded-md text-slate-400 hover:text-slate-500 hover:bg-slate-100"><LogOut className="h-5 w-5" /></button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-8">

        {/* My Medical Profile Widget */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden mb-8">
          <div className="p-6 md:p-8 flex flex-col md:flex-row items-center md:items-start gap-6 md:gap-8">
            <div className="w-24 h-24 bg-sky-100 rounded-full flex items-center justify-center text-sky-600 flex-shrink-0 ring-4 ring-white shadow-md">
              <span className="text-3xl font-bold">{user.name?.charAt(0).toUpperCase()}</span>
            </div>
            <div className="flex-1 text-center md:text-left w-full">
              <div className="flex flex-col md:flex-row md:items-center justify-between mb-2">
                <h2 className="text-2xl font-bold text-slate-900">{user.name}</h2>
                <button 
                  onClick={() => setIsEditProfile(true)}
                  className="mt-2 md:mt-0 flex items-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium rounded-xl transition shadow-sm"
                >
                  <Edit className="w-4 h-4"/> Edit Profile
                </button>
              </div>
              <p className="text-sm text-slate-500 mb-4">{user.email}</p>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100">
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Age</p>
                  <p className="font-bold text-slate-800">{user.age || '--'} yrs</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Gender</p>
                  <p className="font-bold text-slate-800">{user.gender || '--'}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Blood Group</p>
                  <p className="font-bold text-slate-800">{user.bloodGroup || '--'}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Phone</p>
                  <p className="font-bold text-slate-800">{user.phone || '--'}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Dedicated Active Prescriptions Section */}
        {activePrescriptions.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden mb-8">
            <div className="px-6 py-5 border-b border-slate-200 bg-sky-50 flex items-center gap-2">
              <Pill className="h-5 w-5 text-sky-600" />
              <h3 className="text-lg font-bold text-sky-900">My Active Prescriptions</h3>
            </div>
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {activePrescriptions.map(med => (
                <div key={med._id} className="border border-sky-100 rounded-xl p-5 bg-white shadow-sm relative group hover:shadow-md transition-shadow">
                   <div className="flex justify-between items-start mb-3">
                     <div>
                       <h4 className="font-bold text-slate-800 flex items-center gap-2 text-lg">
                          {med.tabletName}
                       </h4>
                       <span className="inline-block mt-1 bg-sky-100 text-sky-800 text-xs font-semibold px-2 py-0.5 rounded-full">
                         {med.dosage}
                       </span>
                     </div>
                     <button 
                       onClick={() => deleteMedication(med.appointmentId, med._id)}
                       title="Finish Course / Delete"
                       className="text-slate-300 hover:text-green-600 transition-colors"
                     >
                       <CheckCircle2 className="w-6 h-6" />
                     </button>
                   </div>
                   
                   <div className="space-y-2 mt-4 text-sm text-slate-600">
                     <p><strong className="text-slate-700">Duration:</strong> {med.duration}</p>
                     <p><strong className="text-slate-700">Timing:</strong> {med.timing}</p>
                     {med.note && (
                       <div className="mt-2 text-xs italic  bg-amber-50 border-l-2 border-amber-300 p-2 text-amber-800">
                         <strong>Doctor's Note:</strong> "{med.note}"
                       </div>
                     )}
                   </div>
                   
                   <p className="mt-4 text-xs text-slate-400">Prescribed by Dr. {med.doctor} on {new Date(med.date).toLocaleDateString()}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Book Appointment Form */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 h-fit">
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-sky-50 p-2 rounded-lg text-sky-600">
                <CalendarPlus className="w-5 h-5"/>
              </div>
              <h2 className="text-lg font-semibold text-slate-900">Book New</h2>
            </div>

            <form onSubmit={handleBook} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Select Doctor</label>
                <select 
                  required
                  value={selectedDoctor}
                  onChange={(e) => setSelectedDoctor(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 outline-none"
                >
                  <option value="" disabled>Choose a doctor</option>
                  {doctors.map(doc => (
                    <option key={doc._id} value={doc._id}>
                      Dr. {doc.name} - {doc.specialization} (${doc.consultationFee || 'N/A'})
                    </option>
                  ))}
                </select>
                {selectedDoctor && (
                  <div className="mt-3 p-4 bg-sky-50/50 rounded-xl border border-sky-100">
                    {(() => {
                      const doc = doctors.find(d => d._id === selectedDoctor);
                      if (!doc) return null;
                      return (
                        <div className="text-sm text-slate-700 space-y-1.5">
                          <p><strong className="text-slate-900 font-semibold">Specialization:</strong> {doc.specialization}</p>
                          <p><strong className="text-slate-900 font-semibold">Experience:</strong> {doc.experience} Years</p>
                          <p><strong className="text-slate-900 font-semibold">Education:</strong> {doc.education}</p>
                          <p><strong className="text-slate-900 font-semibold">Consultation Fee:</strong> ${doc.consultationFee || 'N/A'}</p>
                        </div>
                      )
                    })()}
                  </div>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Date</label>
                <input 
                  type="date" 
                  required
                  value={appointmentDate}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setAppointmentDate(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Time</label>
                <input 
                  type="time" 
                  required
                  value={appointmentTime}
                  onChange={(e) => setAppointmentTime(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 outline-none"
                />
              </div>
              <button type="submit" className="w-full py-2.5 bg-sky-600 text-white rounded-xl hover:bg-sky-700 transition font-medium">
                Confirm Booking
              </button>
            </form>
          </div>

          {/* My Appointments List */}
          <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="px-6 py-5 border-b border-slate-200 bg-slate-50">
              <h3 className="text-lg font-medium text-slate-900">My Appointments</h3>
            </div>
            <div className="divide-y divide-slate-100 max-h-[600px] overflow-y-auto">
              {appointments.length === 0 ? (
                <div className="p-6 text-center text-slate-500">You have no upcoming appointments.</div>
              ) : (
                appointments.map(appt => {
                  const dateObj = new Date(appt.date);
                  return (
                    <div key={appt._id} className="p-6 hover:bg-slate-50 transition">
                      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                        <div>
                          <p className="font-semibold text-lg text-slate-900">Dr. {appt.doctorId?.name}</p>
                          <p className="text-sm text-slate-500 mb-2">{appt.doctorId?.specialization}</p>
                          <div className="flex flex-wrap gap-3">
                            <span className="inline-flex items-center gap-1 text-sm text-slate-600 bg-white border border-slate-200 px-2.5 py-1 rounded-lg shadow-sm">
                              <CalendarIcon className="w-4 h-4"/> {dateObj.toLocaleDateString()}
                            </span>
                            <span className="inline-flex items-center gap-1 text-sm text-slate-600 bg-white border border-slate-200 px-2.5 py-1 rounded-lg shadow-sm">
                              <Clock className="w-4 h-4"/> {dateObj.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                            </span>
                          </div>
                        </div>
                        <div className="flex flex-col items-start sm:items-end gap-3">
                          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold
                            ${appt.status === 'completed' ? 'bg-green-100 text-green-800' : 
                              appt.status === 'confirmed' ? 'bg-sky-100 text-sky-800' : 
                              appt.status === 'cancelled' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'}`}
                          >
                            {appt.status.toUpperCase()}
                          </span>
                          
                          {(appt.status === 'pending' || appt.status === 'confirmed') && (
                            <div className="flex items-center gap-2 mt-1">
                              <button 
                                onClick={() => setRescheduleModal({ isOpen: true, id: appt._id, date: '', time: '' })} 
                                className="px-3 py-1.5 text-sm font-medium text-sky-700 bg-sky-50 hover:bg-sky-100 rounded-lg flex items-center gap-1 transition-colors"
                              >
                                <RefreshCw className="w-4 h-4"/> Reschedule
                              </button>
                              <button 
                                onClick={() => setCancelModal({ isOpen: true, id: appt._id, reason: '' })} 
                                className="px-3 py-1.5 text-sm font-medium text-red-700 bg-red-50 hover:bg-red-100 rounded-lg flex items-center gap-1 transition-colors"
                              >
                                <XCircle className="w-4 h-4"/> Cancel
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      {appt.cancelReason && appt.status === 'cancelled' && (
                        <div className="mt-4 p-3 bg-red-50 rounded-lg border border-red-100">
                          <p className="text-xs font-semibold text-red-800 uppercase tracking-wider mb-1">Reason for Cancellation</p>
                          <p className="text-sm text-red-900">{appt.cancelReason}</p>
                        </div>
                      )}

                      {/* Display legacy plain prescriptions if any */}
                      {appt.prescription && (!appt.medications || appt.medications.length === 0) && (
                        <div className="mt-4 p-4 bg-sky-50 rounded-lg border border-sky-100">
                          <p className="text-xs font-semibold text-sky-800 uppercase tracking-wider mb-1">Prescription Notes</p>
                          <p className="text-sm text-sky-900 whitespace-pre-wrap">{appt.prescription}</p>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>

        </div>
      </main>

      {/* Cancellation Modal */}
      {cancelModal.isOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl">
            <h3 className="text-lg font-bold mb-2">Cancel Appointment</h3>
            <p className="text-sm text-slate-600 mb-4">Please provide a reason for cancelling this appointment.</p>
            <textarea 
              rows={3}
              value={cancelModal.reason}
              onChange={(e) => setCancelModal({...cancelModal, reason: e.target.value})}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 mb-4 resize-none"
              placeholder="E.g., I'm feeling better, scheduling conflict..."
              required
            />
            <div className="flex justify-end gap-3">
              <button 
                onClick={() => setCancelModal({ isOpen: false, id: null, reason: '' })} 
                className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
              >
                Go Back
              </button>
              <button 
                onClick={handleCancelSubmit} 
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors shadow-sm"
              >
                Confirm Cancellation
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reschedule Modal */}
      {rescheduleModal.isOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl">
            <h3 className="text-lg font-bold mb-2 flex items-center gap-2"><RefreshCw className="w-5 h-5 text-sky-600" /> Reschedule Appointment</h3>
            <p className="text-sm text-slate-600 mb-4">Select a new date and time for your appointment.</p>
            
            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">New Date</label>
                <input 
                  type="date" 
                  min={new Date().toISOString().split('T')[0]}
                  value={rescheduleModal.date}
                  onChange={(e) => setRescheduleModal({...rescheduleModal, date: e.target.value})}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">New Time</label>
                <input 
                  type="time" 
                  value={rescheduleModal.time}
                  onChange={(e) => setRescheduleModal({...rescheduleModal, time: e.target.value})}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 outline-none"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <button 
                onClick={() => setRescheduleModal({ isOpen: false, id: null, date: '', time: '' })} 
                className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleRescheduleSubmit} 
                className="px-4 py-2 bg-sky-600 text-white rounded-lg hover:bg-sky-700 transition-colors shadow-sm"
              >
                Confirm Reschedule
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Profile Modal */}
      {isEditProfile && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2"><Edit className="w-5 h-5 text-sky-600" /> Edit Profile</h3>
            <form onSubmit={handleProfileUpdate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                <input type="text" required value={profileData.name} onChange={e => setProfileData({...profileData, name: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Age</label>
                  <input type="number" value={profileData.age} onChange={e => setProfileData({...profileData, age: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Gender</label>
                  <select value={profileData.gender} onChange={e => setProfileData({...profileData, gender: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 outline-none">
                    <option value="">Select</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Blood Group</label>
                  <input type="text" value={profileData.bloodGroup} onChange={e => setProfileData({...profileData, bloodGroup: e.target.value})} placeholder="e.g. O+" className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number</label>
                  <input type="text" value={profileData.phone} onChange={e => setProfileData({...profileData, phone: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 outline-none" />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setIsEditProfile(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-sky-600 text-white rounded-lg hover:bg-sky-700 transition-colors shadow-sm">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default PatientDashboard;

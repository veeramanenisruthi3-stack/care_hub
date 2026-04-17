import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../api';
import { LogOut, Activity, Users, CalendarCheck, Search, CheckCircle, FileText, Calendar as CalendarIcon, Clock, Plus, Trash2, Pill, Edit } from 'lucide-react';

const DoctorDashboard = () => {
  const { user, logout, updateUser } = useContext(AuthContext);
  const [stats, setStats] = useState({ uniquePatients: 0, completedAppointments: 0, pendingAppointments: 0 });
  const [queue, setQueue] = useState([]);
  const [queueDate, setQueueDate] = useState(new Date().toISOString().split('T')[0]);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  
  const [loading, setLoading] = useState(true);
  
  // Treatment Modal States
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [medications, setMedications] = useState([]);
  const [currentMed, setCurrentMed] = useState({
    tabletName: '',
    dosage: '',
    duration: '',
    timing: '',
    note: ''
  });

  // Profile Edit
  const [isEditProfile, setIsEditProfile] = useState(false);
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    age: user?.age || '',
    specialization: user?.specialization || '',
    experience: user?.experience || '',
    education: user?.education || '',
    consultationFee: user?.consultationFee || ''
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

  const fetchDashboardStats = async () => {
    try {
      const statsRes = await api.get('/doctor/dashboard');
      setStats(statsRes.data);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchQueue = async () => {
    try {
      const queueRes = await api.get(`/doctor/queue?date=${queueDate}`);
      setQueue(queueRes.data);
      setLoading(false);
    } catch (error) {
      console.error(error);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  useEffect(() => {
    fetchQueue();
  }, [queueDate]);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery) {
      setSearchResults([]);
      return;
    }
    try {
      const res = await api.get(`/doctor/search-patient?name=${searchQuery}`);
      setSearchResults(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const addMedication = () => {
    if (!currentMed.tabletName || !currentMed.dosage || !currentMed.duration || !currentMed.timing) {
      alert("Please fill out all required medication fields (Tablet, Dosage, Duration, Timing)");
      return;
    }
    setMedications([...medications, currentMed]);
    setCurrentMed({ tabletName: '', dosage: '', duration: '', timing: '', note: '' });
  };

  const removeMedication = (index) => {
    const newMeds = [...medications];
    newMeds.splice(index, 1);
    setMedications(newMeds);
  };

  const submitTreatment = async (id) => {
    try {
      // If they typed something but forgot to click '+'
      let finalMeds = [...medications];
      if (currentMed.tabletName && currentMed.dosage && currentMed.duration && currentMed.timing) {
         finalMeds.push(currentMed);
      }

      await api.put(`/doctor/appointments/${id}`, { 
        status: 'completed', 
        medications: finalMeds 
      });
      setSelectedAppointment(null);
      setMedications([]);
      setCurrentMed({ tabletName: '', dosage: '', duration: '', timing: '', note: '' });
      fetchQueue();
      fetchDashboardStats();
    } catch (error) {
      alert('Error saving treatment');
    }
  };

  const justConfirm = async (id) => {
    try {
      await api.put(`/doctor/appointments/${id}`, { status: 'confirmed' });
      fetchQueue();
    } catch (error) {
      alert('Error confirming appointment');
    }
  }

  if (loading) return <div className="flex justify-center items-center h-screen bg-slate-50">Loading...</div>;

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center gap-2 text-sky-600 font-bold text-xl">
              <Activity className="h-6 w-6" /> Doctor Portal
            </div>
            <div className="flex items-center gap-4">
               <span className="text-sm text-slate-600 font-medium whitespace-nowrap">Dr. {user.name}</span>
               <button onClick={logout} className="p-2 rounded-md text-slate-400 hover:text-slate-500 hover:bg-slate-100"><LogOut className="h-5 w-5" /></button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* My Profile Widget */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden mb-8">
          <div className="p-6 md:p-8 flex flex-col md:flex-row items-center md:items-start gap-6 md:gap-8">
            <div className="w-24 h-24 bg-sky-100 rounded-full flex items-center justify-center text-sky-600 flex-shrink-0 ring-4 ring-white shadow-md">
              <span className="text-3xl font-bold">{user.name?.charAt(0).toUpperCase()}</span>
            </div>
            <div className="flex-1 text-center md:text-left w-full">
              <div className="flex flex-col md:flex-row md:items-center justify-between mb-2">
                <h2 className="text-2xl font-bold text-slate-900">Dr. {user.name}</h2>
                <button 
                  onClick={() => setIsEditProfile(true)}
                  className="mt-2 md:mt-0 flex items-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium rounded-xl transition shadow-sm"
                >
                  <Edit className="w-4 h-4"/> Edit Profile
                </button>
              </div>
              <p className="text-sm text-slate-500 mb-4">{user.email}</p>
              
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100">
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Specialization</p>
                  <p className="font-bold text-slate-800">{user.specialization || '--'}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Experience</p>
                  <p className="font-bold text-slate-800">{user.experience ? `${user.experience} Years` : '--'}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Education</p>
                  <p className="font-bold text-slate-800">{user.education || '--'}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Consultation Fee</p>
                  <p className="font-bold text-slate-800">{user.consultationFee ? `$${user.consultationFee}` : '--'}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Phone</p>
                  <p className="font-bold text-slate-800">{user.phone || '--'}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Statistics Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatCard icon={<Users className="w-6 h-6 text-sky-600"/>} title="Unique Patients Treated" value={stats.uniquePatients || 0} />
          <StatCard icon={<CheckCircle className="w-6 h-6 text-green-600"/>} title="Completed Appointments" value={stats.completedAppointments || 0} />
          <StatCard icon={<CalendarCheck className="w-6 h-6 text-amber-600"/>} title="Pending Appointments" value={stats.pendingAppointments || 0} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Daily Queue */}
          <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <h3 className="text-lg font-medium text-slate-900">Appointment Queue</h3>
              <div className="flex items-center gap-2">
                <label className="text-sm font-medium text-slate-600">Filter By Date:</label>
                <input 
                  type="date"
                  value={queueDate}
                  onChange={(e) => setQueueDate(e.target.value)}
                  className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-sky-500 outline-none"
                />
              </div>
            </div>

            <div className="divide-y divide-slate-100 max-h-[500px] overflow-y-auto w-full">
              {queue.length === 0 ? (
                <div className="p-6 text-center text-slate-500">No appointments found for {queueDate}.</div>
              ) : (
                queue.map((appt) => (
                  <div key={appt._id} className="p-6 hover:bg-slate-50 transition-colors">
                    <div className="flex flex-col sm:flex-row sm:justify-between items-start sm:items-center gap-4">
                      <div>
                        <p className="font-semibold text-slate-900 text-lg">{appt.patientId?.name || "Unknown Patient"}</p>
                        <p className="text-sm text-slate-500 mb-2">Time: {new Date(appt.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium 
                          ${appt.status === 'completed' ? 'bg-green-100 text-green-800' : 
                            appt.status === 'confirmed' ? 'bg-sky-100 text-sky-800' : 
                            appt.status === 'cancelled' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'}`}>
                          {appt.status.toUpperCase()}
                        </span>
                      </div>
                      
                      <div className="flex flex-col sm:flex-row gap-2">
                        {appt.status === 'pending' && (
                           <button onClick={() => justConfirm(appt._id)} className="px-3 py-1.5 bg-sky-600 text-white text-sm rounded-lg hover:bg-sky-700 flex items-center justify-center gap-1 shadow-sm">
                             <CheckCircle className="w-4 h-4"/> Confirm
                           </button>
                        )}
                        {(appt.status === 'confirmed' || appt.status === 'pending') && (
                           <button onClick={() => { setSelectedAppointment(appt); setMedications([]); setCurrentMed({ tabletName: '', dosage: '', duration: '', timing: '', note: '' }); }} className="px-3 py-1.5 border border-sky-600 text-sky-600 text-sm rounded-lg hover:bg-sky-50 flex items-center justify-center gap-1">
                             <FileText className="w-4 h-4"/> Add Prescription & Complete
                           </button>
                        )}
                      </div>
                    </div>

                    {appt.cancelReason && appt.status === 'cancelled' && (
                      <div className="mt-3 p-3 bg-red-50 rounded-lg">
                        <span className="text-xs font-semibold text-red-800 uppercase block mb-1">Reason for cancellation</span>
                        <span className="text-sm text-red-900">{appt.cancelReason}</span>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Advanced Search Patient */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 h-fit">
            <div className="px-6 py-5 border-b border-slate-200 bg-slate-50">
              <h3 className="text-lg font-medium text-slate-900">Patient Medical History</h3>
            </div>
            <div className="p-6">
              <form onSubmit={handleSearch} className="flex flex-col gap-3 mb-6">
                <p className="text-sm text-slate-500">Search to view all past and future appointments for a specific patient.</p>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    placeholder="Patient Name..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="flex-1 px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 w-full"
                  />
                  <button type="submit" className="p-2 bg-sky-600 text-white rounded-lg hover:bg-sky-700 transition flex-shrink-0">
                    <Search className="w-5 h-5"/>
                  </button>
                </div>
              </form>

              <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
                {searchResults.length === 0 && searchQuery !== '' && (
                  <p className="text-sm text-center text-slate-500 py-4">No appointments found matching this name.</p>
                )}
                
                {searchResults.map((appt) => {
                  const dObj = new Date(appt.date);
                  return (
                  <div key={appt._id} className="p-4 border border-slate-200 rounded-xl bg-slate-50 shadow-sm">
                    <div className="flex justify-between items-start mb-2">
                      <p className="font-bold text-slate-900 text-sm">{appt.patientId?.name}</p>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-slate-200 text-slate-800`}>
                          {appt.status.toUpperCase()}
                      </span>
                    </div>

                    <div className="flex gap-4 text-xs text-slate-500 mb-3">
                      <span className="flex items-center gap-1"><CalendarIcon className="w-3 h-3"/> {dObj.toLocaleDateString()}</span>
                      <span className="flex items-center gap-1"><Clock className="w-3 h-3"/> {dObj.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                    </div>
                    
                    <div className="mb-2">
                      <span className="text-xs font-semibold text-slate-700">Doctor: </span>
                      <span className="text-xs text-slate-600">Dr. {appt.doctorId?.name}</span>
                    </div>

                    {/* Render structured medications if they exist */}
                    {appt.medications && appt.medications.length > 0 ? (
                      <div className="mt-3 pt-3 border-t border-slate-200 space-y-2">
                        <span className="text-xs font-semibold uppercase tracking-wider text-sky-800 block mb-1">Prescribed Medications</span>
                        {appt.medications.map((med, idx) => (
                           <div key={idx} className="bg-white p-2 rounded border border-sky-100 shadow-sm">
                             <div className="flex items-center justify-between">
                                <span className="font-bold text-sky-900 text-xs flex items-center gap-1"><Pill className="w-3 h-3 text-sky-600"/> {med.tabletName}</span>
                                <span className="text-xs text-slate-500">{med.dosage}</span>
                             </div>
                             <p className="text-xs text-slate-600 mt-1">Take for {med.duration} - {med.timing}</p>
                             {med.note && <p className="text-xs text-slate-500 mt-1 italic border-l-2 border-slate-200 pl-2">"{med.note}"</p>}
                           </div>
                        ))}
                      </div>
                    ) : appt.prescription && (
                      <div className="mt-3 pt-3 border-t border-slate-200">
                        <span className="text-xs font-semibold uppercase tracking-wider text-sky-800 block mb-1">Legacy Notes</span>
                        <p className="text-xs text-slate-700 whitespace-pre-wrap">{appt.prescription}</p>
                      </div>
                    )}
                  </div>
                )})}
              </div>
            </div>
          </div>
        </div>

      </main>

      {/* Modern Prescriptions Modal */}
      {selectedAppointment && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-2xl p-6 max-w-2xl w-full shadow-2xl my-8">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-xl font-bold text-slate-900">Complete Treatment</h3>
                <p className="text-sm text-slate-600">Add medications for {selectedAppointment.patientId?.name}</p>
              </div>
              <button onClick={() => setSelectedAppointment(null)} className="text-slate-400 hover:text-slate-600">
                <LogOut className="w-5 h-5 rotate-180" />
              </button>
            </div>
            
            {/* Added Medications List */}
            {medications.length > 0 && (
              <div className="mb-6 space-y-2 max-h-48 overflow-y-auto">
                <h4 className="text-sm font-semibold text-slate-700">Added Medications:</h4>
                {medications.map((med, idx) => (
                  <div key={idx} className="flex justify-between items-center p-3 bg-sky-50 border border-sky-100 rounded-lg">
                    <div>
                      <p className="font-semibold text-sm text-sky-900">{med.tabletName} ({med.dosage})</p>
                      <p className="text-xs text-sky-700">{med.duration} - {med.timing}</p>
                    </div>
                    <button onClick={() => removeMedication(idx)} className="text-red-500 hover:text-red-700">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Form to add a new medication */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 mb-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Tablet / Medicine Name*</label>
                  <input type="text" value={currentMed.tabletName} onChange={e => setCurrentMed({...currentMed, tabletName: e.target.value})} placeholder="e.g. Paracetamol" className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Dosage*</label>
                  <input type="text" value={currentMed.dosage} onChange={e => setCurrentMed({...currentMed, dosage: e.target.value})} placeholder="e.g. 500mg, 10ml" className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Duration*</label>
                  <input type="text" value={currentMed.duration} onChange={e => setCurrentMed({...currentMed, duration: e.target.value})} placeholder="e.g. 5 days, 48 hours" className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Timing / Frequency*</label>
                  <input type="text" value={currentMed.timing} onChange={e => setCurrentMed({...currentMed, timing: e.target.value})} placeholder="e.g. Morning & Night, after meals" className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 outline-none" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Doctor's Note (Optional)</label>
                <textarea rows={2} value={currentMed.note} onChange={e => setCurrentMed({...currentMed, note: e.target.value})} placeholder="Any special instructions for taking this medicine..." className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 outline-none resize-none" />
              </div>
              <button type="button" onClick={addMedication} className="w-full py-2 border border-slate-300 text-slate-700 hover:bg-slate-200 transition-colors rounded-lg flex items-center justify-center gap-2 text-sm font-semibold shadow-sm bg-white">
                <Plus className="w-4 h-4"/> Add Medication to Prescription List
              </button>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
              <button onClick={() => setSelectedAppointment(null)} className="px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-xl transition-colors">Cancel</button>
              <button onClick={() => submitTreatment(selectedAppointment._id)} className="px-5 py-2.5 text-sm font-medium bg-sky-600 text-white rounded-xl hover:bg-sky-700 transition-colors flex items-center gap-2 shadow-md">
                <CheckCircle className="w-4 h-4"/> Finalize & Mark Completed
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Profile Modal */}
      {isEditProfile && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-2xl p-6 max-w-lg w-full shadow-2xl my-8">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2"><Edit className="w-5 h-5 text-sky-600" /> Edit Profile</h3>
            <form onSubmit={handleProfileUpdate} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                  <input type="text" required value={profileData.name} onChange={e => setProfileData({...profileData, name: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number</label>
                  <input type="text" value={profileData.phone} onChange={e => setProfileData({...profileData, phone: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 outline-none" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Age</label>
                  <input type="number" value={profileData.age} onChange={e => setProfileData({...profileData, age: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Consultation Fee</label>
                  <input type="number" value={profileData.consultationFee} onChange={e => setProfileData({...profileData, consultationFee: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 outline-none" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Specialization</label>
                  <input type="text" value={profileData.specialization} onChange={e => setProfileData({...profileData, specialization: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Experience (Years)</label>
                  <input type="number" value={profileData.experience} onChange={e => setProfileData({...profileData, experience: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 outline-none" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Education</label>
                <input type="text" value={profileData.education} onChange={e => setProfileData({...profileData, education: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 outline-none" />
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

const StatCard = ({ icon, title, value }) => (
  <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
    <div className="flex items-center gap-4">
      <div className="bg-sky-50 w-12 h-12 rounded-xl flex items-center justify-center">{icon}</div>
      <div>
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <p className="text-2xl font-bold text-slate-900 leading-tight">{value}</p>
      </div>
    </div>
  </div>
);

export default DoctorDashboard;

import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../api';
import { Check, X, LogOut, Users, Activity, UserPlus, FileHeart, Award } from 'lucide-react';

const AdminDashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const [stats, setStats] = useState({ totalDoctors: 0, totalPatients: 0, pendingDoctors: [], topDoctors: [] });
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      const res = await api.get('/admin/dashboard');
      setStats(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleApprove = async (id) => {
    try {
      await api.post(`/admin/approve-doctor/${id}`);
      fetchDashboardData(); // Refresh list
    } catch (error) {
      alert('Error approving doctor');
    }
  };

  const handleReject = async (id) => {
    if (window.confirm('Are you sure you want to reject and delete this application?')) {
      try {
        await api.post(`/admin/reject-doctor/${id}`);
        fetchDashboardData();
      } catch (error) {
        alert('Error rejecting doctor');
      }
    }
  };

  if (loading) return <div className="flex justify-center items-center h-screen bg-slate-50 text-slate-500">Loading Dashboard...</div>;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Navbar */}
      <nav className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center gap-2 text-sky-600 font-bold text-xl">
              <Activity className="h-6 w-6" /> Care Hub Admin
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-slate-600 font-medium">Hello, {user.name}</span>
              <button 
                onClick={logout}
                className="inline-flex items-center justify-center p-2 rounded-md text-slate-400 hover:text-slate-500 hover:bg-slate-100 transition-colors"
                title="Logout"
              >
                <LogOut className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 flex items-center gap-4">
            <div className="bg-sky-50 w-12 h-12 rounded-xl flex items-center justify-center">
              <FileHeart className="text-sky-600 h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Total Patients</p>
              <p className="text-2xl font-bold text-slate-900">{stats.totalPatients || 0}</p>
            </div>
          </div>
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 flex items-center gap-4">
            <div className="bg-green-50 w-12 h-12 rounded-xl flex items-center justify-center">
              <Check className="text-green-600 h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Completed Appts</p>
              <p className="text-2xl font-bold text-slate-900">{stats.completedAppointments || 0}</p>
            </div>
          </div>
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 flex items-center gap-4">
            <div className="bg-amber-50 w-12 h-12 rounded-xl flex items-center justify-center">
              <Activity className="text-amber-600 h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Pending Appts</p>
              <p className="text-2xl font-bold text-slate-900">{stats.pendingAppointments || 0}</p>
            </div>
          </div>
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 flex items-center gap-4">
            <div className="bg-indigo-50 w-12 h-12 rounded-xl flex items-center justify-center">
              <Users className="text-indigo-600 h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Active Doctors</p>
              <p className="text-2xl font-bold text-slate-900">{stats.totalDoctors || 0}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Top Doctors Ranking */}
          <div className="bg-white shadow-sm rounded-2xl border border-slate-200 overflow-hidden h-fit">
            <div className="px-6 py-5 border-b border-slate-200 bg-slate-50 flex items-center gap-2">
              <Award className="h-5 w-5 text-amber-500" />
              <h3 className="text-lg leading-6 font-medium text-slate-900">Top Performing Doctors</h3>
            </div>
            <div className="p-4 space-y-3">
              {(!stats.topDoctors || stats.topDoctors.length === 0) ? (
                 <p className="text-sm text-slate-500">No data available yet.</p>
              ) : (
                 stats.topDoctors.map((rank, index) => (
                   <div key={rank.doctor?._id || index} className="flex items-center justify-between p-3 border border-slate-100 rounded-xl bg-slate-50">
                     <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-700 font-bold flex items-center justify-center text-sm shadow-sm ring-1 ring-amber-200">
                          #{index + 1}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900 text-sm">Dr. {rank.doctor?.name}</p>
                          <p className="text-xs text-slate-500">{rank.doctor?.specialization}</p>
                        </div>
                     </div>
                     <div className="text-right">
                       <p className="text-xs text-slate-500 font-medium">Appointments</p>
                       <p className="font-bold text-sky-600 text-lg leading-tight">{rank.count}</p>
                     </div>
                   </div>
                 ))
              )}
            </div>
          </div>

          <div className="lg:col-span-2 space-y-8">
            {/* Pending Approvals Table */}
            <div className="bg-white shadow-sm rounded-2xl border border-slate-200 overflow-hidden">
              <div className="px-6 py-5 border-b border-slate-200 bg-slate-50 flex items-center gap-2">
                 <UserPlus className="h-5 w-5 text-slate-500" />
                 <h3 className="text-lg leading-6 font-medium text-slate-900">Pending Doctor Registrations</h3>
              </div>
              
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200">
                  <thead className="bg-slate-50">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Name & Email</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Details</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Fee</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-slate-200">
                    {(!stats.pendingDoctors || stats.pendingDoctors.length === 0) ? (
                      <tr>
                        <td colSpan="4" className="px-6 py-8 text-center text-sm text-slate-500">No pending approvals at this time.</td>
                      </tr>
                    ) : (
                      stats.pendingDoctors.map((doc) => (
                        <tr key={doc._id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-slate-900">{doc.name}</div>
                            <div className="text-sm text-slate-500">{doc.email}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-slate-900">{doc.education} • {doc.experience} Years Exp.</div>
                            <div className="text-sm text-slate-500">{doc.specialization}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">
                            ${doc.consultationFee || 'N/A'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium flex gap-2">
                            <button 
                              onClick={() => handleApprove(doc._id)}
                              className="inline-flex items-center p-1.5 border border-transparent rounded-lg shadow-sm text-white bg-green-600 hover:bg-green-700 transition-colors"
                              title="Approve"
                            >
                              <Check className="h-4 w-4" />
                            </button>
                            <button 
                              onClick={() => handleReject(doc._id)}
                              className="inline-flex items-center p-1.5 border border-transparent rounded-lg shadow-sm text-white bg-red-600 hover:bg-red-700 transition-colors"
                              title="Reject"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Active Doctors Table */}
            <div className="bg-white shadow-sm rounded-2xl border border-slate-200 overflow-hidden">
              <div className="px-6 py-5 border-b border-slate-200 bg-slate-50 flex items-center gap-2">
                 <Users className="h-5 w-5 text-indigo-500" />
                 <h3 className="text-lg leading-6 font-medium text-slate-900">Active Doctors Available</h3>
              </div>
              
              <div className="overflow-x-auto max-h-[400px] overflow-y-auto">
                <table className="min-w-full divide-y divide-slate-200">
                  <thead className="bg-slate-50 sticky top-0">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Name & Info</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Credentials</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Fee</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-slate-200">
                    {(!stats.activeDoctors || stats.activeDoctors.length === 0) ? (
                      <tr>
                        <td colSpan="3" className="px-6 py-8 text-center text-sm text-slate-500">No active doctors.</td>
                      </tr>
                    ) : (
                      stats.activeDoctors.map((doc) => (
                        <tr key={doc._id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-slate-900">Dr. {doc.name}</div>
                            <div className="text-sm text-slate-500">{doc.email} • {doc.phone || 'No phone'}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-slate-900">{doc.education} • {doc.experience} Years Exp.</div>
                            <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                              {doc.specialization}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-slate-700">
                            ${doc.consultationFee || 'N/A'}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

      </main>
    </div>
  );
};

export default AdminDashboard;

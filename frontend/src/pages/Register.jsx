import { useState, useContext } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AuthContext } from '../context/AuthContext';
import { User, Mail, Lock, Activity, Briefcase, Phone, Calendar, Beaker, GraduationCap, Stethoscope } from 'lucide-react';

const Register = () => {
  const { role } = useParams(); // 'admin', 'doctor', 'patient'
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    age: '',
    gender: 'Other',
    bloodGroup: 'Unknown',
    specialization: '',
    experience: '',
    education: '',
    consultationFee: ''
  });
  
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);
    
    const result = await register(role, formData);
    if (!result.success) {
      setError(result.message);
    } else {
      if (role === 'doctor') {
        setSuccessMsg('Registration successful! Please wait for admin approval.');
      } else {
        navigate(`/login/${role}`);
      }
    }
    setLoading(false);
  };

  const portalName = role.charAt(0).toUpperCase() + role.slice(1);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 sm:px-6 lg:px-8 py-12 relative overflow-hidden">
      <div className="absolute top-0 left-1/2 w-full -translate-x-1/2 blur-3xl opacity-20 pointer-events-none">
        <div className="aspect-[1155/678] w-[72.1875rem] bg-gradient-to-tr from-[#0EA5E9] to-[#93C5FD]" />
      </div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="max-w-xl w-full space-y-8 bg-white p-10 rounded-3xl shadow-xl z-10 border border-slate-100"
      >
        <div className="text-center">
          <Link to="/" className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-sky-100 mb-4 transition-transform hover:scale-110">
            <Activity className="h-6 w-6 text-sky-600" />
          </Link>
          <h2 className="text-3xl font-extrabold text-slate-900">
            {portalName} Registration
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Create your Care Hub medical profile.
          </p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm border border-red-100 text-center">
            {error}
          </div>
        )}
        {successMsg && (
          <div className="bg-green-50 text-green-600 p-3 rounded-lg text-sm border border-green-100 text-center">
            {successMsg}
            <div className="mt-2">
              <Link to={`/login/${role}`} className="underline">Go to Login</Link>
            </div>
          </div>
        )}

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          
          <h3 className="text-lg font-bold text-slate-800 border-b border-slate-100 pb-2">Basic Info</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 ml-1 mb-1">Full Name</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-4 w-4 text-slate-400" />
                </div>
                <input type="text" required className="block w-full pl-10 pr-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-sky-500 sm:text-sm" placeholder="John Doe" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 ml-1 mb-1">Email address</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-4 w-4 text-slate-400" />
                </div>
                <input type="email" required className="block w-full pl-10 pr-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-sky-500 sm:text-sm" placeholder="you@example.com" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 ml-1 mb-1">Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-4 w-4 text-slate-400" />
                </div>
                <input type="password" required className="block w-full pl-10 pr-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-sky-500 sm:text-sm" placeholder="••••••••" value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 ml-1 mb-1">Phone Number</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Phone className="h-4 w-4 text-slate-400" />
                </div>
                <input type="text" required className="block w-full pl-10 pr-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-sky-500 sm:text-sm" placeholder="555-123-4567" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 ml-1 mb-1">Age</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Calendar className="h-4 w-4 text-slate-400" />
                </div>
                <input type="number" required className="block w-full pl-10 pr-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-sky-500 sm:text-sm" placeholder="e.g. 35" min="0" max="150" value={formData.age} onChange={(e) => setFormData({...formData, age: e.target.value})} />
              </div>
            </div>
          </div>

          {/* Dynamic Forms based on URL Role parameter */}
          {role === 'patient' && (
            <div className="bg-sky-50/70 p-5 rounded-2xl border border-sky-100 space-y-4 shadow-inner">
               <h3 className="text-sm font-bold text-sky-900 border-b border-sky-200 pb-2">Patient Details</h3>
               <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 ml-1 mb-1">Gender</label>
                    <select value={formData.gender} onChange={(e) => setFormData({...formData, gender: e.target.value})} className="w-full px-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-sky-500 sm:text-sm bg-white">
                       <option>Male</option><option>Female</option><option>Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 ml-1 mb-1">Blood Group</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                         <Beaker className="h-4 w-4 text-sky-500" />
                      </div>
                      <select value={formData.bloodGroup} onChange={(e) => setFormData({...formData, bloodGroup: e.target.value})} className="pl-10 w-full px-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-sky-500 sm:text-sm bg-white">
                         <option>Unknown</option>
                         <option>A+</option><option>A-</option>
                         <option>B+</option><option>B-</option>
                         <option>AB+</option><option>AB-</option>
                         <option>O+</option><option>O-</option>
                      </select>
                    </div>
                  </div>
               </div>
            </div>
          )}

          {role === 'doctor' && (
            <div className="bg-indigo-50/70 p-5 rounded-2xl border border-indigo-100 space-y-4 shadow-inner">
               <h3 className="text-sm font-bold text-indigo-900 border-b border-indigo-200 pb-2">Professional Info</h3>
               <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 ml-1 mb-1">Area of Specialization</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                         <Stethoscope className="h-4 w-4 text-indigo-400" />
                      </div>
                      <input type="text" required value={formData.specialization} onChange={(e) => setFormData({...formData, specialization: e.target.value})} className="block w-full pl-10 pr-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 sm:text-sm bg-white" placeholder="Cardiologist, Neurologist..." />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                     <div>
                       <label className="block text-xs font-semibold text-slate-700 ml-1 mb-1">Years Experience</label>
                       <div className="relative">
                         <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Briefcase className="h-4 w-4 text-indigo-400" />
                         </div>
                         <input type="number" required value={formData.experience} onChange={(e) => setFormData({...formData, experience: e.target.value})} className="block w-full pl-10 pr-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 sm:text-sm bg-white" placeholder="10" min="0" max="80" />
                       </div>
                     </div>
                     <div>
                       <label className="block text-xs font-semibold text-slate-700 ml-1 mb-1">Education Degrees</label>
                       <div className="relative">
                         <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <GraduationCap className="h-4 w-4 text-indigo-400" />
                         </div>
                         <input type="text" required value={formData.education} onChange={(e) => setFormData({...formData, education: e.target.value})} className="block w-full pl-10 pr-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 sm:text-sm bg-white" placeholder="MBBS, MD" />
                       </div>
                     </div>
                  </div>
                  <div className="mt-4">
                     <label className="block text-xs font-semibold text-slate-700 ml-1 mb-1">Consultation Fee ($)</label>
                     <div className="relative">
                       <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <Activity className="h-4 w-4 text-indigo-400" />
                       </div>
                       <input type="number" required value={formData.consultationFee} onChange={(e) => setFormData({...formData, consultationFee: e.target.value})} className="block w-full pl-10 pr-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 sm:text-sm bg-white" placeholder="e.g. 100" min="0" />
                     </div>
                   </div>
                </div>
             </div>
          )}

          <div>
            <button
              type="submit"
              disabled={loading || successMsg !== ''}
              className="group relative w-full flex justify-center py-3.5 px-4 mt-6 border border-transparent text-sm font-bold rounded-xl text-white bg-sky-600 hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 shadow-md transition-all transform hover:-translate-y-0.5 disabled:opacity-70"
            >
              {loading ? 'Creating Profile...' : 'Complete Registration'}
            </button>
          </div>
        </form>

        <div className="text-center mt-6 pt-4 border-t border-slate-100">
          <p className="text-sm text-slate-600">
            Already have an account?{' '}
            <Link to={`/login/${role}`} className="font-semibold text-sky-600 hover:text-sky-500 hover:underline transition-colors">
              Sign in
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default Register;

import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/AdminDashboard';
import DoctorDashboard from './pages/DoctorDashboard';
import PatientDashboard from './pages/PatientDashboard';

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
          {/* Main App Routes */}
          <Routes>
            <Route path="/" element={<Home />} />
            
            {/* Auth Routes setup parameterized so we don't have code duplication but keep separate URLs */}
            <Route path="/login/:role" element={<Login />} />
            <Route path="/register/:role" element={<Register />} />
            
            {/* Protected Routes */}
            <Route 
              path="/admin-dashboard/*" 
              element={<ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>} 
            />
            <Route 
              path="/doctor-dashboard/*" 
              element={<ProtectedRoute role="doctor"><DoctorDashboard /></ProtectedRoute>} 
            />
            <Route 
              path="/patient-dashboard/*" 
              element={<ProtectedRoute role="patient"><PatientDashboard /></ProtectedRoute>} 
            />
          </Routes>
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;

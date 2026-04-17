import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Activity, UserRound, Stethoscope, ShieldCheck } from 'lucide-react';

const Home = () => {
  return (
    <div className="min-h-screen bg-slate-50 overflow-hidden">
      {/* Hero Section */}
      <div className="relative isolate px-6 pt-14 lg:px-8">
        <div className="absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl sm:-top-80">
          <div className="relative left-[calc(50%-11rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 rotate-[30deg] bg-gradient-to-tr from-[#0EA5E9] to-[#3B82F6] opacity-30 sm:left-[calc(50%-30rem)] sm:w-[72.1875rem]" />
        </div>
        
        <div className="mx-auto max-w-2xl py-32 sm:py-48 lg:py-56">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center"
          >
            <div className="flex justify-center mb-6">
              <Activity className="h-16 w-16 text-sky-600" />
            </div>
            <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-6xl">
              Welcome to <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-600 to-blue-600">Care Hub</span>
            </h1>
            <p className="mt-6 text-lg leading-8 text-slate-600">
              Your comprehensive hospital management solution. Seamlessly connecting patients, doctors, and administration for better healthcare outcomes.
            </p>
            <div className="mt-10 flex items-center justify-center gap-x-6">
              <Link to="/login/patient" className="rounded-md bg-sky-600 px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-sky-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 transition-all">
                Patient Portal
              </Link>
              <Link to="/login/doctor" className="rounded-md bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 shadow-sm border border-slate-200 hover:bg-slate-50 transition-all">
                Doctor Portal
              </Link>
              <Link to="/login/admin" className="text-sm font-semibold leading-6 text-slate-900 hover:text-sky-600 transition-colors">
                Admin Access <span aria-hidden="true">→</span>
              </Link>
            </div>
          </motion.div>
        </div>
        
        {/* Features Preview */}
        <div className="mx-auto max-w-7xl px-6 lg:px-8 pb-24">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <FeatureCard 
              icon={<UserRound className="w-8 h-8 text-sky-600" />}
              title="For Patients"
              description="Book appointments easily, view your upcoming schedules, and manage your health timeline."
            />
            <FeatureCard 
              icon={<Stethoscope className="w-8 h-8 text-sky-600" />}
              title="For Doctors"
              description="Manage your daily queues, prescribe treatments, and keep track of your patient records."
            />
            <FeatureCard 
              icon={<ShieldCheck className="w-8 h-8 text-sky-600" />}
              title="For Administrators"
              description="Oversee hospital operations, manage doctor registrations, and gain valuable insights."
            />
          </div>
        </div>
      </div>
    </div>
  );
};

const FeatureCard = ({ icon, title, description }) => (
  <motion.div 
    whileHover={{ y: -5 }}
    className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm"
  >
    <div className="bg-sky-50 w-16 h-16 rounded-xl flex items-center justify-center mb-6">
      {icon}
    </div>
    <h3 className="text-lg font-semibold text-slate-900 mb-2">{title}</h3>
    <p className="text-sm text-slate-600">{description}</p>
  </motion.div>
);

export default Home;

import { ArrowRight, CheckCircle, Clock, Users, BarChart3, Shield, FileText, Calendar } from 'lucide-react';
import { ImageWithFallback } from '../components/figma/ImageWithFallback';

interface LandingPageProps {
  onShowLogin: () => void;
  onShowSignup?: () => void;
}

export function LandingPage({ onShowLogin, onShowSignup }: LandingPageProps) {
  const services = [
    {
      icon: <FileText className="w-8 h-8" />,
      title: 'Document Requests',
      description: 'Request transcripts, certificates, and other academic documents',
    },
    {
      icon: <Calendar className="w-8 h-8" />,
      title: 'Appointment Scheduling',
      description: 'Schedule consultations with faculty and staff members',
    },
    {
      icon: <Users className="w-8 h-8" />,
      title: 'Queue System',
      description: 'Real-time queue monitoring for walk-in services',
    },
    {
      icon: <Clock className="w-8 h-8" />,
      title: 'Request Tracking',
      description: 'Monitor the status of your service requests',
    },
  ];

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background Layers - Applied to entire page */}
      <div className="fixed inset-0 bg-gradient-to-br from-[#0f0f0f] via-[#1a1a1a] to-[#2b2b2b] -z-10"></div>

      {/* Diagonal Red Overlays */}
      <div className="fixed inset-0 overflow-hidden -z-10">
        <div className="absolute top-0 -right-1/4 w-[150%] h-[60%] bg-gradient-to-br from-[#d32f2f] to-[#b71c1c] opacity-20 transform rotate-[-15deg] origin-top-left"></div>
        <div className="absolute bottom-0 -left-1/4 w-[120%] h-[50%] bg-gradient-to-tr from-[#b71c1c] to-[#d32f2f] opacity-15 transform rotate-[-15deg] origin-bottom-right"></div>
      </div>

      {/* Wave Sections */}
      <div className="fixed inset-0 -z-10">
        <svg className="absolute bottom-0 left-0 w-full h-64 opacity-10" viewBox="0 0 1440 320" preserveAspectRatio="none">
          <path fill="#d32f2f" fillOpacity="1" d="M0,96L48,112C96,128,192,160,288,154.7C384,149,480,107,576,90.7C672,75,768,85,864,106.7C960,128,1056,160,1152,154.7C1248,149,1344,107,1392,85.3L1440,64L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"></path>
        </svg>
        <svg className="absolute top-0 right-0 w-full h-64 opacity-10 transform rotate-180" viewBox="0 0 1440 320" preserveAspectRatio="none">
          <path fill="#b71c1c" fillOpacity="1" d="M0,224L48,213.3C96,203,192,181,288,181.3C384,181,480,203,576,202.7C672,203,768,181,864,170.7C960,160,1056,160,1152,165.3C1248,171,1344,181,1392,186.7L1440,192L1440,0L1392,0C1344,0,1248,0,1152,0C1056,0,960,0,864,0C768,0,672,0,576,0C480,0,384,0,288,0C192,0,96,0,48,0L0,0Z"></path>
        </svg>
      </div>

      {/* Accent Highlights */}
      <div className="fixed top-20 right-20 w-96 h-96 bg-[#d32f2f] rounded-full opacity-5 blur-3xl -z-10"></div>
      <div className="fixed bottom-20 left-20 w-80 h-80 bg-[#b71c1c] rounded-full opacity-5 blur-3xl -z-10"></div>

      {/* Dark Overlay for Readability */}
      <div className="fixed inset-0 bg-black/30 -z-10"></div>

      {/* Header/Navigation */}
      <nav className="bg-black/50 backdrop-blur-md border-b border-red-900/30 shadow-2xl relative z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center gap-4">
              <ImageWithFallback
                src="https://i.imgur.com/HHuQQ0p.png"
                alt="UST CICS Logo"
                className="h-14 w-auto brightness-110"
              />
              <div className="border-l border-red-800/50 pl-4">
                <h1 className="text-2xl font-bold text-white tracking-tight">TRAIL</h1>
                <p className="text-sm text-gray-400">Thomasian Request and Issue Log</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {onShowSignup && (
                <button
                  onClick={onShowSignup}
                  className="border-2 border-red-600 text-red-500 hover:bg-red-600 hover:text-white px-6 py-2.5 rounded-lg transition-all font-medium"
                >
                  Create Account
                </button>
              )}
              <button
                onClick={onShowLogin}
                className="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white px-6 py-2.5 rounded-lg transition-all font-medium shadow-lg shadow-red-900/50"
              >
                Sign In
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center">
            <div className="mb-8">
              <ImageWithFallback
                src="https://i.imgur.com/HHuQQ0p.png"
                alt="UST CICS Logo"
                className="h-32 w-auto mx-auto brightness-110 drop-shadow-2xl"
              />
            </div>
            <h1 className="text-5xl md:text-6xl font-bold mb-6 text-white">
              Welcome to <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#d32f2f] to-[#b71c1c]">TRAIL</span>
            </h1>
            <p className="text-2xl md:text-3xl mb-3 text-gray-300 font-medium">
              University of Santo Tomas
            </p>
            <p className="text-xl md:text-2xl mb-10 text-gray-400">
              College of Information and Computing Sciences
            </p>

            {/* Glass Card */}
            <div className="max-w-3xl mx-auto bg-white/5 backdrop-blur-lg rounded-2xl p-8 mb-10 border border-white/10 shadow-2xl">
              <p className="text-lg leading-relaxed text-gray-300">
                TRAIL is the official service request management system for UST-CICS.
                Students, faculty, and staff can submit service requests, schedule appointments,
                and manage academic-related transactions through this centralized platform.
              </p>
            </div>

            <button
              onClick={onShowLogin}
              className="bg-gradient-to-r from-[#8B0000] to-[#A00000] hover:from-[#A00000] hover:to-[#B91010] text-white px-12 py-4 rounded-xl text-lg font-semibold transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 inline-flex items-center gap-2"
            >
              Access TRAIL Portal
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-16 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-white mb-2">Available Services</h2>
            <p className="text-gray-400">Manage your academic requests and transactions online</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {services.map((service, index) => (
              <div
                key={index}
                className="bg-white/5 backdrop-blur-lg rounded-lg p-6 border border-white/10 hover:border-red-600/50 transition-all hover:bg-white/10 shadow-xl"
              >
                <div className="w-16 h-16 bg-gradient-to-br from-red-600 to-red-700 rounded-lg flex items-center justify-center mb-4 text-white shadow-lg shadow-red-900/50">
                  {service.icon}
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">{service.title}</h3>
                <p className="text-gray-400 text-sm">{service.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-16 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-white mb-2">How It Works</h2>
            <p className="text-gray-400">Simple steps to submit and track your requests</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-red-600 to-red-700 text-white rounded-full flex items-center justify-center text-3xl font-bold mx-auto mb-4 shadow-xl shadow-red-900/50">
                1
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Sign In</h3>
              <p className="text-gray-400">
                Log in to your TRAIL account using your UST credentials
              </p>
            </div>
            <div className="text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-red-600 to-red-700 text-white rounded-full flex items-center justify-center text-3xl font-bold mx-auto mb-4 shadow-xl shadow-red-900/50">
                2
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Submit Request</h3>
              <p className="text-gray-400">
                Fill out the service request form or schedule an appointment
              </p>
            </div>
            <div className="text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-red-600 to-red-700 text-white rounded-full flex items-center justify-center text-3xl font-bold mx-auto mb-4 shadow-xl shadow-red-900/50">
                3
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Track Status</h3>
              <p className="text-gray-400">
                Monitor your request progress and receive updates in real-time
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* User Roles Section */}
      <section className="py-16 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-white mb-2">Who Can Use TRAIL</h2>
            <p className="text-gray-400">Different access levels for different users</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white/5 backdrop-blur-lg rounded-lg p-6 border-l-4 border-blue-500 hover:bg-white/10 transition-all shadow-xl">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-900/50">
                  <Users className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-bold text-white">Students</h3>
              </div>
              <ul className="space-y-2 text-gray-300">
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-blue-400 flex-shrink-0 mt-1" />
                  <span className="text-sm">Submit service requests</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-blue-400 flex-shrink-0 mt-1" />
                  <span className="text-sm">Track request status</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-blue-400 flex-shrink-0 mt-1" />
                  <span className="text-sm">Schedule appointments</span>
                </li>
              </ul>
            </div>

            <div className="bg-white/5 backdrop-blur-lg rounded-lg p-6 border-l-4 border-yellow-500 hover:bg-white/10 transition-all shadow-xl">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-lg flex items-center justify-center shadow-lg shadow-yellow-900/50">
                  <Shield className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-bold text-white">Staff</h3>
              </div>
              <ul className="space-y-2 text-gray-300">
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-1" />
                  <span className="text-sm">Process service requests</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-1" />
                  <span className="text-sm">Manage queue system</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-1" />
                  <span className="text-sm">Handle appointments</span>
                </li>
              </ul>
            </div>

            <div className="bg-white/5 backdrop-blur-lg rounded-lg p-6 border-l-4 border-red-600 hover:bg-white/10 transition-all shadow-xl">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-red-600 to-red-700 rounded-lg flex items-center justify-center shadow-lg shadow-red-900/50">
                  <BarChart3 className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-bold text-white">Admin</h3>
              </div>
              <ul className="space-y-2 text-gray-300">
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-1" />
                  <span className="text-sm">System oversight</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-1" />
                  <span className="text-sm">Analytics and reports</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-1" />
                  <span className="text-sm">User management</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Access Section */}
      <section className="py-16 relative">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Access Your Account</h2>
          <p className="text-gray-400 mb-8">
            Sign in to submit requests, track progress, and manage your appointments
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={onShowLogin}
              className="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white px-8 py-3 rounded-lg font-medium transition-all shadow-xl shadow-red-900/50 inline-flex items-center justify-center gap-2"
            >
              Sign In to TRAIL
              <ArrowRight className="w-5 h-5" />
            </button>
            {onShowSignup && (
              <button
                onClick={onShowSignup}
                className="border-2 border-red-600 text-red-500 hover:bg-red-600 hover:text-white px-8 py-3 rounded-lg font-medium transition-all"
              >
                Create New Account
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-black/50 backdrop-blur-md border-t border-red-900/30 text-white py-8 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-4">
              <ImageWithFallback
                src="https://i.imgur.com/HHuQQ0p.png"
                alt="UST CICS Logo"
                className="h-12 w-auto brightness-110"
              />
              <div>
                <h3 className="font-bold text-lg text-white">TRAIL</h3>
                <p className="text-sm text-gray-400">UST-CICS Service Management System</p>
              </div>
            </div>
            <div className="text-center md:text-right">
              <p className="text-white font-medium">
                University of Santo Tomas
              </p>
              <p className="text-sm text-gray-400">
                College of Information and Computing Sciences
              </p>
              <p className="text-sm text-gray-500 mt-2">
                España Blvd, Sampaloc, Manila 1008
              </p>
              <p className="text-sm text-gray-500">
                cics@ust.edu.ph • (02) 3406-1611
              </p>
            </div>
          </div>
          <div className="border-t border-white/10 mt-6 pt-6 text-center text-gray-500 text-sm">
            <p>&copy; 2026 University of Santo Tomas - College of Information and Computing Sciences. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

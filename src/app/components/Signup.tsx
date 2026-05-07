import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface SignupProps {
  onSignupSuccess: () => void;
  onSwitchToLogin: () => void;
  onBackToLanding?: () => void;
}

export function Signup({ onSignupSuccess, onSwitchToLogin, onBackToLanding }: SignupProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);

    // Mock signup delay
    setTimeout(() => {
      // Validate email is one of the allowed personas
      const validEmails = ['admin@gmail.com', 'student@gmail.com', 'staff@gmail.com', 'parent@gmail.com'];

      if (!validEmails.includes(email)) {
        setError('Please use one of the following emails: admin@gmail.com, student@gmail.com, staff@gmail.com, or parent@gmail.com');
        setLoading(false);
        return;
      }

      console.log('Mock account created successfully');
      onSignupSuccess();
    }, 500);
  };

  return (
    <div className="min-h-screen relative overflow-hidden flex items-center justify-center p-4">
      {/* Background Layers */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#0f0f0f] via-[#1a1a1a] to-[#2b2b2b]"></div>

      {/* Diagonal Red Overlays */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-0 -right-1/4 w-[150%] h-[60%] bg-gradient-to-br from-[#d32f2f] to-[#b71c1c] opacity-20 transform rotate-[-15deg] origin-top-left"></div>
        <div className="absolute bottom-0 -left-1/4 w-[120%] h-[50%] bg-gradient-to-tr from-[#b71c1c] to-[#d32f2f] opacity-15 transform rotate-[-15deg] origin-bottom-right"></div>
      </div>

      {/* Wave Sections */}
      <div className="absolute inset-0">
        <svg className="absolute bottom-0 left-0 w-full h-64 opacity-10" viewBox="0 0 1440 320" preserveAspectRatio="none">
          <path fill="#d32f2f" fillOpacity="1" d="M0,96L48,112C96,128,192,160,288,154.7C384,149,480,107,576,90.7C672,75,768,85,864,106.7C960,128,1056,160,1152,154.7C1248,149,1344,107,1392,85.3L1440,64L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"></path>
        </svg>
        <svg className="absolute top-0 right-0 w-full h-64 opacity-10 transform rotate-180" viewBox="0 0 1440 320" preserveAspectRatio="none">
          <path fill="#b71c1c" fillOpacity="1" d="M0,224L48,213.3C96,203,192,181,288,181.3C384,181,480,203,576,202.7C672,203,768,181,864,170.7C960,160,1056,160,1152,165.3C1248,171,1344,181,1392,186.7L1440,192L1440,0L1392,0C1344,0,1248,0,1152,0C1056,0,960,0,864,0C768,0,672,0,576,0C480,0,384,0,288,0C192,0,96,0,48,0L0,0Z"></path>
        </svg>
      </div>

      {/* Accent Highlights */}
      <div className="absolute top-20 right-20 w-96 h-96 bg-[#d32f2f] rounded-full opacity-5 blur-3xl"></div>
      <div className="absolute bottom-20 left-20 w-80 h-80 bg-[#b71c1c] rounded-full opacity-5 blur-3xl"></div>

      {/* Dark Overlay for Readability */}
      <div className="absolute inset-0 bg-black/30"></div>

      {/* Signup Card */}
      <div className="relative z-10 max-w-md w-full">
        {onBackToLanding && (
          <button
            onClick={onBackToLanding}
            className="mb-4 flex items-center gap-2 text-white hover:text-gray-200 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </button>
        )}
        <div className="bg-white rounded-2xl shadow-2xl p-10">
          {/* Logo and Header */}
          <div className="text-center mb-8">
            <div className="flex justify-center mb-6">
              <ImageWithFallback
                src="https://i.imgur.com/HHuQQ0p.png"
                alt="UST Logo"
                className="h-24 w-auto"
              />
            </div>
            <h1 className="text-3xl font-bold tracking-wide text-[#8B0000] mb-2">TRAIL</h1>
            <p className="text-sm text-gray-500 mb-6 tracking-wide">Thomasian Request and Issue Log</p>
            <p className="text-gray-700 font-medium">Create your account</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-red-50 border-l-4 border-[#8B0000] text-red-800 px-4 py-3 rounded-r-lg text-sm">
                {error}
              </div>
            )}

            <div>
              <label htmlFor="name" className="block text-sm font-semibold text-gray-700 mb-2">
                Full Name
              </label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8B0000] focus:border-transparent transition-all duration-200 shadow-sm hover:border-gray-300"
                placeholder="John Doe"
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-2">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8B0000] focus:border-transparent transition-all duration-200 shadow-sm hover:border-gray-300"
                placeholder="admin@example.com"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-semibold text-gray-700 mb-2">
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8B0000] focus:border-transparent transition-all duration-200 shadow-sm hover:border-gray-300"
                placeholder="••••••••"
              />
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-semibold text-gray-700 mb-2">
                Confirm Password
              </label>
              <input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8B0000] focus:border-transparent transition-all duration-200 shadow-sm hover:border-gray-300"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-[#8B0000] to-[#A00000] hover:from-[#A00000] hover:to-[#B91010] text-white font-semibold py-3.5 px-4 rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 mt-6"
            >
              {loading ? 'Creating account...' : 'Sign Up'}
            </button>
          </form>

          {/* Divider */}
          <div className="mt-8 mb-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-white text-gray-500">Already registered?</span>
              </div>
            </div>
          </div>

          {/* Sign In Link */}
          <div className="text-center">
            <button
              onClick={onSwitchToLogin}
              className="text-[#8B0000] hover:text-[#A00000] font-semibold text-sm transition-colors"
            >
              Sign in to your account →
            </button>
          </div>
        </div>

        {/* Footer Text */}
        <p className="text-center text-white text-xs mt-6 opacity-90">
          © 2026 University of Santo Tomas. All rights reserved.
        </p>
      </div>
    </div>
  );
}

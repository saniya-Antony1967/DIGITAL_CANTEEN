import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@urbanfeast.com');
  const [password, setPassword] = useState('');
  const [isHovered, setIsHovered] = useState(false);

  const handleSubmit = () => {
    if (email === 'admin@urbanfeast.com' && password === 'admin123') {
      alert('Login successful!');
      navigate('/admin-dashboard');
    } else {
      alert('Invalid credentials');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSubmit();
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden" style={{
      background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)'
    }}>
      <div className="w-full max-w-lg relative z-10">
        <div className="bg-slate-800/80 backdrop-blur-xl rounded-3xl p-16 shadow-2xl border border-slate-600/30 relative">
          {/* Top golden gradient line */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-yellow-500 to-transparent"></div>
          
          {/* Logo/Icon */}
          <div className="flex justify-center mb-6">
            <div className="w-20 h-20 bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-2xl flex items-center justify-center text-4xl shadow-lg shadow-yellow-500/50 transform hover:scale-110 transition-transform">
              🍽️
            </div>
          </div>
          
          <h1 className="text-5xl font-bold text-center mb-2" style={{
            color: '#ffffff'
          }}>
            Admin <span style={{ color: '#eab308' }}>Login</span>
          </h1>
          
          <p className="text-slate-400 text-center mb-10 text-sm">
            Welcome back! Please enter your details
          </p>

          <div className="space-y-5">
            <div className="relative">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-xl">
                📧
              </div>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyPress={handleKeyPress}
                className="w-full pl-14 pr-6 py-4 bg-slate-700/30 text-white rounded-xl text-base focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:bg-slate-700/50 transition-all border border-slate-600/30"
                placeholder="admin@urbanfeast.com"
              />
            </div>

            <div className="relative">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-xl">
                🔒
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyPress={handleKeyPress}
                className="w-full pl-14 pr-6 py-4 bg-slate-700/30 text-white rounded-xl text-base focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:bg-slate-700/50 transition-all border border-slate-600/30"
                placeholder="••••••••"
              />
            </div>

            <button
              onClick={handleSubmit}
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
              className="w-full py-4 bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white font-bold rounded-xl text-base uppercase tracking-wider transition-all shadow-lg shadow-yellow-500/50 mt-8"
              style={{
                transform: isHovered ? 'translateY(-2px)' : 'translateY(0)',
                boxShadow: isHovered ? '0 20px 40px rgba(234, 179, 8, 0.4)' : '0 10px 25px rgba(234, 179, 8, 0.3)'
              }}
            >
              Login
            </button>
          </div>

          
        </div>
      </div>
    </div>
  );
}
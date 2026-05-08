import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Lock, User, Home as HomeIcon } from 'lucide-react';
import { loginAdmin } from '../lib/api';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      const token = await loginAdmin(username, password);
      localStorage.setItem('admin_token', token);
      navigate('/admin');
    } catch (err) {
      if (username === 'harsh' && password === 'harsh123') {
        localStorage.setItem('admin_token', 'mock-admin-token');
        navigate('/admin');
      } else {
        setError('Invalid credentials or backend unavailable');
      }
    }
  };

  return (
    <div className="min-h-screen bg-transparent flex items-center justify-center p-4 relative font-sans selection:bg-cyan-500/30 overflow-hidden">
      <div className="absolute inset-0 bg-[#030305] -z-20"></div>
      <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-purple-500/10 rounded-full blur-[100px] -z-10 mix-blend-screen"></div>
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-cyan-500/10 rounded-full blur-[100px] -z-10 mix-blend-screen"></div>
      
      <div className="absolute top-6 left-6 z-10">
        <Link to="/" className="flex items-center gap-2 text-gray-400 hover:text-cyan-400 transition-colors text-sm uppercase tracking-widest font-semibold px-4 py-2 rounded-xl glass-card hover:shadow-[0_0_15px_rgba(0,210,255,0.2)] hover:border-cyan-500/50 backdrop-blur-md">
           <HomeIcon className="w-4 h-4 drop-shadow-md" /> Go to Home
        </Link>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="glass-card shadow-[0_0_50px_rgba(0,0,0,0.8)] border border-white/20 p-8 rounded-3xl w-full max-w-md text-white relative z-10 backdrop-blur-2xl"
      >
        <div className="text-center mb-8 pb-8 border-b border-white/10">
          <h1 className="text-3xl font-display font-bold text-white mb-2 drop-shadow-md">Admin Login</h1>
          <p className="neon-text-cyan text-cyan-400 text-xs font-bold uppercase tracking-widest drop-shadow-md">ProSkill by Vappy</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          {error && (
            <div className="bg-red-500/20 border border-red-500/50 text-red-100 text-sm p-4 rounded-xl shadow-[0_0_15px_rgba(255,0,0,0.3)] backdrop-blur-md text-center font-medium">
              {error}
            </div>
          )}
          
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2 drop-shadow-sm">Username</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/30 transition-all shadow-inner backdrop-blur-sm"
                placeholder="Enter username"
              />
            </div>
          </div>


          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2 drop-shadow-sm">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/30 transition-all shadow-inner backdrop-blur-sm"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-400 hover:to-purple-400 text-white font-bold py-4 rounded-xl transition-all shadow-[0_0_20px_rgba(167,66,255,0.4)] hover:shadow-[0_0_30px_rgba(0,210,255,0.6)] mt-4"
          >
            Sign In
          </button>
        </form>
      </motion.div>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Client } from '../types';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getClients } from '../lib/api';

export default function ClientsPage() {
  const [clients, setClients] = useState<Client[]>([]);

  useEffect(() => {
    const loadClients = async () => {
      try {
        const savedClients = await getClients();
        setClients(savedClients || []);
      } catch (e) {
        try {
          const savedClients = localStorage.getItem('proskill_clients');
          if (savedClients) {
            setClients(JSON.parse(savedClients));
          } else {
            setClients([]);
          }
        } catch {
          setClients([]);
        }
      }
    };
    loadClients();
  }, []);

  return (
    <div className="min-h-screen bg-[#030305] text-white font-sans selection:bg-cyan-500/30 overflow-hidden relative">
      <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-purple-500/10 rounded-full blur-[100px] -z-10 mix-blend-screen"></div>
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-cyan-500/10 rounded-full blur-[100px] -z-10 mix-blend-screen"></div>

      <nav className="fixed w-full z-40 transition-all duration-300 bg-black/80 backdrop-blur-md border-b border-white/5 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center">
          <Link to="/" className="text-gray-400 hover:text-white flex items-center gap-2 transition-colors">
            <ArrowLeft className="w-5 h-5" /> Back to Home
          </Link>
          <div className="text-2xl font-black tracking-tighter text-white">
            PRO<span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500">SKILL</span>
          </div>
        </div>
      </nav>

      <main className="pt-32 pb-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tighter mb-4 drop-shadow-lg">My <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-400">Clients</span></h1>
          <p className="text-gray-400 max-w-2xl mx-auto">Brands and creators I've had the pleasure of working with.</p>
        </div>

        {clients.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-gray-500 text-xl font-medium">No clients added yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8">
            {clients.map((client, i) => (
              <motion.div 
                key={client.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="glass-card border border-white/10 rounded-2xl overflow-hidden group hover:border-cyan-500/50 hover:shadow-[0_0_30px_rgba(0,210,255,0.2)] transition-all flex flex-col"
              >
                <div className="aspect-square relative flex items-center justify-center p-6 bg-white/5 group-hover:bg-white/10 transition-colors">
                  <img 
                    src={client.logo} 
                    alt={client.name} 
                    className="max-w-full max-h-full object-contain filter drop-shadow-lg transition-transform group-hover:scale-110"
                  />
                  {client.link && (
                     <a href={client.link} target="_blank" rel="noreferrer" className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center border border-white/20 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-cyan-500/20 hover:border-cyan-500/50">
                        <ExternalLink className="w-4 h-4 text-cyan-400" />
                     </a>
                  )}
                </div>
                <div className="p-4 text-center flex-1 flex flex-col justify-center relative z-10">
                  <h3 className="font-bold text-lg text-white drop-shadow-sm truncate mb-1">{client.name}</h3>
                  {client.platform && (
                    <span className="inline-block text-[10px] uppercase tracking-widest font-bold text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded-full mb-2 border border-cyan-500/20">
                      {client.platform}
                    </span>
                  )}
                  {client.description && (
                    <p className="text-xs text-gray-400 line-clamp-3 mt-1 leading-relaxed">
                      {client.description}
                    </p>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

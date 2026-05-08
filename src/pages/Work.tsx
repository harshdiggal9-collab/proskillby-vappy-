import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { PortfolioItem, CATEGORIES, DEFAULT_PORTFOLIO } from '../types';
import { Play, Image as ImageIcon, ArrowLeft, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getPortfolio } from '../lib/api';

const Lightbox = ({ 
  item, 
  onClose 
}: { 
  item: PortfolioItem; 
  onClose: () => void;
}) => {
  const [currentIdx, setCurrentIdx] = useState(0);

  const getOutputVideoSrc = (url: string) => {
    try {
      const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([^&]{11})/);
      return match ? `https://www.youtube.com/embed/${match[1]}` : url;
    } catch {
      return url;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 sm:p-8 backdrop-blur-xl">
      <button 
        onClick={onClose}
        className="absolute top-4 sm:top-8 right-4 sm:right-8 text-white/70 hover:text-cyan-400 border border-white/10 hover:border-cyan-500/50 p-3 rounded-full transition-all bg-white/5 backdrop-blur-md"
      >
        <X className="w-6 h-6 sm:w-8 sm:h-8" />
      </button>

      {item.type === 'video' ? (
         <div className="w-full max-w-5xl aspect-video rounded-xl sm:rounded-2xl overflow-hidden shadow-[0_0_50px_rgba(0,0,0,1)] border border-white/20 relative">
           <iframe 
             src={item.youtubeLink ? getOutputVideoSrc(item.youtubeLink) : ''}
             className="w-full h-full"
             allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
             allowFullScreen
           />
         </div>
      ) : (
        <div className="w-full max-w-5xl flex flex-col items-center">
          <div className="relative w-full aspect-video sm:aspect-auto sm:h-[80vh] flex items-center justify-center">
            {item.images.length > 0 && (
              <img 
                src={item.images[currentIdx]} 
                alt={`${item.title} - ${currentIdx + 1}`}
                className="max-w-full max-h-full object-contain rounded-lg sm:rounded-xl shadow-[0_0_50px_rgba(0,0,0,0.8)] border border-white/10"
              />
            )}
          </div>
          {item.images.length > 1 && (
             <div className="flex gap-2 sm:gap-4 mt-6 sm:mt-8 overflow-x-auto pb-4 max-w-full px-4">
                {item.images.map((img, idx) => (
                   <button 
                     key={idx}
                     onClick={() => setCurrentIdx(idx)}
                     className={`relative flex-shrink-0 w-16 h-16 sm:w-24 sm:h-24 rounded-lg overflow-hidden border-2 transition-all ${currentIdx === idx ? 'border-cyan-500 scale-110 shadow-[0_0_20px_rgba(0,210,255,0.4)] z-10' : 'border-transparent opacity-50 hover:opacity-100 hover:scale-105'}`}
                   >
                      <img src={img} className="w-full h-full object-cover" alt="" />
                   </button>
                ))}
             </div>
          )}
          <div className="text-white text-center mt-4 font-display text-lg sm:text-xl drop-shadow-md">{item.title} <span className="text-gray-400 text-sm sm:text-base">({currentIdx + 1} / {Math.max(item.images.length, 1)})</span></div>
        </div>
      )}
    </div>
  );
};

export default function Work() {
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);
  const [activeFilter, setActiveFilter] = useState('All');
  const [selectedItem, setSelectedItem] = useState<PortfolioItem | null>(null);

  useEffect(() => {
    const loadPortfolio = async () => {
      try {
        const saved = await getPortfolio();
        if (saved && saved.length > 0) {
          setPortfolio(saved);
        } else {
          setPortfolio(DEFAULT_PORTFOLIO);
        }
      } catch (e) {
        try {
          const saved = localStorage.getItem('proskill_portfolio');
          if (saved) {
            const parsed = JSON.parse(saved);
            if (parsed && parsed.length > 0) {
              setPortfolio(parsed);
              return;
            }
          }
        } catch {
          // ignore
        }
        setPortfolio(DEFAULT_PORTFOLIO);
      }
    };
    loadPortfolio();
  }, []);

  const filteredPortfolio = activeFilter === 'All' 
    ? portfolio 
    : portfolio.filter(item => item.category === activeFilter);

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
          <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tighter mb-4 drop-shadow-lg">My <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-400">Work</span></h1>
          <p className="text-gray-400 max-w-2xl mx-auto">Explore my complete portfolio of motion graphics, video edits, and web designs.</p>
        </div>

        <div className="flex flex-wrapjustify-center gap-3 mb-12">
            <button 
              onClick={() => setActiveFilter('All')}
              className={`px-6 py-2.5 rounded-full text-sm font-bold uppercase tracking-wider transition-all backdrop-blur-md ${activeFilter === 'All' ? 'bg-gradient-to-r from-purple-500 to-cyan-500 text-white shadow-[0_0_20px_rgba(167,66,255,0.4)]' : 'bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 border border-white/10'}`}
            >
              All Work
            </button>
            {CATEGORIES.map(category => (
              <button 
                key={category}
                onClick={() => setActiveFilter(category)}
                className={`px-6 py-2.5 rounded-full text-sm font-bold uppercase tracking-wider transition-all backdrop-blur-md ${activeFilter === category ? 'bg-gradient-to-r from-purple-500 to-cyan-500 text-white shadow-[0_0_20px_rgba(167,66,255,0.4)]' : 'bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 border border-white/10'}`}
              >
                {category}
              </button>
            ))}
        </div>

        <motion.div layout className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <AnimatePresence>
                {filteredPortfolio.map((item, index) => (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.4, delay: index * 0.05 }}
                    whileHover={{ y: -10, scale: 1.02, zIndex: 10 }}
                    className="group cursor-none perspective-1000"
                    onClick={() => setSelectedItem(item)}
                  >
                    <div className="relative aspect-[4/3] rounded-2xl overflow-hidden glass-card shadow-lg border border-white/10 mb-4 group-hover:shadow-[0_0_30px_rgba(167,66,255,0.3)] group-hover:border-purple-500/50 transition-all duration-500 transform-style-preserve-3d">
                      <img 
                        src={item.thumbnail} 
                        alt={item.title} 
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#030305]/90 via-[#030305]/20 to-transparent opacity-60 group-hover:opacity-80 transition-opacity duration-300"></div>
                      
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 scale-90 group-hover:scale-100 z-20">
                        <div className="w-16 h-16 rounded-full bg-cyan-500/20 backdrop-blur-md flex items-center justify-center border border-cyan-400/50 shadow-[0_0_30px_rgba(0,210,255,0.5)]">
                          {item.type === 'video' ? (
                            <Play className="w-6 h-6 text-cyan-400 ml-1 drop-shadow-md" />
                          ) : (
                            <ImageIcon className="w-6 h-6 text-cyan-400 drop-shadow-md" />
                          )}
                        </div>
                      </div>

                      <div className="absolute bottom-0 left-0 right-0 p-6 translate-y-4 group-hover:translate-y-0 transition-transform duration-300 z-20">
                        <p className="neon-text-purple text-purple-400 text-xs font-bold mb-2 uppercase tracking-widest drop-shadow-md">{item.category}</p>
                        <h3 className="font-bold font-display text-xl text-white drop-shadow-lg">{item.title}</h3>
                      </div>
                    </div>
                  </motion.div>
                ))}
            </AnimatePresence>
        </motion.div>
      </main>

      {/* Lightbox */}
      {selectedItem && (
        <Lightbox item={selectedItem} onClose={() => setSelectedItem(null)} />
      )}
    </div>
  );
}

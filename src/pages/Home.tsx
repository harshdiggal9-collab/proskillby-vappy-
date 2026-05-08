import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Play, 
  ChevronRight, 
  Mail, 
  Phone, 
  MessageCircle, 
  Instagram, 
  Youtube,
  ArrowRight,
  Menu,
  X,
  X as CloseIcon,
  ChevronLeft,
  Image as ImageIcon,
  Sun,
  Moon,
  Upload,
  CheckCircle2,
  Paintbrush
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { PortfolioItem, CATEGORIES, DEFAULT_PORTFOLIO, Client } from '../types';
import { getPortfolio, getClients } from '../lib/api';
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Lightbox Component
const Lightbox = ({ 
  item, 
  onClose 
}: { 
  item: PortfolioItem; 
  onClose: () => void;
}) => {
  const [currentIdx, setCurrentIdx] = useState(0);

  // Extract video ID from youtube link
  const getOutputVideoSrc = (url: string) => {
    try {
      const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([^&]{11})/);
      return match ? `https://www.youtube.com/embed/${match[1]}` : url;
    } catch {
      return url;
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 backdrop-blur-sm">
      <button 
        onClick={onClose}
        className="absolute top-6 right-6 text-white/70 hover:text-white bg-white/10 hover:bg-white/20 p-2 rounded-full transition-all z-[110]"
      >
        <CloseIcon className="w-6 h-6" />
      </button>

      {item.type === 'video' ? (
        <div className="w-full max-w-5xl aspect-video px-4">
          <iframe 
            src={getOutputVideoSrc(item.youtubeLink || '')}
            className="w-full h-full rounded-2xl shadow-2xl"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          ></iframe>
        </div>
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center p-4">
          <div className="relative w-full max-w-5xl aspect-video flex items-center justify-center">
            {item.images.length > 1 && (
              <button 
                onClick={() => setCurrentIdx(prev => prev === 0 ? item.images.length - 1 : prev - 1)}
                className="absolute left-4 z-10 p-3 rounded-full bg-black/50 text-white hover:bg-brand-500 transition-colors backdrop-blur-md"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            )}
            
            <img 
              src={item.images[currentIdx]} 
              className="max-h-[85vh] object-contain rounded-lg drop-shadow-2xl"
              alt={`${item.title} - ${currentIdx + 1}`}
            />
            
            {item.images.length > 1 && (
              <button 
                onClick={() => setCurrentIdx(prev => prev === item.images.length - 1 ? 0 : prev + 1)}
                className="absolute right-4 z-10 p-3 rounded-full bg-black/50 text-white hover:bg-brand-500 transition-colors backdrop-blur-md"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            )}
          </div>
          
          {item.images.length > 1 && (
             <div className="flex gap-2 mt-4 max-w-full overflow-x-auto p-2">
                {item.images.map((img, idx) => (
                  <button 
                    key={idx}
                    onClick={() => setCurrentIdx(idx)}
                    className={cn(
                      "w-16 h-12 rounded overflow-hidden shrink-0 transition-all",
                      idx === currentIdx ? "ring-2 ring-brand-500 opacity-100" : "opacity-50 hover:opacity-100"
                    )}
                  >
                    <img src={img} className="w-full h-full object-cover" />
                  </button>
                ))}
             </div>
          )}
          <div className="text-white text-center mt-4 font-display text-xl">{item.title} <span className="text-gray-400 text-base">({currentIdx + 1} / {Math.max(item.images.length, 1)})</span></div>
        </div>
      )}
    </div>
  );
};


export default function Home() {
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [activeFilter, setActiveFilter] = useState('All');
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<PortfolioItem | null>(null);
  
  const sliderRef = useRef<HTMLDivElement>(null);

  const scrollSlider = (direction: 'left' | 'right') => {
    if (sliderRef.current) {
      const scrollAmount = window.innerWidth > 768 ? 600 : 300;
      sliderRef.current.scrollBy({ left: direction === 'left' ? -scrollAmount : scrollAmount, behavior: 'smooth' });
    }
  };

  const featuredPortfolio = portfolio.filter(item => item.featured);

  useEffect(() => {
    const loadData = async () => {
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
            } else {
              setPortfolio(DEFAULT_PORTFOLIO);
              localStorage.setItem('proskill_portfolio', JSON.stringify(DEFAULT_PORTFOLIO));
            }
          } else {
            setPortfolio(DEFAULT_PORTFOLIO);
            localStorage.setItem('proskill_portfolio', JSON.stringify(DEFAULT_PORTFOLIO));
          }
        } catch {
          setPortfolio(DEFAULT_PORTFOLIO);
        }
      }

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

    loadData();

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);

    // Always apply dark theme for futuristic design
    document.documentElement.classList.add('dark');

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const filteredPortfolio = activeFilter === 'All' 
    ? portfolio 
    : portfolio.filter(item => item.category === activeFilter);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-transparent font-sans selection:bg-brand-500/30">
      {selectedItem && (
        <Lightbox item={selectedItem} onClose={() => setSelectedItem(null)} />
      )}
      
      {/* Navbar */}
      <nav className={cn(
        "fixed top-0 w-full z-50 transition-all duration-300",
        isScrolled ? "glass-nav shadow-[0_4px_30px_rgba(0,0,0,0.1)] py-4" : "bg-transparent py-6"
      )}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => scrollTo('hero')}>
              <div className="w-8 h-8 rounded-full border border-cyan-400 shadow-[0_0_15px_rgba(0,210,255,0.4)] flex items-center justify-center text-cyan-400 font-bold text-lg" style={{ background: 'linear-gradient(135deg, rgba(0,210,255,0.2) 0%, transparent 100%)' }}>P</div>
              <span className="font-black tracking-tighter text-xl text-white drop-shadow-md">ProSkill <span className="font-light text-cyan-400 text-sm">by Vappy</span></span>
            </div>
            
            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-6 text-[12px] font-medium uppercase tracking-widest text-gray-300">
              <button onClick={() => scrollTo('trending')} className="hover:text-cyan-400 hover:drop-shadow-[0_0_8px_rgba(0,210,255,0.8)] transition-all">Works</button>
              <button onClick={() => scrollTo('services')} className="hover:text-cyan-400 hover:drop-shadow-[0_0_8px_rgba(0,210,255,0.8)] transition-all">Services</button>
              <button onClick={() => scrollTo('clients')} className="hover:text-cyan-400 hover:drop-shadow-[0_0_8px_rgba(0,210,255,0.8)] transition-all">Clients</button>
              <button onClick={() => scrollTo('pricing')} className="hover:text-cyan-400 hover:drop-shadow-[0_0_8px_rgba(0,210,255,0.8)] transition-all">Pricing</button>
              <button onClick={() => scrollTo('about')} className="hover:text-cyan-400 hover:drop-shadow-[0_0_8px_rgba(0,210,255,0.8)] transition-all">About</button>
              <button onClick={() => scrollTo('contact')} className="hover:text-cyan-400 hover:drop-shadow-[0_0_8px_rgba(0,210,255,0.8)] transition-all">Contact</button>

              <div className="w-px h-4 bg-white/20 mx-1"></div>
              
              <Link to="/admin" className="flex items-center gap-1.5 text-purple-400 hover:text-white transition-all border border-purple-500/50 hover:bg-purple-500/20 hover:shadow-[0_0_15px_rgba(167,66,255,0.5)] px-4 py-1.5 rounded-full glass-card">
                <Upload className="w-3 h-3" /> <span className="tracking-widest drop-shadow-sm">Upload</span>
              </Link>
            </div>
            
            {/* Mobile Menu Toggle */}
            <div className="flex md:hidden items-center gap-4">
              <button className="text-gray-300 hover:text-cyan-400 transition-colors" onClick={() => setMobileMenuOpen(true)}>
                <Menu className="w-6 h-6" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            transition={{ type: "spring", damping: 25 }}
            className="fixed inset-0 z-[60] bg-white dark:bg-[#0a0a0a] pt-24 px-6 md:hidden"
          >
            <button className="absolute top-6 right-6 text-gray-900 dark:text-white" onClick={() => setMobileMenuOpen(false)}>
              <X className="w-8 h-8" />
            </button>
            <div className="flex flex-col gap-6 text-2xl font-display font-medium text-gray-900 dark:text-white">
              <Link to="/admin" className="text-left py-2 border-b border-gray-100 dark:border-gray-800 text-brand-500 uppercase text-lg tracking-widest flex items-center gap-2">
                <Upload className="w-5 h-5" /> Upload Portfolio
              </Link>
              <button onClick={() => scrollTo('trending')} className="text-left py-2 border-b border-gray-100 dark:border-gray-800">Works</button>
              <button onClick={() => scrollTo('services')} className="text-left py-2 border-b border-gray-100 dark:border-gray-800">Services</button>
              <button onClick={() => scrollTo('clients')} className="text-left py-2 border-b border-gray-100 dark:border-gray-800">Clients</button>
              <button onClick={() => scrollTo('pricing')} className="text-left py-2 border-b border-gray-100 dark:border-gray-800">Pricing</button>
              <button onClick={() => scrollTo('about')} className="text-left py-2 border-b border-gray-100 dark:border-gray-800">About</button>
              <button onClick={() => scrollTo('contact')} className="text-left py-2 border-b border-gray-100 dark:border-gray-800">Contact</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero Section */}
      <section id="hero" className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden bg-transparent">
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-purple-500/10 rounded-full blur-[100px] -z-10 mix-blend-screen"></div>
        <div className="absolute top-1/4 right-1/4 w-[500px] h-[500px] bg-cyan-500/10 rounded-full blur-[100px] -z-10 mix-blend-screen"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">
            
            {/* Text Content */}
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="max-w-xl z-20"
            >
              <h3 className="neon-text-cyan text-cyan-400 font-bold text-sm tracking-[0.2em] mb-4 uppercase inline-block border border-cyan-500/30 px-3 py-1 rounded-full bg-cyan-500/10 backdrop-blur-md">
                3+ Years Experience
              </h3>
              <h1 className="text-5xl lg:text-7xl font-black leading-[0.9] mb-6 tracking-tighter uppercase text-white drop-shadow-2xl">
                I am <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500 drop-shadow-[0_0_15px_rgba(0,210,255,0.5)]">Harsh</span>
                <br/>
                <span className="text-4xl lg:text-5xl font-bold text-gray-200">Motion Graphics <br/><span className="text-3xl lg:text-4xl max-w-full text-wrap">& Video Editor</span></span>
              </h1>
              <p className="text-sm text-gray-300 mb-8 max-w-sm leading-relaxed drop-shadow-md">
                Helping brands grow with creative visuals, high-quality video edits, and advanced AI-driven motion graphics.
              </p>
              
              <div className="flex flex-wrap gap-4">
                <button onClick={() => scrollTo('portfolio')} className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white px-8 py-3 rounded-full font-bold text-[10px] tracking-[0.2em] transition-all shadow-[0_0_30px_rgba(0,210,255,0.4)] hover:shadow-[0_0_40px_rgba(0,210,255,0.6)] flex items-center gap-2 border border-cyan-400/50">
                  VIEW WORK
                </button>
                <a href="tel:8868888148" className="glass-card hover:bg-white/10 text-white px-8 py-3 rounded-full font-bold text-[10px] tracking-[0.2em] transition-all flex items-center gap-2 hover:shadow-[0_0_20px_rgba(255,255,255,0.2)]">
                  CALL NOW
                </a>
              </div>
            </motion.div>

            {/* Hero Image */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative lg:ml-auto h-full flex items-center justify-center min-h-[500px]"
              style={{ perspective: '1000px' }}
            >
              <div className="absolute w-[450px] h-[450px] bg-cyan-500/10 rounded-full blur-[80px]"></div>
              
              <motion.div 
                whileHover={{ rotateY: 5, rotateX: 5 }}
                className="relative w-full max-w-[380px] aspect-[4/5] glass-card mask-cutout overflow-hidden border border-cyan-500/40 shadow-[0_20px_50px_rgba(0,210,255,0.3)] z-10 p-2"
                style={{ transformStyle: 'preserve-3d' }}
              >
                <div className="w-full h-full mask-cutout overflow-hidden relative">
                   <div className="absolute inset-0 bg-gradient-to-t from-cyan-900/40 to-transparent z-10 mix-blend-overlay"></div>
                   <img 
                     src="https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&q=80&w=800&h=1000" 
                     alt="Video Editing Workspace" 
                     className="w-full h-full object-cover relative z-0 filter contrast-125 saturate-150"
                   />
                </div>
              </motion.div>
              
              {/* Floating Badges */}
              <motion.div 
                animate={{ y: [0, -15, 0] }}
                transition={{ repeat: Infinity, duration: 5, ease: "easeInOut" }}
                className="absolute bottom-10 -right-4 glass-card p-4 rounded-2xl shadow-[0_10px_30px_rgba(167,66,255,0.3)] transition-transform z-20 border border-purple-500/30"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-cyan-500 rounded-full flex items-center justify-center text-white shadow-[0_0_15px_rgba(167,66,255,0.6)]">
                    <Phone className="w-5 h-5 fill-current border border-white/20 rounded-full" />
                  </div>
                  <div className="text-xs">
                    <p className="font-bold text-white drop-shadow-sm">Quick Contact</p>
                    <p className="text-cyan-200">Wait is over</p>
                  </div>
                </div>
              </motion.div>
            </motion.div>

          </div>
        </div>
      </section>

      {/* Marquee Section */}
      <div className="py-6 bg-cyan-900/10 border-y border-white/5 overflow-hidden flex whitespace-nowrap relative">
        <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-[#030305] to-transparent z-10 pointer-events-none"></div>
        <div className="absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-[#030305] to-transparent z-10 pointer-events-none"></div>
        <motion.div 
          className="flex gap-16 items-center px-8"
          animate={{ x: ["0%", "-50%"] }}
          transition={{ repeat: Infinity, duration: 20, ease: "linear" }}
        >
          {Array(8).fill(['MOTION GRAPHICS', 'UI/UX DESIGN', 'VIDEO EDITING', 'LOGO DESIGN']).flat().map((text, i) => (
            <div key={i} className="flex items-center gap-16">
               <span className="text-2xl md:text-4xl font-display font-black text-transparent bg-clip-text bg-gradient-to-r from-gray-500 to-gray-700 uppercase tracking-widest opacity-50 select-none">
                 {text}
               </span>
               <span className="w-3 h-3 rounded-full bg-cyan-500/50 blur-[2px]"></span>
            </div>
          ))}
        </motion.div>
      </div>

      {/* Featured / Trending Slider Section */}
      <section id="trending" className="pt-24 pb-12 overflow-hidden bg-transparent">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="neon-text-cyan text-cyan-400 font-bold tracking-[0.2em] uppercase mb-3 text-sm drop-shadow-md">Trending</h2>
              <h3 className="text-3xl md:text-4xl font-display font-black tracking-tighter text-white uppercase drop-shadow-lg">Featured Work</h3>
            </div>
            {featuredPortfolio.length > 0 && (
              <div className="hidden md:flex gap-4">
                <button onClick={() => scrollSlider('left')} className="w-12 h-12 rounded-full border border-white/10 glass-card flex items-center justify-center text-gray-400 hover:text-cyan-400 hover:border-cyan-500/50 hover:shadow-[0_0_15px_rgba(0,210,255,0.4)] transition-all">
                  <ChevronLeft className="w-6 h-6 drop-shadow-md" />
                </button>
                <button onClick={() => scrollSlider('right')} className="w-12 h-12 rounded-full border border-white/10 glass-card flex items-center justify-center text-gray-400 hover:text-cyan-400 hover:border-cyan-500/50 hover:shadow-[0_0_15px_rgba(0,210,255,0.4)] transition-all">
                  <ChevronRight className="w-6 h-6 drop-shadow-md" />
                </button>
              </div>
            )}
          </div>
          
          <div 
            ref={sliderRef}
            className="flex overflow-x-auto snap-x snap-mandatory gap-8 pb-12 pt-4 px-4 no-scrollbar -mx-4"
            style={{ perspective: "1500px" }}
          >
             {featuredPortfolio.length > 0 ? featuredPortfolio.map(item => (
              <motion.div
                key={`featured-${item.id}`}
                className="min-w-[85vw] md:min-w-[45vw] lg:min-w-[35vw] snap-center group cursor-none perspective-1000"
                onClick={() => setSelectedItem(item)}
                whileHover={{ scale: 1.03, rotateY: -2, rotateX: 2, zIndex: 10 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
              >
                <div className="relative aspect-[16/10] rounded-2xl overflow-hidden glass-card shadow-[0_10px_40px_rgba(0,0,0,0.6)] border border-white/10 mb-4 transform-style-preserve-3d group-hover:shadow-[0_0_40px_rgba(0,210,255,0.3)] group-hover:border-cyan-500/50 transition-all duration-500">
                  <img 
                    src={item.thumbnail} 
                    alt={item.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#030305]/90 via-[#030305]/20 to-transparent flex flex-col justify-end p-6">
                     
                     {/* Play overlay for videos */}
                     {item.type === 'video' && (
                       <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                         <div className="w-16 h-16 bg-cyan-500/20 border border-cyan-400/50 rounded-full flex items-center justify-center text-white pl-1 shadow-[0_0_30px_rgba(0,210,255,0.8)] backdrop-blur-md">
                           <Play className="w-8 h-8 fill-current drop-shadow-[0_0_10px_rgba(255,255,255,0.8)]" />
                         </div>
                       </div>
                     )}

                     <div className="translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                        <p className="neon-text-cyan text-cyan-400 font-bold text-xs uppercase tracking-widest mb-2 drop-shadow-md">{item.category}</p>
                        <h4 className="text-2xl font-black text-white truncate drop-shadow-lg">{item.title}</h4>
                     </div>
                  </div>
                </div>
              </motion.div>
            )) : (
              <div className="w-full text-center p-8 border border-white/10 rounded-2xl bg-white/5 text-gray-400">
                No featured work found. Add projects and mark them as featured in the admin panel.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Portfolio Section */}
      <section id="portfolio" className="py-24 bg-transparent">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="neon-text-purple text-purple-400 font-medium tracking-wider uppercase mb-3 drop-shadow-md">Portfolio</h2>
            <h3 className="text-3xl md:text-4xl font-display font-bold text-white drop-shadow-lg">Featured Work</h3>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap justify-center gap-2 md:gap-4 mb-12">
            {['All', ...CATEGORIES].map(cat => (
              <button
                key={cat}
                onClick={() => setActiveFilter(cat)}
                className={cn(
                  "px-5 py-2 rounded-full text-sm font-medium transition-all backdrop-blur-md",
                  activeFilter === cat 
                    ? "bg-gradient-to-r from-purple-500 to-cyan-500 text-white shadow-[0_0_20px_rgba(167,66,255,0.5)] border border-white/20" 
                    : "glass-card text-gray-300 hover:text-white hover:border-cyan-500/30"
                )}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Grid */}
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
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#030305]/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                      
                      {/* Play overlay for videos */}
                      {item.type === 'video' && (
                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                          <div className="w-16 h-16 bg-purple-500/20 border border-purple-400/50 rounded-full flex items-center justify-center text-white pl-1 shadow-[0_0_30px_rgba(167,66,255,0.8)] backdrop-blur-md">
                            <Play className="w-8 h-8 fill-current drop-shadow-[0_0_10px_rgba(255,255,255,0.8)]" />
                          </div>
                        </div>
                      )}

                      {/* Icon for image gallery */}
                      {item.type === 'image' && item.images.length > 1 && (
                         <div className="absolute bottom-4 right-4 bg-black/40 border border-white/10 text-white text-xs px-2 py-1 rounded backdrop-blur-md shadow-[0_0_10px_rgba(0,0,0,0.5)]">
                           {item.images.length} Photos
                         </div>
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-cyan-400 mb-1 drop-shadow-md neon-text-cyan">{item.category}</p>
                      <h4 className="text-xl font-bold font-display text-white group-hover:text-purple-300 transition-colors truncate drop-shadow-sm">
                        {item.title}
                      </h4>
                    </div>
                  </motion.div>
                ))}
            </AnimatePresence>
            
            {filteredPortfolio.length === 0 && (
               <div className="col-span-full py-20 text-center text-gray-500 glass-card rounded-2xl">
                  <div className="w-16 h-16 mx-auto bg-white/5 border border-white/10 rounded-full flex items-center justify-center mb-4">
                    <ImageIcon className="w-8 h-8 text-gray-400 drop-shadow-md" />
                  </div>
                  <p className="text-lg drop-shadow-sm">No projects found in this category yet.</p>
               </div>
            )}
          </motion.div>

          <div className="mt-16 text-center">
            <Link 
              to="/work" 
              className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-500 to-cyan-500 hover:from-purple-400 hover:to-cyan-400 text-white px-8 py-3.5 rounded-full font-bold transition-all shadow-[0_0_20px_rgba(167,66,255,0.4)] hover:shadow-[0_0_30px_rgba(0,210,255,0.6)]"
            >
              View All Work <ArrowRight className="w-5 h-5 drop-shadow-md" />
            </Link>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-24 relative overflow-hidden bg-transparent">
        <div className="absolute inset-0 bg-black/40 backdrop-blur-sm -z-10"></div>
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-purple-500/10 rounded-full blur-[100px] -z-10 mix-blend-screen"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-16 text-center md:text-left">
            <h2 className="neon-text-purple text-purple-400 font-medium tracking-wider uppercase mb-3 drop-shadow-md">Services</h2>
            <h3 className="text-3xl md:text-4xl font-display font-bold text-white drop-shadow-lg">What I Can Do For You</h3>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { t: 'Logo Design', d: 'Memorable brand identity and custom logo creation.', icon: <Play className="w-6 h-6 text-cyan-400 drop-shadow-[0_0_5px_rgba(0,210,255,0.8)]" /> },
              { t: 'Instagram Handling', d: 'Complete Insta management: Reels, Posts & Growth.', icon: <Play className="w-6 h-6 text-purple-400 drop-shadow-[0_0_5px_rgba(167,66,255,0.8)]" /> },
              { t: 'YouTube Handling', d: 'YouTube channel management, uploads & SEO optimization.', icon: <Play className="w-6 h-6 text-blue-400 drop-shadow-[0_0_5px_rgba(58,134,255,0.8)]" /> },
              { t: 'Reels & Basic Editing', d: 'High-retention edits for social media.', icon: <Play className="w-6 h-6 text-cyan-400 drop-shadow-[0_0_5px_rgba(0,210,255,0.8)]" /> },
              { t: 'Motion Graphics', d: 'Dynamic animations that bring your message to life.', icon: <Play className="w-6 h-6 text-purple-400 drop-shadow-[0_0_5px_rgba(167,66,255,0.8)]" /> },
              { t: 'Editing Packages', d: 'Monthly plans covering bulk posts & video edits.', icon: <Play className="w-6 h-6 text-blue-400 drop-shadow-[0_0_5px_rgba(58,134,255,0.8)]" /> }
            ].map((srv, i) => (
              <motion.div 
                key={srv.t}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                whileHover={{ y: -10 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="glass-card p-8 rounded-2xl hover:shadow-[0_15px_30px_rgba(0,0,0,0.5)] hover:border-cyan-500/30 transition-all group relative overflow-hidden"
              >
                {/* Glow behind icon */}
                <div className="absolute top-10 left-10 w-20 h-20 bg-cyan-500/10 rounded-full blur-2xl group-hover:bg-cyan-500/20 transition-colors"></div>

                <div className="w-12 h-12 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center mb-6 shadow-inner relative z-10 backdrop-blur-md">
                  {srv.icon}
                </div>
                <h4 className="text-xl font-bold font-display text-white mb-3 relative z-10 drop-shadow-md">{srv.t}</h4>
                <p className="text-gray-300 line-clamp-2 relative z-10 drop-shadow-sm">{srv.d}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Trusted Clients Section */}
      <section id="clients" className="py-20 relative bg-transparent overflow-hidden border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h3 className="text-gray-400 font-medium tracking-[0.2em] uppercase mb-12 text-sm drop-shadow-md">
            Trusted By Amazing Brands
          </h3>
          
          <div className="relative mb-12">
            {clients.length > 0 ? (
              <motion.div 
                className="flex gap-12 items-center px-4"
                animate={{ x: ["0%", "-50%"] }}
                transition={{ repeat: Infinity, duration: 40, ease: "linear" }}
              >
                {[...clients, ...clients].map((client, idx) => (
                  <a 
                    key={`${client.id}-${idx}`} 
                    href={client.link || '#'}
                    target="_blank"
                    rel="noreferrer"
                    className={cn(
                      "relative flex-shrink-0 w-32 h-32 md:w-40 md:h-40 flex items-center justify-center p-6 grayscale hover:grayscale-0 opacity-50 hover:opacity-100 transition-all duration-300",
                      client.link ? "cursor-pointer" : "cursor-default"
                    )}
                  >
                    <img src={client.logo} alt={client.name} className="max-w-full max-h-full object-contain filter drop-shadow-lg" />
                  </a>
                ))}
              </motion.div>
            ) : (
              <div className="p-8 border border-white/10 rounded-2xl bg-white/5 text-gray-400">
                No clients added yet. Add clients in the admin panel.
              </div>
            )}
          </div>
          
          <Link 
            to="/clients" 
            className="inline-flex items-center gap-2 bg-white/5 hover:bg-white/10 px-6 py-3 rounded-xl border border-white/10 transition-colors font-medium text-cyan-400 text-sm tracking-wide uppercase shadow-lg shadow-[0_0_15px_rgba(0,210,255,0.1)]"
          >
            Open Client Page
          </Link>
        </div>
      </section>

      {/* Clients Counter */}
      <section className="py-20 bg-transparent text-white relative overflow-hidden border-y border-white/5 shadow-[0_0_50px_rgba(0,210,255,0.1)]">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-900/30 via-purple-900/30 to-cyan-900/30 backdrop-blur-md"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
           <motion.div
             initial={{ scale: 0.8, opacity: 0 }}
             whileInView={{ scale: 1, opacity: 1 }}
             viewport={{ once: true }}
           >
              <div className="text-6xl md:text-8xl font-display font-black mb-4 tracking-tight text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-400 drop-shadow-[0_0_20px_rgba(255,255,255,0.4)]">
                 50+
              </div>
              <div className="text-2xl md:text-3xl font-medium text-cyan-200 drop-shadow-lg neon-text-cyan">
                Happy Clients Worldwide
              </div>
           </motion.div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-24 relative overflow-hidden bg-[#030305]">
        <div className="absolute top-0 left-0 w-[400px] h-[400px] bg-cyan-500/10 rounded-full blur-[100px] -z-10 mix-blend-screen"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-16 text-center">
            <h2 className="neon-text-purple text-purple-400 font-medium tracking-wider uppercase mb-3 drop-shadow-md">Plans</h2>
            <h3 className="text-3xl md:text-4xl font-display font-bold text-white drop-shadow-lg mb-4">
              🔥 Monthly Editing Plans
            </h3>
            <p className="text-gray-300 max-w-2xl mx-auto drop-shadow-sm">
              Grow Your Instagram & YouTube Journey with our tailored monthly packages.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { 
                name: 'Plan 1', 
                price: '4,999', 
                features: ['Option 1: 10 Videos & 10 Posts', 'OR Option 2: 15 Video Edits', 'Clips provided by client'] 
              },
              { 
                name: 'Plan 2', 
                price: '9,999', 
                features: ['Option 1: 25 Reels & 15 Posts', 'OR Option 2: 35 Reels', 'Clips provided by client'],
                popular: true
              },
              { 
                name: 'Plan 3', 
                price: '18,500', 
                features: ['Option 1: 60 Reels & 20 Posts', 'OR Option 2: 70 Reels', 'Clips provided by client'] 
              }
            ].map((plan, idx) => (
              <motion.div 
                key={plan.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className={cn(
                  "p-8 rounded-3xl relative transition-all group",
                  plan.popular ? "bg-gradient-to-b from-purple-900/40 to-cyan-900/40 border-2 border-cyan-500/50 shadow-[0_0_30px_rgba(0,210,255,0.2)] transform md:-translate-y-4" : "glass-card border border-white/10 hover:border-white/20"
                )}
              >
                {plan.popular && (
                  <div className="absolute top-0 right-8 transform -translate-y-1/2">
                    <span className="bg-gradient-to-r from-cyan-500 to-purple-500 text-white text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full shadow-lg">
                      Most Popular
                    </span>
                  </div>
                )}
                <h4 className="text-2xl font-bold font-display text-white mb-2">{plan.name}</h4>
                <div className="flex items-baseline gap-1 mb-6 border-b border-white/10 pb-6">
                  <span className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-400">
                    ₹{plan.price}
                  </span>
                  <span className="text-gray-400 font-medium">/ Month</span>
                </div>
                <ul className="space-y-4 mb-8">
                  {plan.features.map(f => (
                    <li key={f} className="flex items-start gap-3 text-gray-300">
                      <CheckCircle2 className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <button className={cn(
                  "w-full py-4 rounded-xl font-bold transition-all",
                  plan.popular 
                    ? "bg-gradient-to-r from-cyan-500 to-purple-500 text-white shadow-[0_0_20px_rgba(167,66,255,0.4)] hover:shadow-[0_0_30px_rgba(0,210,255,0.6)]" 
                    : "bg-white/10 text-white hover:bg-white/20"
                )}>
                  Choose Plan
                </button>
              </motion.div>
            ))}
          </div>

          <div className="mt-12 glass-card p-6 md:p-8 rounded-2xl border border-white/10 max-w-4xl mx-auto flex flex-col md:flex-row gap-6 items-start">
             <div className="w-12 h-12 rounded-full bg-cyan-500/10 flex items-center justify-center shrink-0">
                <Paintbrush className="w-6 h-6 text-cyan-400" />
             </div>
             <div>
                <h4 className="text-xl font-bold font-display text-white mb-3 flex items-center gap-2">
                   📌 Important Notes
                </h4>
                <ul className="space-y-2 text-gray-300">
                  <li>• All plans are monthly.</li>
                  <li>• Editing will be done on clips provided by the customer.</li>
                  <li>• Shoot service available at <span className="text-cyan-400 font-bold">₹500 + transport charges</span>.</li>
                  <li>• Shoot service requires minimum <span className="text-purple-400 font-bold">Plan 1</span> or above.</li>
                </ul>
             </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-24 bg-transparent relative">
        <div className="absolute top-1/2 left-0 w-[400px] h-[400px] bg-blue-500/10 rounded-full blur-[100px] -z-10 mix-blend-screen"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="neon-text-cyan text-cyan-400 font-medium tracking-wider uppercase mb-3 drop-shadow-md">About Me</h2>
            <h3 className="text-3xl md:text-4xl font-display font-bold mb-6 text-white drop-shadow-lg">
              Transforming Ideas Into <br className="hidden md:block"/> <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-400 drop-shadow-[0_0_10px_rgba(0,210,255,0.4)]">Visual Masterpieces</span>
            </h3>
            <p className="text-xl text-gray-300 leading-relaxed mb-12 drop-shadow-sm">
              I am Harsh, a Motion Graphics Artist from Meerut with over 3 years of extensive experience in video editing and creative design. I specialize in crafting engaging, high-retention visual content that helps brands stand out in the crowded digital landscape.
            </p>
          </div>

          {/* Skills Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
             {['After Effects', 'Premiere Pro', 'Photoshop', 'Canva', 'CorelDRAW', 'CapCut', 'AI Prompting', 'AI Video Creation'].map((skill, i) => (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9, y: 20 }}
                  whileInView={{ opacity: 1, scale: 1, y: 0 }}
                  whileHover={{ scale: 1.05, y: -5 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05, type: 'spring' }}
                  key={skill}
                  className="glass-card hover:border-cyan-400/50 hover:shadow-[0_0_20px_rgba(0,210,255,0.3)] rounded-xl p-4 text-center transition-all cursor-default font-medium text-gray-200"
                >
                  <span className="drop-shadow-md">{skill}</span>
                </motion.div>
             ))}
          </div>
        </div>
      </section>

      {/* CTA & Contact Section */}
      <section id="contact" className="py-24 bg-transparent relative border-t border-white/5">
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(0,210,255,0.05)_0%,rgba(167,66,255,0.05)_100%)] -z-10"></div>
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-cyan-500/10 rounded-full blur-[100px] -z-10 mix-blend-screen"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
           <div className="grid lg:grid-cols-2 gap-16 items-center">
              <div>
                 <h2 className="text-4xl md:text-5xl font-display font-bold mb-6 text-white drop-shadow-xl">Let's create something <br/><span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500 drop-shadow-[0_0_10px_rgba(0,210,255,0.3)]">amazing together.</span></h2>
                 <p className="text-gray-300 text-lg mb-10 max-w-md drop-shadow-sm">
                   Ready to elevate your brand's visuals? Reach out today to discuss your next big project.
                 </p>
                 
                 <div className="space-y-6 mb-10">
                    <div className="flex items-center gap-4 group">
                      <div className="w-14 h-14 rounded-full glass-card flex items-center justify-center text-cyan-400 group-hover:shadow-[0_0_20px_rgba(0,210,255,0.5)] group-hover:border-cyan-500/50 transition-all">
                        <Phone className="w-6 h-6 drop-shadow-md" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-400">Call Me</p>
                        <a href="tel:8868888148" className="text-xl font-medium text-white hover:text-cyan-400 transition-colors drop-shadow-md">8868888148</a>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 group">
                      <div className="w-14 h-14 rounded-full glass-card flex items-center justify-center text-purple-400 group-hover:shadow-[0_0_20px_rgba(167,66,255,0.5)] group-hover:border-purple-500/50 transition-all">
                        <Mail className="w-6 h-6 drop-shadow-md" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-400">Email Me</p>
                        <a href="mailto:proskillworks@gmail.com" className="text-xl font-medium text-white hover:text-purple-400 transition-colors drop-shadow-md">proskillworks@gmail.com</a>
                      </div>
                    </div>
                 </div>

                 <div className="flex flex-wrap gap-4">
                    <a href="https://wa.me/918868888148" target="_blank" rel="noreferrer" className="bg-gradient-to-r from-[#25D366] to-[#1ebc59] text-white px-8 py-3.5 rounded-full font-medium transition-all shadow-[0_0_20px_rgba(37,211,102,0.4)] hover:shadow-[0_0_30px_rgba(37,211,102,0.6)] flex items-center gap-2 border border-[#25D366]/50">
                       <MessageCircle className="w-5 h-5 drop-shadow-md" /> WhatsApp Me
                    </a>
                    <a href="mailto:proskillworks@gmail.com" className="glass-card hover:bg-white/10 hover:border-cyan-500/30 text-white px-8 py-3.5 rounded-full font-medium transition-all shadow-[0_0_15px_rgba(0,0,0,0.3)] flex items-center gap-2">
                       Hire Me
                    </a>
                 </div>
              </div>

              {/* Form Block */}
              <div className="glass-card p-8 rounded-3xl relative overflow-hidden backdrop-blur-2xl">
                  <div className="absolute top-0 right-10 w-40 h-40 bg-purple-500/20 blur-[50px] rounded-full mix-blend-screen"></div>
                  <div className="absolute bottom-0 left-10 w-40 h-40 bg-cyan-500/20 blur-[50px] rounded-full mix-blend-screen"></div>
                  
                  <h3 className="text-2xl font-display font-bold mb-6 text-white drop-shadow-md relative z-10">Send a Message</h3>
                  <form className="space-y-4 relative z-10" onSubmit={(e) => { e.preventDefault(); window.location.href="mailto:proskillworks@gmail.com";}}>
                     <div>
                       <input type="text" placeholder="Your Name" className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3.5 text-white placeholder-gray-500 focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition-all outline-none backdrop-blur-sm" />
                     </div>
                     <div>
                       <input type="email" placeholder="Your Email" className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3.5 text-white placeholder-gray-500 focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition-all outline-none backdrop-blur-sm" />
                     </div>
                     <div>
                       <textarea placeholder="Tell me about your project..." rows={4} className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3.5 text-white placeholder-gray-500 focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition-all outline-none resize-none backdrop-blur-sm"></textarea>
                     </div>
                     <button className="w-full bg-gradient-to-r from-cyan-500 to-purple-500 text-white hover:from-cyan-400 hover:to-purple-400 px-8 py-4 rounded-xl font-bold transition-all shadow-[0_0_20px_rgba(167,66,255,0.4)] hover:shadow-[0_0_30px_rgba(0,210,255,0.6)]">
                       Send Inquiry
                     </button>
                  </form>
              </div>
           </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="glass-nav pt-10 pb-8 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-6 text-gray-400">
           <div className="font-display font-bold text-xl text-white drop-shadow-md">
              Pro<span className="text-cyan-400 neon-text-cyan">Skill</span>
           </div>
           
           <div className="flex gap-4">
              <a href="#" className="w-10 h-10 rounded-full glass-card flex items-center justify-center hover:bg-white/10 hover:border-cyan-500/50 hover:shadow-[0_0_15px_rgba(0,210,255,0.4)] hover:text-cyan-400 transition-all text-gray-300">
                <Instagram className="w-5 h-5 drop-shadow-md" />
              </a>
              <a href="#" className="w-10 h-10 rounded-full glass-card flex items-center justify-center hover:bg-white/10 hover:border-purple-500/50 hover:shadow-[0_0_15px_rgba(167,66,255,0.4)] hover:text-purple-400 transition-all text-gray-300">
                <Youtube className="w-5 h-5 drop-shadow-md" />
              </a>
           </div>

           <div className="text-sm">
             © {new Date().getFullYear()} ProSkill by Vappy. All rights reserved.
           </div>
        </div>
      </footer>

      {/* Floating WhatsApp */}
      <a 
        href="https://wa.me/918868888148" 
        target="_blank" 
        rel="noreferrer"
        className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-gradient-to-r from-[#25D366] to-[#1ebc59] text-white rounded-full flex items-center justify-center shadow-[0_0_25px_rgba(37,211,102,0.6)] hover:scale-110 transition-transform border border-white/20"
      >
        <MessageCircle className="w-7 h-7 drop-shadow-lg" />
      </a>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { 
  LayoutDashboard, 
  Plus, 
  LogOut, 
  Edit, 
  Trash2, 
  Image as ImageIcon, 
  Link as LinkIcon, 
  X,
  Upload,
  Home as HomeIcon,
  Users
} from 'lucide-react';
import { PortfolioItem, CATEGORIES, DEFAULT_PORTFOLIO, Client } from '../types';
import {
  getPortfolio,
  createPortfolioItem,
  updatePortfolioItem,
  deletePortfolioItem,
  getClients,
  createClient,
  updateClient,
  deleteClient,
} from '../lib/api';

export default function Admin() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'portfolio' | 'clients'>('portfolio');
  const [items, setItems] = useState<PortfolioItem[]>([]);
  const [clients, setClients] = useState<Client[]>([]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isClientModalOpen, setIsClientModalOpen] = useState(false);

  const [editingItem, setEditingItem] = useState<PortfolioItem | null>(null);
  const [editingClient, setEditingClient] = useState<Client | null>(null);

  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [deleteClientConfirmId, setDeleteClientConfirmId] = useState<string | null>(null);

  // Form State Portfolio
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [type, setType] = useState<'image' | 'video'>('image');
  const [thumbnail, setThumbnail] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [youtubeLink, setYoutubeLink] = useState('');
  const [featured, setFeatured] = useState(false);

  // Form State Client
  const [clientName, setClientName] = useState('');
  const [clientLogo, setClientLogo] = useState('');
  const [clientLink, setClientLink] = useState('');
  const [clientPlatform, setClientPlatform] = useState<'Instagram' | 'YouTube' | 'Website' | 'Other'>('Instagram');
  const [clientDescription, setClientDescription] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('admin_token');
    if (!token) {
      navigate('/login');
      return;
    }
    fetchItems();
    fetchClients();
  }, [navigate]);

  const fetchItems = async () => {
    try {
      const saved = await getPortfolio();
      if (saved && saved.length > 0) {
        setItems(saved);
      } else {
        setItems(DEFAULT_PORTFOLIO);
      }
    } catch (e) {
      const saved = localStorage.getItem('proskill_portfolio');
      if (saved) {
        setItems(JSON.parse(saved));
      } else {
        setItems(DEFAULT_PORTFOLIO);
        localStorage.setItem('proskill_portfolio', JSON.stringify(DEFAULT_PORTFOLIO));
      }
    }
  };

  const fetchClients = async () => {
    try {
      const savedClients = await getClients();
      if (savedClients) {
        setClients(savedClients);
      } else {
        setClients([]);
      }
    } catch (e) {
      const savedClients = localStorage.getItem('proskill_clients');
      if (savedClients) {
        setClients(JSON.parse(savedClients));
      } else {
        setClients([]);
      }
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    navigate('/login');
  };

  const openAddModal = () => {
    setEditingItem(null);
    setTitle('');
    setCategory(CATEGORIES[0]);
    setType('image');
    setThumbnail('');
    setImages([]);
    setYoutubeLink('');
    setFeatured(false);
    setIsModalOpen(true);
  };

  const openEditModal = (item: PortfolioItem) => {
    setEditingItem(item);
    setTitle(item.title);
    setCategory(item.category);
    setType(item.type);
    setThumbnail(item.thumbnail);
    setImages(item.images || []);
    setYoutubeLink(item.youtubeLink || '');
    setFeatured(item.featured);
    setIsModalOpen(true);
  };

  const confirmDelete = async (id: string) => {
    const newItems = items.filter(item => item.id !== id);
    setItems(newItems);
    try {
      await deletePortfolioItem(id);
    } catch (e) {
      console.warn('Backend delete failed, falling back to localStorage.', e);
    }
    localStorage.setItem('proskill_portfolio', JSON.stringify(newItems));
    setDeleteConfirmId(null);
  };

  const confirmDeleteClient = async (id: string) => {
    const newClients = clients.filter(c => c.id !== id);
    setClients(newClients);
    try {
      await deleteClient(id);
    } catch (e) {
      console.warn('Backend delete client failed, falling back to localStorage.', e);
    }
    localStorage.setItem('proskill_clients', JSON.stringify(newClients));
    setDeleteClientConfirmId(null);
  };

  const openAddClientModal = () => {
    setEditingClient(null);
    setClientName('');
    setClientLogo('');
    setClientLink('');
    setClientPlatform('Instagram');
    setClientDescription('');
    setIsClientModalOpen(true);
  };

  const openEditClientModal = (client: Client) => {
    setEditingClient(client);
    setClientName(client.name);
    setClientLogo(client.logo);
    setClientLink(client.link || '');
    setClientPlatform(client.platform || 'Instagram');
    setClientDescription(client.description || '');
    setIsClientModalOpen(true);
  };

  const handleSubmitClient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientLogo) {
      alert('Client Logo is required');
      return;
    }

    const payload: Omit<Client, 'id'> = {
      name: clientName,
      logo: clientLogo,
      link: clientLink,
      platform: clientPlatform,
      description: clientDescription,
    };

    let newClients = [...clients];
    try {
      if (editingClient) {
        const updated = await updateClient(editingClient.id, payload);
        newClients = newClients.map(c => c.id === editingClient.id ? updated : c);
      } else {
        const created = await createClient(payload);
        newClients.push(created);
      }
      setClients(newClients);
      localStorage.setItem('proskill_clients', JSON.stringify(newClients));
      setIsClientModalOpen(false);
    } catch (e: any) {
      alert('Failed to save client. Error: ' + (e.message || e));
    }
  };

  const compressImage = (file: File): Promise<string> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;
          
          // Max dimensions
          const MAX_WIDTH = 800;
          const MAX_HEIGHT = 800;

          if (width > height) {
            if (width > MAX_WIDTH) {
              height = Math.round((height * MAX_WIDTH) / width);
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width = Math.round((width * MAX_HEIGHT) / height);
              height = MAX_HEIGHT;
            }
          }

          canvas.width = width;
          canvas.height = height;
          
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, width, height);
            // Compress to webp with 0.6 quality for much smaller size
            resolve(canvas.toDataURL('image/webp', 0.6));
          } else {
            resolve(e.target?.result as string);
          }
        };
        img.src = e.target?.result as string;
      };
      reader.readAsDataURL(file);
    });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, isThumbnail = false, isClient = false) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach(async (file: File) => {
      // Check if file is video. We can't compress video easily without a backend, so just set URL or throw error
      if (file.type.startsWith('video/')) {
        alert('Direct video upload is not supported in no-backend mode due to strict size limits. Please upload your video to YouTube and paste the YouTube Link instead.');
        return;
      }
      
      const compressedBase64 = await compressImage(file);
      
      if (isClient) {
        setClientLogo(compressedBase64);
      } else if (isThumbnail) {
        setThumbnail(compressedBase64);
      } else {
        setImages(prev => {
          if (prev.length >= 10) {
            alert('Maximum 10 images allowed');
            return prev;
          }
          return [...prev, compressedBase64];
        });
      }
    });
  };

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!thumbnail) {
      alert('Thumbnail is required');
      return;
    }

    const payload: Omit<PortfolioItem, 'id'> = {
      title,
      category,
      type,
      thumbnail,
      images: type === 'image' ? images : [],
      youtubeLink: type === 'video' ? youtubeLink : '',
      featured,
    };

    let newItems = [...items];
    try {
      if (editingItem) {
        const updated = await updatePortfolioItem(editingItem.id, payload);
        newItems = newItems.map(item => item.id === editingItem.id ? updated : item);
      } else {
        const created = await createPortfolioItem(payload);
        newItems.push(created);
      }
      setItems(newItems);
      localStorage.setItem('proskill_portfolio', JSON.stringify(newItems));
      setIsModalOpen(false);
    } catch (e: any) {
      if (e.name === 'QuotaExceededError' || e.message?.includes('quota')) {
        alert('Storage limit exceeded! Image file sizes are too large. Please use smaller images, compress them, or provide external Image URLs instead of uploading.');
      } else {
        alert('Failed to save portfolio item. Error: ' + (e.message || e));
      }
    }
  };

  return (
    <div className="min-h-screen flex bg-transparent text-white font-sans selection:bg-cyan-500/30 relative">
      <div className="absolute inset-0 bg-[#030305] -z-20"></div>
      <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-purple-500/10 rounded-full blur-[100px] -z-10 mix-blend-screen"></div>
      <div className="absolute bottom-1/4 left-1/4 w-[400px] h-[400px] bg-cyan-500/10 rounded-full blur-[100px] -z-10 mix-blend-screen"></div>

      {/* Sidebar */}
      <aside className="w-64 glass-nav border-r border-white/10 p-6 flex flex-col z-10 shadow-[4px_0_30px_rgba(0,0,0,0.5)]">
        <div className="mb-8 text-left">
           <h2 className="neon-text-cyan text-cyan-400 font-bold text-xs uppercase tracking-widest leading-loose drop-shadow-md">Admin Dashboard</h2>
           <p className="text-gray-500 text-[10px]">Secure Panel v2.4</p>
        </div>

        <nav className="flex-1 space-y-4">
          <button 
            onClick={() => setActiveTab('portfolio')}
            className={`flex items-center gap-3 w-full p-3 rounded-xl border font-semibold text-[11px] uppercase tracking-wider transition-all backdrop-blur-md ${
              activeTab === 'portfolio' ? "bg-gradient-to-r from-purple-500/20 to-cyan-500/20 border-white/10 shadow-[0_0_15px_rgba(167,66,255,0.2)] text-white" : "border-transparent text-gray-400 hover:text-white hover:bg-white/5 hover:border-white/10"
            }`}>
            <LayoutDashboard className={`w-5 h-5 ${activeTab === 'portfolio' ? "drop-shadow-md" : ""}`} />
            Portfolio Manager
          </button>
          <button 
            onClick={() => setActiveTab('clients')}
            className={`flex items-center gap-3 w-full p-3 rounded-xl border font-semibold text-[11px] uppercase tracking-wider transition-all backdrop-blur-md ${
              activeTab === 'clients' ? "bg-gradient-to-r from-purple-500/20 to-cyan-500/20 border-white/10 shadow-[0_0_15px_rgba(167,66,255,0.2)] text-white" : "border-transparent text-gray-400 hover:text-white hover:bg-white/5 hover:border-white/10"
            }`}>
            <Users className={`w-5 h-5 ${activeTab === 'clients' ? "drop-shadow-md" : ""}`} />
            Clients Manager
          </button>
          <button 
            onClick={() => navigate('/')} 
            className="flex items-center gap-3 w-full p-3 rounded-xl text-gray-400 hover:text-white hover:bg-white/5 border border-transparent hover:border-white/10 hover:shadow-[0_0_15px_rgba(0,210,255,0.2)] font-semibold text-[11px] uppercase tracking-wider transition-all"
          >
            <HomeIcon className="w-5 h-5" />
            Go to Home
          </button>
        </nav>

        <button 
          onClick={handleLogout}
          className="flex items-center gap-3 w-full p-3 text-[11px] uppercase tracking-wider font-semibold text-gray-500 hover:text-white hover:bg-white/5 border border-transparent hover:border-white/10 hover:shadow-[0_0_15px_rgba(255,50,50,0.2)] rounded-xl transition-all"
        >
          <LogOut className="w-4 h-4" />
          Logout
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto relative z-10">
        {activeTab === 'portfolio' ? (
          <>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
              <div>
                <h1 className="text-3xl font-bold font-display text-white drop-shadow-md">Manage Portfolio</h1>
                <p className="text-gray-400">Total {items.length} items</p>
              </div>
              <button 
                onClick={openAddModal}
                className="flex items-center gap-2 bg-gradient-to-r from-purple-500 to-cyan-500 hover:from-purple-400 hover:to-cyan-400 text-white px-5 py-2.5 rounded-xl font-bold transition-all shadow-[0_0_20px_rgba(167,66,255,0.4)] hover:shadow-[0_0_30px_rgba(0,210,255,0.6)]"
              >
                <Plus className="w-5 h-5 drop-shadow-md" />
                Add New Project
              </button>
            </div>

            {/* Items Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {items.map(item => (
                <motion.div 
                  key={item.id}
                  layout
                  className="glass-card shadow-lg border border-white/10 rounded-2xl overflow-hidden group hover:border-cyan-500/50 hover:shadow-[0_0_30px_rgba(0,210,255,0.2)] transition-all duration-300 transform-style-preserve-3d"
                  whileHover={{ rotateY: 2, rotateX: -2, scale: 1.02 }}
                  style={{ perspective: 1000 }}
                >
                  <div className="aspect-video relative overflow-hidden bg-white/5 border-b border-white/5">
                    <img 
                      src={item.thumbnail} 
                      alt={item.title} 
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                    <div className="absolute top-3 right-3 flex gap-2 z-10">
                      <div className="bg-black/40 border border-white/20 backdrop-blur-md text-[10px] uppercase px-2 py-1 rounded text-white font-bold flex items-center gap-1 shadow-sm">
                        {item.type === 'video' ? <LinkIcon className="w-3 h-3" /> : <ImageIcon className="w-3 h-3" />}
                        {item.type}
                      </div>
                      {item.featured && (
                        <div className="bg-gradient-to-r from-purple-500/80 to-cyan-500/80 border border-white/20 backdrop-blur-md text-[10px] uppercase px-2 py-1 rounded text-white font-bold shadow-sm">
                          Featured
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="p-5">
                    <p className="neon-text-cyan text-cyan-400 text-xs font-bold mb-2 uppercase tracking-wider drop-shadow-md">{item.category}</p>
                    <h3 className="font-bold text-lg mb-4 truncate text-white drop-shadow-sm">{item.title}</h3>
                    
                    <div className="flex justify-between items-center border-t border-white/10 pt-4 h-12">
                      <button 
                        onClick={() => openEditModal(item)}
                        className="p-2 text-gray-400 hover:text-cyan-400 hover:bg-white/10 hover:shadow-[0_0_15px_rgba(0,210,255,0.3)] rounded-lg transition-all"
                        title="Edit"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      {deleteConfirmId === item.id ? (
                        <div className="flex items-center gap-3">
                          <button onClick={() => confirmDelete(item.id)} className="text-red-400 font-bold text-xs hover:text-red-300 transition-colors drop-shadow-sm">Delete!</button>
                          <button onClick={() => setDeleteConfirmId(null)} className="text-gray-400 text-xs hover:text-white transition-colors">Cancel</button>
                        </div>
                      ) : (
                        <button 
                          onClick={() => setDeleteConfirmId(item.id)}
                          className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </>
        ) : (
          <>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
              <div>
                <h1 className="text-3xl font-bold font-display text-white drop-shadow-md">Manage Clients</h1>
                <p className="text-gray-400">Total {clients.length} clients</p>
              </div>
              <button 
                onClick={openAddClientModal}
                className="flex items-center gap-2 bg-gradient-to-r from-purple-500 to-cyan-500 hover:from-purple-400 hover:to-cyan-400 text-white px-5 py-2.5 rounded-xl font-bold transition-all shadow-[0_0_20px_rgba(167,66,255,0.4)] hover:shadow-[0_0_30px_rgba(0,210,255,0.6)]"
              >
                <Plus className="w-5 h-5 drop-shadow-md" />
                Add New Client
              </button>
            </div>

            {/* Clients Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
              {clients.map(client => (
                <motion.div 
                  key={client.id}
                  layout
                  className="glass-card shadow-lg border border-white/10 rounded-2xl overflow-hidden group hover:border-cyan-500/50 hover:shadow-[0_0_30px_rgba(0,210,255,0.2)] transition-all duration-300 flex flex-col"
                >
                  <div className="aspect-square relative flex items-center justify-center p-4 bg-white/5 border-b border-white/5">
                    <img 
                      src={client.logo} 
                      alt={client.name} 
                      className="max-w-full max-h-full object-contain filter drop-shadow-md"
                    />
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <h3 className="font-bold text-sm text-center mb-4 truncate text-white drop-shadow-sm">{client.name}</h3>
                    <div className="flex justify-between items-center border-t border-white/10 pt-3 h-10 mt-auto">
                      <button 
                        onClick={() => openEditClientModal(client)}
                        className="p-1.5 text-gray-400 hover:text-cyan-400 hover:bg-white/10 hover:shadow-[0_0_15px_rgba(0,210,255,0.3)] rounded-lg transition-all"
                        title="Edit"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      {deleteClientConfirmId === client.id ? (
                        <div className="flex items-center gap-2">
                          <button onClick={() => confirmDeleteClient(client.id)} className="text-red-400 font-bold text-[10px] hover:text-red-300 transition-colors">Del</button>
                          <button onClick={() => setDeleteClientConfirmId(null)} className="text-gray-400 text-[10px] hover:text-white transition-colors">No</button>
                        </div>
                      ) : (
                        <button 
                          onClick={() => setDeleteClientConfirmId(client.id)}
                          className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </>
        )}
      </main>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="glass-card border border-white/20 shadow-[0_0_50px_rgba(0,0,0,0.8)] w-full max-w-2xl rounded-2xl overflow-hidden my-auto"
          >
            <div className="flex justify-between items-center p-6 border-b border-white/10 bg-white/5">
              <h2 className="text-xl font-bold font-display text-white drop-shadow-md">
                {editingItem ? 'Edit Project' : 'Add New Project'}
              </h2>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-cyan-400 hover:shadow-[0_0_15px_rgba(0,210,255,0.4)] transition-all bg-white/5 p-2 rounded-full"
              >
                <X className="w-5 h-5 drop-shadow-md" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6 relative">
              <div className="grid grid-cols-2 gap-6 relative z-10">
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-sm font-medium text-gray-300 mb-2 drop-shadow-sm">Title</label>
                  <input
                    required
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/30 transition-all shadow-inner backdrop-blur-sm"
                  />
                </div>
                
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-sm font-medium text-gray-300 mb-2 drop-shadow-sm">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/30 transition-all shadow-inner backdrop-blur-sm"
                  >
                    {CATEGORIES.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6 relative z-10">
                 <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2 drop-shadow-sm">Post Type</label>
                    <div className="flex gap-4">
                      <label className="flex items-center gap-2 cursor-pointer bg-black/40 border border-white/10 px-4 py-2 rounded-xl hover:border-cyan-500/50 transition-all backdrop-blur-sm">
                        <input 
                          type="radio" 
                          checked={type === 'image'} 
                          onChange={() => setType('image')}
                          className="text-cyan-500 focus:ring-cyan-500/50 bg-black/50 border-white/20" 
                        />
                        <span className="text-sm font-medium text-gray-300">Image Gallery</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer bg-black/40 border border-white/10 px-4 py-2 rounded-xl hover:border-cyan-500/50 transition-all backdrop-blur-sm">
                        <input 
                          type="radio" 
                          checked={type === 'video'} 
                          onChange={() => setType('video')}
                          className="text-cyan-500 focus:ring-cyan-500/50 bg-black/50 border-white/20"
                        />
                        <span className="text-sm font-medium text-gray-300">YouTube Video</span>
                      </label>
                    </div>
                 </div>
                 
                 <div className="flex items-end">
                    <label className="flex items-center gap-2 cursor-pointer p-4 bg-black/40 border border-white/10 rounded-xl w-full hover:border-purple-500/50 transition-all backdrop-blur-sm shadow-inner group">
                      <input 
                        type="checkbox" 
                        checked={featured} 
                        onChange={(e) => setFeatured(e.target.checked)}
                        className="text-purple-500 focus:ring-purple-500/50 rounded bg-black/50 border-white/20"
                      />
                      <span className="text-sm font-medium text-gray-300 group-hover:text-white transition-colors">Mark as Featured</span>
                    </label>
                 </div>
              </div>

              {/* Thumbnail */}
              <div className="relative z-10">
                <label className="block text-sm font-medium text-gray-300 mb-2 drop-shadow-sm">Thumbnail Image (Required)</label>
                <div className="flex gap-4 items-center">
                  {thumbnail && (
                    <div className="relative rounded-xl overflow-hidden shadow-[0_0_20px_rgba(0,0,0,0.5)] border border-white/20">
                      <img src={thumbnail} alt="Thumbnail preview" className="h-24 w-40 object-cover" />
                    </div>
                  )}
                  <label className="cursor-pointer glass-card hover:bg-white/10 text-white px-6 py-3 rounded-xl transition-all flex items-center gap-2 border border-white/10 hover:border-cyan-500/50 hover:shadow-[0_0_15px_rgba(0,210,255,0.3)] backdrop-blur-md">
                    <Upload className="w-5 h-5 drop-shadow-md text-cyan-400" />
                    <span className="text-sm font-bold">Upload Thumbnail</span>
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e, true)} />
                  </label>
                </div>
              </div>

              {/* Dynamic field based on type */}
              <div className="relative z-10 bg-black/20 p-4 rounded-xl border border-white/5">
                {type === 'video' ? (
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2 drop-shadow-sm">YouTube Link</label>
                    <input
                      required
                      type="url"
                      value={youtubeLink}
                      onChange={(e) => setYoutubeLink(e.target.value)}
                      placeholder="https://www.youtube.com/watch?v=..."
                      className="w-full bg-black/40 border border-white/10 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/30 transition-all shadow-inner backdrop-blur-sm"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2 drop-shadow-sm">
                      Gallery Images (Max 10)
                    </label>
                    <label className={`cursor-pointer inline-block text-white px-4 py-2 rounded-xl transition-all mb-4 border border-white/10 backdrop-blur-sm ${
                      images.length < 10 
                        ? "glass-card hover:border-cyan-500/50 hover:shadow-[0_0_15px_rgba(0,210,255,0.3)] bg-white/5" 
                        : "bg-gray-800/50 text-gray-500 border-gray-700/50 opacity-50 cursor-not-allowed"
                    }`}>
                      <div className="flex items-center gap-2">
                        <Upload className="w-4 h-4 drop-shadow-md" />
                        <span className="text-sm font-medium">{images.length < 10 ? 'Upload Images' : 'Limit Reached (10)'}</span>
                      </div>
                      <input 
                        type="file" 
                        accept="image/*" 
                        multiple 
                        className="hidden" 
                        onChange={(e) => handleImageUpload(e, false)} 
                        disabled={images.length >= 10}
                      />
                    </label>
                    
                    {images.length > 0 && (
                       <div className="flex flex-wrap gap-3 p-3 bg-black/30 rounded-xl border border-white/5 shadow-inner">
                         {images.map((img, idx) => (
                           <div key={idx} className="relative group rounded-lg overflow-hidden border border-white/10 shadow-sm">
                             <img src={img} className="h-16 w-16 object-cover" alt={`upload-${idx}`} />
                             <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                               <button 
                                 type="button" 
                                 onClick={() => removeImage(idx)}
                                 className="bg-red-500 hover:bg-red-600 text-white rounded-full p-1 shadow-[0_0_10px_rgba(255,0,0,0.5)] transform hover:scale-110 transition-transform"
                               >
                                 <X className="w-3 h-3 drop-shadow-sm" />
                               </button>
                             </div>
                           </div>
                         ))}
                       </div>
                    )}
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-3 pt-6 border-t border-white/10 relative z-10">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-6 py-2 rounded-xl font-bold text-gray-400 hover:text-white hover:bg-white/10 transition-all border border-transparent hover:border-white/10"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-400 hover:to-purple-400 text-white px-8 py-2 rounded-xl font-bold transition-all shadow-[0_0_20px_rgba(167,66,255,0.4)] hover:shadow-[0_0_30px_rgba(0,210,255,0.6)]"
                >
                  Save Project
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Client Modal */}
      {isClientModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="glass-card border border-white/20 shadow-[0_0_50px_rgba(0,0,0,0.8)] w-full max-w-lg rounded-2xl overflow-hidden my-auto"
          >
            <div className="flex justify-between items-center p-6 border-b border-white/10 bg-white/5">
              <h2 className="text-xl font-bold font-display text-white drop-shadow-md">
                {editingClient ? 'Edit Client' : 'Add New Client'}
              </h2>
              <button 
                onClick={() => setIsClientModalOpen(false)}
                className="text-gray-400 hover:text-cyan-400 hover:shadow-[0_0_15px_rgba(0,210,255,0.4)] transition-all bg-white/5 p-2 rounded-full"
              >
                <X className="w-5 h-5 drop-shadow-md" />
              </button>
            </div>

            <form onSubmit={handleSubmitClient} className="p-6 space-y-6 relative">
              <div className="space-y-4 relative z-10">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2 drop-shadow-sm">Client Name</label>
                  <input
                    required
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/30 transition-all shadow-inner backdrop-blur-sm"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2 drop-shadow-sm">Client Link (Optional)</label>
                  <input
                    type="url"
                    value={clientLink}
                    onChange={(e) => setClientLink(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/30 transition-all shadow-inner backdrop-blur-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2 drop-shadow-sm">Platform</label>
                  <select
                    value={clientPlatform}
                    onChange={(e) => setClientPlatform(e.target.value as any)}
                    className="w-full bg-black/40 border border-white/10 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/30 transition-all shadow-inner backdrop-blur-sm appearance-none"
                  >
                    <option value="Instagram">Instagram</option>
                    <option value="YouTube">YouTube</option>
                    <option value="Website">Website</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2 drop-shadow-sm">Description (Optional)</label>
                  <textarea
                    value={clientDescription}
                    onChange={(e) => setClientDescription(e.target.value)}
                    rows={2}
                    className="w-full bg-black/40 border border-white/10 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/30 transition-all shadow-inner backdrop-blur-sm resize-none"
                  />
                </div>

                <div className="relative z-10">
                  <label className="block text-sm font-medium text-gray-300 mb-2 drop-shadow-sm">Client Logo (Required)</label>
                  <div className="flex flex-col gap-4">
                    {clientLogo && (
                      <div className="relative rounded-xl overflow-hidden shadow-[0_0_20px_rgba(0,0,0,0.5)] border border-white/20 w-32 h-32 flex items-center justify-center bg-white/5 p-2">
                        <img src={clientLogo} alt="Client Logo preview" className="max-w-full max-h-full object-contain" />
                      </div>
                    )}
                    <label className="cursor-pointer glass-card hover:bg-white/10 text-white px-6 py-3 rounded-xl transition-all flex items-center justify-center gap-2 border border-white/10 hover:border-cyan-500/50 hover:shadow-[0_0_15px_rgba(0,210,255,0.3)] backdrop-blur-md">
                      <Upload className="w-5 h-5 drop-shadow-md text-cyan-400" />
                      <span className="text-sm font-bold">Upload Logo</span>
                      <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e, false, true)} />
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-6 border-t border-white/10 relative z-10">
                <button
                  type="button"
                  onClick={() => setIsClientModalOpen(false)}
                  className="px-6 py-2 rounded-xl font-bold text-gray-400 hover:text-white hover:bg-white/10 transition-all border border-transparent hover:border-white/10"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-400 hover:to-purple-400 text-white px-8 py-2 rounded-xl font-bold transition-all shadow-[0_0_20px_rgba(167,66,255,0.4)] hover:shadow-[0_0_30px_rgba(0,210,255,0.6)]"
                >
                  Save Client
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}

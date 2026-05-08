export interface PortfolioItem {
  id: string;
  title: string;
  category: string;
  thumbnail: string;
  type: 'image' | 'video';
  images: string[];
  youtubeLink?: string;
  featured: boolean;
}

export interface Client {
  id: string;
  name: string;
  logo: string;
  link?: string;
  platform?: 'Instagram' | 'YouTube' | 'Website' | 'Other';
  description?: string;
}

export const CATEGORIES = [
  'Reels Edits',
  'Motion Graphics',
  'Logo Design',
  'UI/UX Design',
  'Social Media Posts',
  'YouTube Thumbnails'
];

export const DEFAULT_PORTFOLIO: PortfolioItem[] = [
  {
    id: "1",
    title: "Neon Cyberpunk Visuals",
    category: "Motion Graphics",
    thumbnail: "https://images.unsplash.com/photo-1555680202-c86f0e12f086?auto=format&fit=crop&q=80&w=800",
    type: "video",
    images: [],
    youtubeLink: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    featured: true
  },
  {
    id: "2",
    title: "Agency Brand Identity",
    category: "Logo Design",
    thumbnail: "https://images.unsplash.com/photo-1626785774573-4b799315345d?auto=format&fit=crop&q=80&w=800",
    type: "image",
    images: [
      "https://images.unsplash.com/photo-1626785774573-4b799315345d?auto=format&fit=crop&q=80&w=800"
    ],
    youtubeLink: "",
    featured: false
  },
  {
    id: "3",
    title: "Fintech App UI/UX Edit",
    category: "UI/UX Design",
    thumbnail: "https://images.unsplash.com/photo-1607519114002-86105db02cb8?auto=format&fit=crop&q=80&w=800",
    type: "image",
    images: [
      "https://images.unsplash.com/photo-1607519114002-86105db02cb8?auto=format&fit=crop&q=80&w=800"
    ],
    youtubeLink: "",
    featured: false
  }
];

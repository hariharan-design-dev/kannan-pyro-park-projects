'use client';

import React, { useState, useMemo, useEffect, Suspense } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AdminSidebar } from '@/components/layout/admin-sidebar';
import { 
  Search, 
  Bell, 
  User, 
  ExternalLink, 
  Save, 
  Edit3, 
  Monitor, 
  Tablet, 
  Smartphone, 
  Plus, 
  ArrowRight, 
  X, 
  Layers, 
  HelpCircle, 
  Globe, 
  BellRing, 
  Share2, 
  Lock,
  ChevronRight,
  MapPin,
  Phone,
  MessageSquare,
  Mail,
  Heart,
  ShoppingBag,
  Sparkles,
  Award,
  ShieldCheck,
  Truck,
  UploadCloud,
  Trash2,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  MoveUp,
  MoveDown,
  Star,
  Package,
  Medal,
  ChevronLeft,
  Filter,
  Check,
  Tag,
  Navigation,
  Instagram,
  Facebook,
  Youtube
} from 'lucide-react';

export interface WebsiteSectionData {
  id: string;
  sectionNumber: number;
  name: string;
  description: string;
  thumbnail: string;
  enabled: boolean;
  itemCountBadge?: string;
}

// Hero Data Types
export interface HeroCtaData {
  label: string;
  href: string;
}

export interface HeroSectionData {
  id: string;
  eyebrow: string;
  heading: string;
  description: string;
  primaryCta: HeroCtaData;
  secondaryCta: HeroCtaData;
  image: string | null;
  visible: boolean;
  updatedAt: string;
}

// Trust / Highlights Data Types
export interface HighlightItem {
  id: string;
  title: string;
  description: string;
  iconName: string;
  order: number;
}

export interface TrustHighlightsSectionData {
  id: string;
  items: HighlightItem[];
  visible: boolean;
  updatedAt: string;
}

// About Section Data Types
export interface AboutCtaData {
  label: string;
  href: string;
}

export interface AboutSectionData {
  id: string;
  eyebrow: string;
  heading: string;
  description: string;
  supportingText: string;
  cta: AboutCtaData;
  image: string | null;
  visible: boolean;
  updatedAt: string;
}

// Banners Section Data Types
export interface BannerCtaData {
  label: string;
  href: string;
}

export interface BannerItem {
  id: string;
  eyebrow: string;
  heading: string;
  description: string;
  cta: BannerCtaData;
  image: string | null;
  visible: boolean;
  order: number;
}

export interface BannersSectionData {
  id: string;
  items: BannerItem[];
  visible: boolean;
  updatedAt: string;
}

// Categories Section Data Types
export interface HomepageCategoryPresentation {
  categoryId: string;
  categoryName: string;
  defaultImage: string;
  visible: boolean;
  order: number;
  homepageLabelOverride?: string;
  homepageDescOverride?: string;
  homepageImageOverride?: string | null;
}

export interface CategoriesSectionData {
  id: string;
  heading: string;
  description: string;
  items: HomepageCategoryPresentation[];
  visible: boolean;
  updatedAt: string;
}

// Catalog Product Definition
export interface CatalogProduct {
  id: string;
  name: string;
  category: string;
  price: number;
  image: string;
  slug: string;
}

// Featured Products Section Data Types
export interface FeaturedProductItem {
  productId: string;
  productName: string;
  categoryName: string;
  price: number;
  defaultImage: string;
  slug: string;
  order: number;
  homepageImageOverride?: string | null;
}

export interface FeaturedProductsSectionData {
  id: string;
  heading: string;
  description: string;
  items: FeaturedProductItem[];
  visible: boolean;
  updatedAt: string;
}

// Offers Section Data Types
export interface OfferCtaData {
  label: string;
  href: string;
}

export interface OfferItem {
  id: string;
  badge: string;
  title: string;
  description: string;
  cta: OfferCtaData;
  image: string | null;
  active: boolean;
  order: number;
}

export interface OffersSectionData {
  id: string;
  heading: string;
  description: string;
  items: OfferItem[];
  visible: boolean;
  updatedAt: string;
}

// Visit Kanna Section Data Types
export interface VisitKannaCtaData {
  label: string;
  href: string;
}

export interface VisitKannaSectionData {
  id: string;
  eyebrow: string;
  heading: string;
  description: string;
  phonePrimary: string;
  phoneSecondary: string;
  email: string;
  address: string;
  image: string | null;
  cta: VisitKannaCtaData;
  visible: boolean;
  updatedAt: string;
}

// Final CTA Section Data Types
export interface FinalCtaButtonData {
  label: string;
  href: string;
}

export interface FinalCtaSectionData {
  id: string;
  eyebrow: string;
  heading: string;
  description: string;
  cta: FinalCtaButtonData;
  image: string | null;
  visible: boolean;
  updatedAt: string;
}

// Footer Section Data Types
export interface FooterNavLink {
  id: string;
  label: string;
  href: string;
}

export interface FooterSectionData {
  id: string;
  brandHeading: string;
  brandDescription: string;
  quickLinks: FooterNavLink[];
  supportLinks: FooterNavLink[];
  contact: {
    email: string;
    phonePrimary: string;
    phoneSecondary: string;
    address: string;
    locationUrl: string;
  };
  social: {
    instagramUrl: string;
    facebookUrl: string;
    youtubeUrl?: string;
  };
  copyright: string;
  visible: boolean;
  updatedAt: string;
}

// Notification Preferences Data Types
export interface NotificationPreferencesData {
  activities: {
    newCustomerRequest: boolean;
    lowStockAlert: boolean;
    outOfStockAlert: boolean;
    productUpdate: boolean;
  };
  delivery: {
    inApp: boolean;
    email: boolean;
  };
  updatedAt?: string;
}

// Master Catalog Products List
const masterCatalogProducts: CatalogProduct[] = [
  {
    id: 'prod-1',
    name: 'Flower Pots Big',
    category: 'Flower Pots',
    price: 420,
    image: '/assets/prod-flower-pots-big.jpg',
    slug: 'flower-pots-big',
  },
  {
    id: 'prod-2',
    name: 'Sky Shot 12 Shots',
    category: 'Aerial Shots',
    price: 650,
    image: '/assets/prod-sky-shot.jpg',
    slug: 'sky-shot-12-shots',
  },
  {
    id: 'prod-3',
    name: 'Rocket Classic',
    category: 'Rockets',
    price: 450,
    image: '/assets/prod-rocket-classic.jpg',
    slug: 'rocket-classic',
  },
  {
    id: 'prod-4',
    name: 'Ground Chakkar Deluxe',
    category: 'Ground Chakkars',
    price: 230,
    image: '/assets/prod-ground-chakkar.jpg',
    slug: 'ground-chakkar-deluxe',
  },
  {
    id: 'prod-5',
    name: 'Sparklers Electric 30cm',
    category: 'Sparklers',
    price: 180,
    image: '/assets/cat-sparklers.jpg',
    slug: 'sparklers-electric-30cm',
  },
  {
    id: 'prod-6',
    name: 'Multi Color Fountain',
    category: 'Fancy Novelties',
    price: 520,
    image: '/assets/cat-flower-pots.jpg',
    slug: 'multi-color-fountain',
  },
  {
    id: 'prod-7',
    name: 'Family Celebration Pack',
    category: 'Gift Boxes',
    price: 2490,
    image: '/assets/prod-family-pack.jpg',
    slug: 'family-celebration-pack',
  },
  {
    id: 'prod-8',
    name: 'Peacock Fountain',
    category: 'Kids Special',
    price: 310,
    image: '/assets/cat-flower-pots.jpg',
    slug: 'peacock-fountain',
  },
];

const initialSections: WebsiteSectionData[] = [
  {
    id: 'hero',
    sectionNumber: 1,
    name: 'Hero Section',
    description: 'Main banner and call to action',
    thumbnail: '/assets/hero-krishna.jpg',
    enabled: true,
  },
  {
    id: 'trust',
    sectionNumber: 2,
    name: 'Highlights',
    description: 'Quality and trust indicators',
    thumbnail: '/assets/cat-sparklers.jpg',
    enabled: true,
    itemCountBadge: '4 Items',
  },
  {
    id: 'about',
    sectionNumber: 3,
    name: 'About Section',
    description: 'About Kanna Pyro Park',
    thumbnail: '/assets/kanna-logo-emblem.png',
    enabled: true,
  },
  {
    id: 'banners',
    sectionNumber: 4,
    name: 'Banners',
    description: 'Promotional banners and offers',
    thumbnail: '/assets/hero-krishna.jpg',
    enabled: true,
    itemCountBadge: '3 Banners',
  },
  {
    id: 'categories',
    sectionNumber: 5,
    name: 'Categories',
    description: 'Fireworks categories display',
    thumbnail: '/assets/cat-flower-pots.jpg',
    enabled: true,
    itemCountBadge: '8 Categories',
  },
  {
    id: 'featured',
    sectionNumber: 6,
    name: 'Featured Products',
    description: 'Product showcase section',
    thumbnail: '/assets/prod-flower-pots-big.jpg',
    enabled: true,
    itemCountBadge: '4 Products',
  },
  {
    id: 'offers',
    sectionNumber: 7,
    name: 'Offers',
    description: 'Special offers and discounts',
    thumbnail: '/assets/cat-gift-boxes.jpg',
    enabled: true,
    itemCountBadge: '2 Offers',
  },
  {
    id: 'visit',
    sectionNumber: 8,
    name: 'Visit Kanna',
    description: 'Contact information and location',
    thumbnail: '/assets/sivakasi-map.jpg',
    enabled: true,
  },
  {
    id: 'final_cta',
    sectionNumber: 9,
    name: 'Final CTA',
    description: 'Bottom call to action section',
    thumbnail: '/assets/baby-krishna.jpg',
    enabled: true,
  },
  {
    id: 'footer',
    sectionNumber: 10,
    name: 'Footer',
    description: 'Website footer information',
    thumbnail: '/assets/admin-krishna.jpg',
    enabled: true,
  },
];

const initialSavedHero: HeroSectionData = {
  id: 'hero',
  eyebrow: 'KANNA PYRO PARK',
  heading: 'Celebrate with DIVINE LIGHT',
  description: 'Premium Quality Fireworks from the heart of Sivakasi. Crafted for unforgettable moments and lasting joy.',
  primaryCta: {
    label: 'Explore Products',
    href: '/products',
  },
  secondaryCta: {
    label: 'Discover Kanna',
    href: '#about',
  },
  image: '/assets/hero-krishna.jpg',
  visible: true,
  updatedAt: 'Oct 24, 2024',
};

const initialSavedTrust: TrustHighlightsSectionData = {
  id: 'trust',
  visible: true,
  updatedAt: 'Oct 24, 2024',
  items: [
    {
      id: 'hl-1',
      title: 'Premium Quality',
      description: 'Rigorous safety standards',
      iconName: 'ShieldCheck',
      order: 1,
    },
    {
      id: 'hl-2',
      title: 'Wide Variety',
      description: 'Curated collections for all',
      iconName: 'Sparkles',
      order: 2,
    },
    {
      id: 'hl-3',
      title: 'Sivakasi Excellence',
      description: 'Direct from the source',
      iconName: 'Award',
      order: 3,
    },
    {
      id: 'hl-4',
      title: 'Trusted Service',
      description: 'Dedicated customer care',
      iconName: 'Truck',
      order: 4,
    },
  ],
};

const initialSavedAbout: AboutSectionData = {
  id: 'about',
  eyebrow: 'ABOUT KANNA PYRO PARK',
  heading: 'Where Tradition Meets Celebration',
  description: 'Rooted in the rich heritage of Sivakasi, Kanna Pyro Park has been illuminating the night skies and bringing joy to countless families for generations. We believe fireworks are not just about light and sound; they are the physical manifestation of joy, success, and divine blessings.',
  supportingText: 'Handcrafted crackers made with strict quality control and safety standards for all celebrations.',
  cta: {
    label: 'Read Our Full Story',
    href: '/#about',
  },
  image: '/assets/kanna-logo-emblem.png',
  visible: true,
  updatedAt: 'Oct 24, 2024',
};

const initialSavedBanners: BannersSectionData = {
  id: 'banners',
  visible: true,
  updatedAt: 'Oct 24, 2024',
  items: [
    {
      id: 'bnr-1',
      eyebrow: 'PROMOTIONAL BANNER',
      heading: 'Diwali Super Early Bird Booking Open!',
      description: 'Reserve your favorite Sivakasi crackers early with special festival discounts.',
      cta: {
        label: 'Explore Banner',
        href: '/products?tag=early-bird',
      },
      image: '/assets/hero-krishna.jpg',
      visible: true,
      order: 1,
    },
    {
      id: 'bnr-2',
      eyebrow: 'SEASONAL OFFER',
      heading: 'Family Combo Pack Special Discount',
      description: 'Get up to 25% off on bulk family celebration boxes with free delivery.',
      cta: {
        label: 'View Combo Packs',
        href: '/products?category=combos',
      },
      image: '/assets/admin-krishna.jpg',
      visible: true,
      order: 2,
    },
    {
      id: 'bnr-3',
      eyebrow: 'EXPRESS SIVAKASI DELIVERY',
      heading: 'Direct Factory Dispatch to Your Doorstep',
      description: 'Order authentic Sivakasi fireworks with complete safety packaging and quick tracking.',
      cta: {
        label: 'Order Now',
        href: '/products',
      },
      image: '/assets/baby-krishna.jpg',
      visible: true,
      order: 3,
    },
  ],
};

const initialSavedCategories: CategoriesSectionData = {
  id: 'categories',
  heading: 'Explore Our Fireworks Categories',
  description: 'Discover our curated collection of premium celebration essentials, crafted with precision in Sivakasi.',
  visible: true,
  updatedAt: 'Oct 24, 2024',
  items: [
    {
      categoryId: 'cat-flower-pots',
      categoryName: 'Flower Pots',
      defaultImage: '/assets/cat-flower-pots.jpg',
      homepageLabelOverride: 'Flower Pots',
      homepageDescOverride: 'Bright bursts of colour & fountains',
      visible: true,
      order: 1,
    },
    {
      categoryId: 'cat-sparklers',
      categoryName: 'Sparklers',
      defaultImage: '/assets/cat-sparklers.jpg',
      homepageLabelOverride: 'Sparklers',
      homepageDescOverride: 'Classic handheld sparklers for joy',
      visible: true,
      order: 2,
    },
    {
      categoryId: 'cat-rockets',
      categoryName: 'Rockets',
      defaultImage: '/assets/cat-rockets.jpg',
      homepageLabelOverride: 'Rockets',
      homepageDescOverride: 'High altitude whistling rockets',
      visible: true,
      order: 3,
    },
    {
      categoryId: 'cat-ground-chakkars',
      categoryName: 'Ground Chakkars',
      defaultImage: '/assets/cat-ground-chakkars.jpg',
      homepageLabelOverride: 'Ground Chakkars',
      homepageDescOverride: 'Spinning ground wheels & spinners',
      visible: true,
      order: 4,
    },
    {
      categoryId: 'cat-fancy-novelties',
      categoryName: 'Fancy Novelties',
      defaultImage: '/assets/cat-flower-pots.jpg',
      homepageLabelOverride: 'Fancy Novelties',
      homepageDescOverride: 'Vibrant multi-color fountains',
      visible: true,
      order: 5,
    },
    {
      categoryId: 'cat-aerial-shots',
      categoryName: 'Aerial Shots',
      defaultImage: '/assets/cat-rockets.jpg',
      homepageLabelOverride: 'Aerial Shots',
      homepageDescOverride: 'Sky shots and multi-shot shells',
      visible: true,
      order: 6,
    },
    {
      categoryId: 'cat-kids-special',
      categoryName: 'Kids Special',
      defaultImage: '/assets/cat-sparklers.jpg',
      homepageLabelOverride: 'Kids Special',
      homepageDescOverride: 'Safe sparklers & novelty items',
      visible: true,
      order: 7,
    },
    {
      categoryId: 'cat-gift-boxes',
      categoryName: 'Gift Boxes',
      defaultImage: '/assets/cat-gift-boxes.jpg',
      homepageLabelOverride: 'Gift Boxes',
      homepageDescOverride: 'Curated family celebration packs',
      visible: true,
      order: 8,
    },
  ],
};

const initialSavedFeatured: FeaturedProductsSectionData = {
  id: 'featured',
  heading: 'Handpicked Products for Your Celebrations',
  description: 'Top seller fireworks curated for vibrant family occasions and memorable light displays.',
  visible: true,
  updatedAt: 'Oct 24, 2024',
  items: [
    {
      productId: 'prod-1',
      productName: 'Flower Pots Big',
      categoryName: 'Flower Pots',
      price: 420,
      defaultImage: '/assets/prod-flower-pots-big.jpg',
      slug: 'flower-pots-big',
      order: 1,
    },
    {
      productId: 'prod-2',
      productName: 'Sky Shot 12 Shots',
      categoryName: 'Aerial Shots',
      price: 650,
      defaultImage: '/assets/prod-sky-shot.jpg',
      slug: 'sky-shot-12-shots',
      order: 2,
    },
    {
      productId: 'prod-3',
      productName: 'Rocket Classic',
      categoryName: 'Rockets',
      price: 450,
      defaultImage: '/assets/prod-rocket-classic.jpg',
      slug: 'rocket-classic',
      order: 3,
    },
    {
      productId: 'prod-4',
      productName: 'Ground Chakkar Deluxe',
      categoryName: 'Ground Chakkars',
      price: 230,
      defaultImage: '/assets/prod-ground-chakkar.jpg',
      slug: 'ground-chakkar-deluxe',
      order: 4,
    },
  ],
};

const initialSavedOffers: OffersSectionData = {
  id: 'offers',
  heading: 'Special Offers and Discounts',
  description: 'Exclusive seasonal discounts and celebration bonus deals available for a limited time.',
  visible: true,
  updatedAt: 'Oct 24, 2024',
  items: [
    {
      id: 'off-1',
      badge: '20% OFF',
      title: 'Festival Special 20% OFF',
      description: 'Get 20% off on all family celebration boxes. Valid till 15 Nov 2026.',
      cta: {
        label: 'Claim Offer',
        href: '/products?tag=discount',
      },
      image: '/assets/prod-sky-shot.jpg',
      active: true,
      order: 1,
    },
    {
      id: 'off-2',
      badge: 'BUY 2 GET 1',
      title: 'Combo Offer Buy 2 Get 1 Free',
      description: 'Buy any 2 ground chakkars and get 1 flower pot pack free! Valid till 20 Nov 2026.',
      cta: {
        label: 'View Deal',
        href: '/products?category=combos',
      },
      image: '/assets/prod-family-pack.jpg',
      active: true,
      order: 2,
    },
  ],
};

const initialSavedVisit: VisitKannaSectionData = {
  id: 'visit',
  eyebrow: 'LET\'S CONNECT',
  heading: 'Visit Our Sivakasi HQ',
  description: 'Feel free to reach out to our team for product information, volume availability, and fireworks assistance.',
  phonePrimary: '8190078401',
  phoneSecondary: '9787771865',
  email: 'kannanpyropark@gmail.com',
  address: '123 Heritage Road, Sivakasi',
  image: '/assets/sivakasi-map.jpg',
  cta: {
    label: 'Get Driving Directions',
    href: 'https://share.google/EQi30wiQxqJt7ZCkj',
  },
  visible: true,
  updatedAt: 'Oct 24, 2024',
};

const initialSavedFinalCta: FinalCtaSectionData = {
  id: 'final_cta',
  eyebrow: 'MAKE YOUR CELEBRATION BRIGHTER',
  heading: 'Ready to Light Up Your Celebrations?',
  description: 'Explore Kanna Pyro Park and discover the right fireworks for your celebration.',
  cta: {
    label: 'Explore All Products',
    href: '/products',
  },
  image: '/assets/baby-krishna.jpg',
  visible: true,
  updatedAt: 'Oct 24, 2024',
};

// INITIAL SAVED FOOTER DATA (ORIGINAL BUSINESS INFORMATION AS VERIFIED BY SPEC)
const initialSavedFooter: FooterSectionData = {
  id: 'footer',
  brandHeading: 'Kanna Pyro Park',
  brandDescription: 'Premium fireworks crafted with heritage and precision in Sivakasi. Illuminating your celebrations with divine light and joy.',
  quickLinks: [
    { id: 'ql-1', label: 'Products', href: '/products' },
    { id: 'ql-2', label: 'About Us', href: '/#about' },
    { id: 'ql-3', label: 'Contact', href: '/#contact' },
  ],
  supportLinks: [
    { id: 'sl-1', label: 'Privacy Policy', href: '/#privacy' },
    { id: 'sl-2', label: 'Shipping Policy', href: '/#shipping' },
    { id: 'sl-3', label: 'Return Policy', href: '/#returns' },
  ],
  contact: {
    email: 'kannanpyropark@gmail.com',
    phonePrimary: '8190078401',
    phoneSecondary: '9787771865',
    address: '123 Heritage Road, Sivakasi',
    locationUrl: 'https://share.google/EQi30wiQxqJt7ZCkj',
  },
  social: {
    instagramUrl: 'https://www.instagram.com/kannanpyropark?utm_source=qr',
    facebookUrl: 'https://www.facebook.com/share/19KDDCpfcQ/?mibextid=wwXIfr',
    youtubeUrl: 'https://www.youtube.com/@KannaPyroPark',
  },
  copyright: '© 2026 Kanna Pyro Park. All rights reserved.',
  visible: true,
  updatedAt: 'Oct 24, 2024',
};

// INITIAL SAVED NOTIFICATION PREFERENCES (MATCHING APPROVED UI REFERENCE)
const initialSavedNotifications: NotificationPreferencesData = {
  activities: {
    newCustomerRequest: true,
    lowStockAlert: true,
    outOfStockAlert: false,
    productUpdate: false,
  },
  delivery: {
    inApp: true,
    email: true,
  },
  updatedAt: 'Oct 24, 2024',
};

const iconMap: Record<string, React.ElementType> = {
  ShieldCheck,
  Sparkles,
  Award,
  Truck,
  Heart,
  ShoppingBag,
  Star,
  Package,
  Medal,
};

function SettingsContent() {
  const searchParams = useSearchParams();
  const tabQuery = searchParams ? searchParams.get('tab') : null;

  // Settings Sub-Sidebar Tab State (Website, Notifications, Account)
  const [activeSettingsTab, setActiveSettingsTab] = useState<'website' | 'notifications' | 'account'>('website');

  useEffect(() => {
    if (tabQuery === 'notifications') {
      setActiveSettingsTab('notifications');
    } else if (tabQuery === 'account') {
      setActiveSettingsTab('account');
    } else if (tabQuery === 'website') {
      setActiveSettingsTab('website');
    }
  }, [tabQuery]);

  useEffect(() => {
    async function loadDbSettings() {
      try {
        const { getSiteSettings } = await import('@/services/settings-service');
        const dbSettings = await getSiteSettings();
        if (dbSettings) {
          setSavedFooter((prev) => ({
            ...prev,
            contact: {
              ...prev.contact,
              email: dbSettings.contactEmail || prev.contact.email,
              phonePrimary: dbSettings.contactPhone || prev.contact.phonePrimary,
              phoneSecondary: dbSettings.contactWhatsapp || prev.contact.phoneSecondary,
              address: dbSettings.address || prev.contact.address,
            },
            social: {
              ...prev.social,
              youtubeUrl: dbSettings.youtubeUrl || prev.social.youtubeUrl,
              instagramUrl: dbSettings.instagramUrl || prev.social.instagramUrl,
              facebookUrl: dbSettings.facebookUrl || prev.social.facebookUrl,
            },
          }));
          setDraftFooter((prev) => ({
            ...prev,
            contact: {
              ...prev.contact,
              email: dbSettings.contactEmail || prev.contact.email,
              phonePrimary: dbSettings.contactPhone || prev.contact.phonePrimary,
              phoneSecondary: dbSettings.contactWhatsapp || prev.contact.phoneSecondary,
              address: dbSettings.address || prev.contact.address,
            },
            social: {
              ...prev.social,
              youtubeUrl: dbSettings.youtubeUrl || prev.social.youtubeUrl,
              instagramUrl: dbSettings.instagramUrl || prev.social.instagramUrl,
              facebookUrl: dbSettings.facebookUrl || prev.social.facebookUrl,
            },
          }));
        }
      } catch (err) {
        console.warn('Failed to load DB site_settings:', err);
      }
    }

    loadDbSettings();
  }, []);

  // Website Sections List State
  const [sections, setSections] = useState<WebsiteSectionData[]>(initialSections);
  const [activeDeviceView, setActiveDeviceView] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');

  // Selected Section ID & Drawer Editor State
  const [selectedSectionId, setSelectedSectionId] = useState<string>('hero');
  const [isHeroDrawerOpen, setIsHeroDrawerOpen] = useState<boolean>(false);
  const [isTrustDrawerOpen, setIsTrustDrawerOpen] = useState<boolean>(false);
  const [isAboutDrawerOpen, setIsAboutDrawerOpen] = useState<boolean>(false);
  const [isBannersDrawerOpen, setIsBannersDrawerOpen] = useState<boolean>(false);
  const [isCategoriesDrawerOpen, setIsCategoriesDrawerOpen] = useState<boolean>(false);
  const [isFeaturedDrawerOpen, setIsFeaturedDrawerOpen] = useState<boolean>(false);
  const [isOffersDrawerOpen, setIsOffersDrawerOpen] = useState<boolean>(false);
  const [isVisitDrawerOpen, setIsVisitDrawerOpen] = useState<boolean>(false);
  const [isFinalCtaDrawerOpen, setIsFinalCtaDrawerOpen] = useState<boolean>(false);
  const [isFooterDrawerOpen, setIsFooterDrawerOpen] = useState<boolean>(false);

  // Product Selection Picker Modal State
  const [isProductPickerOpen, setIsProductPickerOpen] = useState<boolean>(false);
  const [pickerSearchQuery, setPickerSearchQuery] = useState<string>('');
  const [pickerCategoryFilter, setPickerCategoryFilter] = useState<string>('All');

  // HERO DATA ARCHITECTURE: Saved vs Draft State
  const [savedHero, setSavedHero] = useState<HeroSectionData>(initialSavedHero);
  const [draftHero, setDraftHero] = useState<HeroSectionData>(initialSavedHero);

  // TRUST DATA ARCHITECTURE: Saved vs Draft State
  const [savedTrust, setSavedTrust] = useState<TrustHighlightsSectionData>(initialSavedTrust);
  const [draftTrust, setDraftTrust] = useState<TrustHighlightsSectionData>(initialSavedTrust);

  // ABOUT DATA ARCHITECTURE: Saved vs Draft State
  const [savedAbout, setSavedAbout] = useState<AboutSectionData>(initialSavedAbout);
  const [draftAbout, setDraftAbout] = useState<AboutSectionData>(initialSavedAbout);

  // BANNERS DATA ARCHITECTURE: Saved vs Draft State
  const [savedBanners, setSavedBanners] = useState<BannersSectionData>(initialSavedBanners);
  const [draftBanners, setDraftBanners] = useState<BannersSectionData>(initialSavedBanners);

  // CATEGORIES DATA ARCHITECTURE: Saved vs Draft State
  const [savedCategories, setSavedCategories] = useState<CategoriesSectionData>(initialSavedCategories);
  const [draftCategories, setDraftCategories] = useState<CategoriesSectionData>(initialSavedCategories);

  // FEATURED PRODUCTS ARCHITECTURE: Saved vs Draft State
  const [savedFeatured, setSavedFeatured] = useState<FeaturedProductsSectionData>(initialSavedFeatured);
  const [draftFeatured, setDraftFeatured] = useState<FeaturedProductsSectionData>(initialSavedFeatured);

  // OFFERS DATA ARCHITECTURE: Saved vs Draft State
  const [savedOffers, setSavedOffers] = useState<OffersSectionData>(initialSavedOffers);
  const [draftOffers, setDraftOffers] = useState<OffersSectionData>(initialSavedOffers);

  // VISIT KANNA ARCHITECTURE: Saved vs Draft State
  const [savedVisit, setSavedVisit] = useState<VisitKannaSectionData>(initialSavedVisit);
  const [draftVisit, setDraftVisit] = useState<VisitKannaSectionData>(initialSavedVisit);

  // FINAL CTA ARCHITECTURE: Saved vs Draft State
  const [savedFinalCta, setSavedFinalCta] = useState<FinalCtaSectionData>(initialSavedFinalCta);
  const [draftFinalCta, setDraftFinalCta] = useState<FinalCtaSectionData>(initialSavedFinalCta);

  // FOOTER DATA ARCHITECTURE: Saved vs Draft State
  const [savedFooter, setSavedFooter] = useState<FooterSectionData>(initialSavedFooter);
  const [draftFooter, setDraftFooter] = useState<FooterSectionData>(initialSavedFooter);

  // NOTIFICATION PREFERENCES: Saved vs Draft State
  const [savedNotifications, setSavedNotifications] = useState<NotificationPreferencesData>(initialSavedNotifications);
  const [draftNotifications, setDraftNotifications] = useState<NotificationPreferencesData>(initialSavedNotifications);

  // Active Preview Banner Slide Index
  const [previewBannerIndex, setPreviewBannerIndex] = useState<number>(0);

  // Deletion Confirmation Modal State
  const [deletingHighlightId, setDeletingHighlightId] = useState<string | null>(null);
  const [deletingBannerId, setDeletingBannerId] = useState<string | null>(null);
  const [deletingOfferId, setDeletingOfferId] = useState<string | null>(null);

  // Image Upload Validation & Status Feedback
  const [uploadError, setUploadError] = useState<string>('');
  const [toastMessage, setToastMessage] = useState<string>('');

  // Check for Unsaved Changes
  const hasUnsavedHeroChanges = useMemo(() => {
    return JSON.stringify(savedHero) !== JSON.stringify(draftHero);
  }, [savedHero, draftHero]);

  const hasUnsavedTrustChanges = useMemo(() => {
    return JSON.stringify(savedTrust) !== JSON.stringify(draftTrust);
  }, [savedTrust, draftTrust]);

  const hasUnsavedAboutChanges = useMemo(() => {
    return JSON.stringify(savedAbout) !== JSON.stringify(draftAbout);
  }, [savedAbout, draftAbout]);

  const hasUnsavedBannersChanges = useMemo(() => {
    return JSON.stringify(savedBanners) !== JSON.stringify(draftBanners);
  }, [savedBanners, draftBanners]);

  const hasUnsavedCategoriesChanges = useMemo(() => {
    return JSON.stringify(savedCategories) !== JSON.stringify(draftCategories);
  }, [savedCategories, draftCategories]);

  const hasUnsavedFeaturedChanges = useMemo(() => {
    return JSON.stringify(savedFeatured) !== JSON.stringify(draftFeatured);
  }, [savedFeatured, draftFeatured]);

  const hasUnsavedOffersChanges = useMemo(() => {
    return JSON.stringify(savedOffers) !== JSON.stringify(draftOffers);
  }, [savedOffers, draftOffers]);

  const hasUnsavedVisitChanges = useMemo(() => {
    return JSON.stringify(savedVisit) !== JSON.stringify(draftVisit);
  }, [savedVisit, draftVisit]);

  const hasUnsavedFinalCtaChanges = useMemo(() => {
    return JSON.stringify(savedFinalCta) !== JSON.stringify(draftFinalCta);
  }, [savedFinalCta, draftFinalCta]);

  const hasUnsavedFooterChanges = useMemo(() => {
    return JSON.stringify(savedFooter) !== JSON.stringify(draftFooter);
  }, [savedFooter, draftFooter]);

  const hasUnsavedNotificationChanges = useMemo(() => {
    return JSON.stringify(savedNotifications) !== JSON.stringify(draftNotifications);
  }, [savedNotifications, draftNotifications]);

  const hasAnyUnsavedChanges = 
    hasUnsavedHeroChanges || 
    hasUnsavedTrustChanges || 
    hasUnsavedAboutChanges || 
    hasUnsavedBannersChanges || 
    hasUnsavedCategoriesChanges ||
    hasUnsavedFeaturedChanges ||
    hasUnsavedOffersChanges ||
    hasUnsavedVisitChanges ||
    hasUnsavedFinalCtaChanges ||
    hasUnsavedFooterChanges ||
    hasUnsavedNotificationChanges;

  // Active Visible Banners List in Live Preview
  const activeVisibleBanners = useMemo(() => {
    return draftBanners.items.filter((b) => b.visible);
  }, [draftBanners]);

  // Active Visible Categories List in Live Preview
  const activeVisibleCategories = useMemo(() => {
    return draftCategories.items.filter((c) => c.visible);
  }, [draftCategories]);

  // Active Visible Offers List in Live Preview
  const activeVisibleOffers = useMemo(() => {
    return draftOffers.items.filter((o) => o.active);
  }, [draftOffers]);

  // Filtered Product Catalog items inside Add Product modal
  const filteredPickerProducts = useMemo(() => {
    return masterCatalogProducts.filter((p) => {
      const matchesSearch = p.name.toLowerCase().includes(pickerSearchQuery.toLowerCase()) ||
                            p.category.toLowerCase().includes(pickerSearchQuery.toLowerCase());
      const matchesCategory = pickerCategoryFilter === 'All' || p.category === pickerCategoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [pickerSearchQuery, pickerCategoryFilter]);

  // Unique categories list for picker filter
  const pickerCategoriesList = useMemo(() => {
    const cats = new Set(masterCatalogProducts.map((p) => p.category));
    return ['All', ...Array.from(cats)];
  }, []);

  // HERO SECTION HANDLERS
  const handleOpenHeroEditor = () => {
    setSelectedSectionId('hero');
    setDraftHero(savedHero);
    setUploadError('');
    setIsTrustDrawerOpen(false);
    setIsAboutDrawerOpen(false);
    setIsBannersDrawerOpen(false);
    setIsCategoriesDrawerOpen(false);
    setIsFeaturedDrawerOpen(false);
    setIsOffersDrawerOpen(false);
    setIsVisitDrawerOpen(false);
    setIsFinalCtaDrawerOpen(false);
    setIsFooterDrawerOpen(false);
    setIsHeroDrawerOpen(true);
  };

  const toggleHeroVisibility = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const newVisible = !draftHero.visible;
    setDraftHero((prev) => ({ ...prev, visible: newVisible }));
    setSections((prev) =>
      prev.map((s) => (s.id === 'hero' ? { ...s, enabled: newVisible } : s))
    );
  };

  const handleHeroImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError('');
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setUploadError('Invalid image file format. Please upload a JPG, JPEG, PNG, or WEBP image.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setUploadError('Image size exceeds 5MB limit. Please choose a smaller image file.');
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setDraftHero((prev) => ({ ...prev, image: objectUrl }));
  };

  const handleRemoveHeroImage = () => {
    setUploadError('');
    setDraftHero((prev) => ({ ...prev, image: null }));
  };

  const handleSaveHeroChanges = (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    if (draftHero.primaryCta.label.trim() && !draftHero.primaryCta.href.trim()) {
      setUploadError('Please enter a destination URL for the Primary CTA button.');
      return;
    }

    setSavedHero(draftHero);
    setIsHeroDrawerOpen(false);
    setToastMessage('Hero section updated successfully.');
    setTimeout(() => setToastMessage(''), 3500);
  };

  const handleCancelHeroChanges = () => {
    setDraftHero(savedHero);
    setUploadError('');
    setIsHeroDrawerOpen(false);
  };

  // TRUST / HIGHLIGHTS HANDLERS
  const handleOpenTrustEditor = () => {
    setSelectedSectionId('trust');
    setDraftTrust(savedTrust);
    setUploadError('');
    setIsHeroDrawerOpen(false);
    setIsAboutDrawerOpen(false);
    setIsBannersDrawerOpen(false);
    setIsCategoriesDrawerOpen(false);
    setIsFeaturedDrawerOpen(false);
    setIsOffersDrawerOpen(false);
    setIsVisitDrawerOpen(false);
    setIsFinalCtaDrawerOpen(false);
    setIsFooterDrawerOpen(false);
    setIsTrustDrawerOpen(true);
  };

  const toggleTrustVisibility = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const newVisible = !draftTrust.visible;
    setDraftTrust((prev) => ({ ...prev, visible: newVisible }));
    setSections((prev) =>
      prev.map((s) => (s.id === 'trust' ? { ...s, enabled: newVisible } : s))
    );
  };

  const handleUpdateHighlightField = (id: string, field: keyof HighlightItem, value: string) => {
    setDraftTrust((prev) => ({
      ...prev,
      items: prev.items.map((item) => (item.id === id ? { ...item, [field]: value } : item)),
    }));
  };

  const handleAddHighlightItem = () => {
    const newId = `hl-${Date.now()}`;
    const newOrder = draftTrust.items.length + 1;
    const newItem: HighlightItem = {
      id: newId,
      title: 'New Highlight',
      description: 'Custom trust feature',
      iconName: 'Sparkles',
      order: newOrder,
    };

    setDraftTrust((prev) => ({
      ...prev,
      items: [...prev.items, newItem],
    }));

    setSections((prev) =>
      prev.map((s) => (s.id === 'trust' ? { ...s, itemCountBadge: `${draftTrust.items.length + 1} Items` } : s))
    );
  };

  const handleDeleteHighlightConfirm = (id: string) => {
    setDraftTrust((prev) => ({
      ...prev,
      items: prev.items.filter((item) => item.id !== id),
    }));
    setDeletingHighlightId(null);

    setSections((prev) =>
      prev.map((s) => (s.id === 'trust' ? { ...s, itemCountBadge: `${draftTrust.items.length - 1} Items` } : s))
    );
  };

  const handleMoveHighlight = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === draftTrust.items.length - 1) return;

    const newItems = [...draftTrust.items];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    const temp = newItems[index];
    newItems[index] = newItems[targetIndex];
    newItems[targetIndex] = temp;

    setDraftTrust((prev) => ({ ...prev, items: newItems }));
  };

  const handleSaveTrustChanges = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSavedTrust(draftTrust);
    setIsTrustDrawerOpen(false);
    setToastMessage('Trust / Highlights section updated successfully.');
    setTimeout(() => setToastMessage(''), 3500);
  };

  const handleCancelTrustChanges = () => {
    setDraftTrust(savedTrust);
    setIsTrustDrawerOpen(false);
  };

  // ABOUT SECTION HANDLERS
  const handleOpenAboutEditor = () => {
    setSelectedSectionId('about');
    setDraftAbout(savedAbout);
    setUploadError('');
    setIsHeroDrawerOpen(false);
    setIsTrustDrawerOpen(false);
    setIsBannersDrawerOpen(false);
    setIsCategoriesDrawerOpen(false);
    setIsFeaturedDrawerOpen(false);
    setIsOffersDrawerOpen(false);
    setIsVisitDrawerOpen(false);
    setIsFinalCtaDrawerOpen(false);
    setIsFooterDrawerOpen(false);
    setIsAboutDrawerOpen(true);
  };

  const toggleAboutVisibility = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const newVisible = !draftAbout.visible;
    setDraftAbout((prev) => ({ ...prev, visible: newVisible }));
    setSections((prev) =>
      prev.map((s) => (s.id === 'about' ? { ...s, enabled: newVisible } : s))
    );
  };

  const handleAboutImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError('');
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setUploadError('Invalid image file format. Please upload a JPG, JPEG, PNG, or WEBP image.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setUploadError('Image size exceeds 5MB limit. Please choose a smaller image file.');
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setDraftAbout((prev) => ({ ...prev, image: objectUrl }));
  };

  const handleRemoveAboutImage = () => {
    setUploadError('');
    setDraftAbout((prev) => ({ ...prev, image: null }));
  };

  const handleSaveAboutChanges = (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    if (!draftAbout.heading.trim()) {
      setUploadError('Main Heading is required.');
      return;
    }

    setSavedAbout(draftAbout);
    setIsAboutDrawerOpen(false);
    setToastMessage('About section updated successfully.');
    setTimeout(() => setToastMessage(''), 3500);
  };

  const handleCancelAboutChanges = () => {
    setDraftAbout(savedAbout);
    setUploadError('');
    setIsAboutDrawerOpen(false);
  };

  // BANNERS SECTION HANDLERS
  const handleOpenBannersEditor = () => {
    setSelectedSectionId('banners');
    setDraftBanners(savedBanners);
    setUploadError('');
    setIsHeroDrawerOpen(false);
    setIsTrustDrawerOpen(false);
    setIsAboutDrawerOpen(false);
    setIsCategoriesDrawerOpen(false);
    setIsFeaturedDrawerOpen(false);
    setIsOffersDrawerOpen(false);
    setIsVisitDrawerOpen(false);
    setIsFinalCtaDrawerOpen(false);
    setIsFooterDrawerOpen(false);
    setIsBannersDrawerOpen(true);
  };

  const toggleBannersVisibility = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const newVisible = !draftBanners.visible;
    setDraftBanners((prev) => ({ ...prev, visible: newVisible }));
    setSections((prev) =>
      prev.map((s) => (s.id === 'banners' ? { ...s, enabled: newVisible } : s))
    );
  };

  const handleUpdateBannerField = (id: string, field: keyof BannerItem, value: any) => {
    setDraftBanners((prev) => ({
      ...prev,
      items: prev.items.map((item) => (item.id === id ? { ...item, [field]: value } : item)),
    }));
  };

  const handleUpdateBannerCta = (id: string, ctaField: 'label' | 'href', value: string) => {
    setDraftBanners((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.id === id ? { ...item, cta: { ...item.cta, [ctaField]: value } } : item
      ),
    }));
  };

  const handleBannerImageFileChange = (id: string, e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError('');
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setUploadError('Invalid image file format. Please upload a JPG, JPEG, PNG, or WEBP image.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setUploadError('Image size exceeds 5MB limit. Please choose a smaller image file.');
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    handleUpdateBannerField(id, 'image', objectUrl);
  };

  const handleAddBannerItem = () => {
    const newId = `bnr-${Date.now()}`;
    const newOrder = draftBanners.items.length + 1;
    const newBanner: BannerItem = {
      id: newId,
      eyebrow: 'NEW PROMOTIONAL BANNER',
      heading: 'New Promotional Offer Headline',
      description: 'Enter promotional description details here.',
      cta: {
        label: 'Explore Offer',
        href: '/products',
      },
      image: '/assets/hero-krishna.jpg',
      visible: true,
      order: newOrder,
    };

    setDraftBanners((prev) => ({
      ...prev,
      items: [...prev.items, newBanner],
    }));

    setSections((prev) =>
      prev.map((s) => (s.id === 'banners' ? { ...s, itemCountBadge: `${draftBanners.items.length + 1} Banners` } : s))
    );
  };

  const handleDeleteBannerConfirm = (id: string) => {
    setDraftBanners((prev) => ({
      ...prev,
      items: prev.items.filter((item) => item.id !== id),
    }));
    setDeletingBannerId(null);

    setSections((prev) =>
      prev.map((s) => (s.id === 'banners' ? { ...s, itemCountBadge: `${draftBanners.items.length - 1} Banners` } : s))
    );
  };

  const handleMoveBanner = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === draftBanners.items.length - 1) return;

    const newItems = [...draftBanners.items];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    const temp = newItems[index];
    newItems[index] = newItems[targetIndex];
    newItems[targetIndex] = temp;

    setDraftBanners((prev) => ({ ...prev, items: newItems }));
  };

  const handleSaveBannersChanges = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSavedBanners(draftBanners);
    setIsBannersDrawerOpen(false);
    setToastMessage('Banners section updated successfully.');
    setTimeout(() => setToastMessage(''), 3500);
  };

  const handleCancelBannersChanges = () => {
    setDraftBanners(savedBanners);
    setIsBannersDrawerOpen(false);
  };

  // CATEGORIES SECTION HANDLERS
  const handleOpenCategoriesEditor = () => {
    setSelectedSectionId('categories');
    setDraftCategories(savedCategories);
    setUploadError('');
    setIsHeroDrawerOpen(false);
    setIsTrustDrawerOpen(false);
    setIsAboutDrawerOpen(false);
    setIsBannersDrawerOpen(false);
    setIsFeaturedDrawerOpen(false);
    setIsOffersDrawerOpen(false);
    setIsVisitDrawerOpen(false);
    setIsFinalCtaDrawerOpen(false);
    setIsFooterDrawerOpen(false);
    setIsCategoriesDrawerOpen(true);
  };

  const toggleCategoriesVisibility = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const newVisible = !draftCategories.visible;
    setDraftCategories((prev) => ({ ...prev, visible: newVisible }));
    setSections((prev) =>
      prev.map((s) => (s.id === 'categories' ? { ...s, enabled: newVisible } : s))
    );
  };

  const handleUpdateCategoryPresentationField = (
    categoryId: string,
    field: keyof HomepageCategoryPresentation,
    value: any
  ) => {
    setDraftCategories((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.categoryId === categoryId ? { ...item, [field]: value } : item
      ),
    }));
  };

  const handleCategoryImageFileChange = (categoryId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError('');
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setUploadError('Invalid image file format. Please upload a JPG, JPEG, PNG, or WEBP image.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setUploadError('Image size exceeds 5MB limit. Please choose a smaller image file.');
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    handleUpdateCategoryPresentationField(categoryId, 'homepageImageOverride', objectUrl);
  };

  const handleMoveCategory = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === draftCategories.items.length - 1) return;

    const newItems = [...draftCategories.items];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    const temp = newItems[index];
    newItems[index] = newItems[targetIndex];
    newItems[targetIndex] = temp;

    setDraftCategories((prev) => ({ ...prev, items: newItems }));
  };

  const handleSaveCategoriesChanges = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSavedCategories(draftCategories);
    setIsCategoriesDrawerOpen(false);
    setToastMessage('Categories section updated successfully.');
    setTimeout(() => setToastMessage(''), 3500);
  };

  const handleCancelCategoriesChanges = () => {
    setDraftCategories(savedCategories);
    setIsCategoriesDrawerOpen(false);
  };

  // FEATURED PRODUCTS SECTION HANDLERS
  const handleOpenFeaturedEditor = () => {
    setSelectedSectionId('featured');
    setDraftFeatured(savedFeatured);
    setUploadError('');
    setIsHeroDrawerOpen(false);
    setIsTrustDrawerOpen(false);
    setIsAboutDrawerOpen(false);
    setIsBannersDrawerOpen(false);
    setIsCategoriesDrawerOpen(false);
    setIsOffersDrawerOpen(false);
    setIsVisitDrawerOpen(false);
    setIsFinalCtaDrawerOpen(false);
    setIsFooterDrawerOpen(false);
    setIsFeaturedDrawerOpen(true);
  };

  const toggleFeaturedVisibility = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const newVisible = !draftFeatured.visible;
    setDraftFeatured((prev) => ({ ...prev, visible: newVisible }));
    setSections((prev) =>
      prev.map((s) => (s.id === 'featured' ? { ...s, enabled: newVisible } : s))
    );
  };

  // OFFERS SECTION HANDLERS
  const handleOpenOffersEditor = () => {
    setSelectedSectionId('offers');
    setDraftOffers(savedOffers);
    setUploadError('');
    setIsHeroDrawerOpen(false);
    setIsTrustDrawerOpen(false);
    setIsAboutDrawerOpen(false);
    setIsBannersDrawerOpen(false);
    setIsCategoriesDrawerOpen(false);
    setIsFeaturedDrawerOpen(false);
    setIsVisitDrawerOpen(false);
    setIsFinalCtaDrawerOpen(false);
    setIsFooterDrawerOpen(false);
    setIsOffersDrawerOpen(true);
  };

  const toggleOffersVisibility = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const newVisible = !draftOffers.visible;
    setDraftOffers((prev) => ({ ...prev, visible: newVisible }));
    setSections((prev) =>
      prev.map((s) => (s.id === 'offers' ? { ...s, enabled: newVisible } : s))
    );
  };

  // VISIT KANNA SECTION HANDLERS
  const handleOpenVisitEditor = () => {
    setSelectedSectionId('visit');
    setDraftVisit(savedVisit);
    setUploadError('');
    setIsHeroDrawerOpen(false);
    setIsTrustDrawerOpen(false);
    setIsAboutDrawerOpen(false);
    setIsBannersDrawerOpen(false);
    setIsCategoriesDrawerOpen(false);
    setIsFeaturedDrawerOpen(false);
    setIsOffersDrawerOpen(false);
    setIsFinalCtaDrawerOpen(false);
    setIsFooterDrawerOpen(false);
    setIsVisitDrawerOpen(true);
  };

  const toggleVisitVisibility = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const newVisible = !draftVisit.visible;
    setDraftVisit((prev) => ({ ...prev, visible: newVisible }));
    setSections((prev) =>
      prev.map((s) => (s.id === 'visit' ? { ...s, enabled: newVisible } : s))
    );
  };

  // FINAL CTA SECTION HANDLERS
  const handleOpenFinalCtaEditor = () => {
    setSelectedSectionId('final_cta');
    setDraftFinalCta(savedFinalCta);
    setUploadError('');
    setIsHeroDrawerOpen(false);
    setIsTrustDrawerOpen(false);
    setIsAboutDrawerOpen(false);
    setIsBannersDrawerOpen(false);
    setIsCategoriesDrawerOpen(false);
    setIsFeaturedDrawerOpen(false);
    setIsOffersDrawerOpen(false);
    setIsVisitDrawerOpen(false);
    setIsFooterDrawerOpen(false);
    setIsFinalCtaDrawerOpen(true);
  };

  const toggleFinalCtaVisibility = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const newVisible = !draftFinalCta.visible;
    setDraftFinalCta((prev) => ({ ...prev, visible: newVisible }));
    setSections((prev) =>
      prev.map((s) => (s.id === 'final_cta' ? { ...s, enabled: newVisible } : s))
    );
  };

  // FOOTER SECTION HANDLERS
  const handleOpenFooterEditor = () => {
    setSelectedSectionId('footer');
    setDraftFooter(savedFooter);
    setUploadError('');
    setIsHeroDrawerOpen(false);
    setIsTrustDrawerOpen(false);
    setIsAboutDrawerOpen(false);
    setIsBannersDrawerOpen(false);
    setIsCategoriesDrawerOpen(false);
    setIsFeaturedDrawerOpen(false);
    setIsOffersDrawerOpen(false);
    setIsVisitDrawerOpen(false);
    setIsFinalCtaDrawerOpen(false);
    setIsFooterDrawerOpen(true);
  };

  const toggleFooterVisibility = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const newVisible = !draftFooter.visible;
    setDraftFooter((prev) => ({ ...prev, visible: newVisible }));
    setSections((prev) =>
      prev.map((s) => (s.id === 'footer' ? { ...s, enabled: newVisible } : s))
    );
  };

  const toggleSectionEnabled = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (id === 'hero') toggleHeroVisibility(e);
    else if (id === 'trust') toggleTrustVisibility(e);
    else if (id === 'about') toggleAboutVisibility(e);
    else if (id === 'banners') toggleBannersVisibility(e);
    else if (id === 'categories') toggleCategoriesVisibility(e);
    else if (id === 'featured') toggleFeaturedVisibility(e);
    else if (id === 'offers') toggleOffersVisibility(e);
    else if (id === 'visit') toggleVisitVisibility(e);
    else if (id === 'final_cta') toggleFinalCtaVisibility(e);
    else if (id === 'footer') toggleFooterVisibility(e);
    else {
      setSections((prev) =>
        prev.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s))
      );
    }
  };

  // Footer Navigation Link Operations
  const handleUpdateFooterNavLink = (
    type: 'quickLinks' | 'supportLinks',
    id: string,
    field: 'label' | 'href',
    value: string
  ) => {
    setDraftFooter((prev) => ({
      ...prev,
      [type]: prev[type].map((item) => (item.id === id ? { ...item, [field]: value } : item)),
    }));
  };

  const handleAddFooterNavLink = (type: 'quickLinks' | 'supportLinks') => {
    const newId = `${type === 'quickLinks' ? 'ql' : 'sl'}-${Date.now()}`;
    const newLink: FooterNavLink = {
      id: newId,
      label: 'New Link',
      href: '/products',
    };

    setDraftFooter((prev) => ({
      ...prev,
      [type]: [...prev[type], newLink],
    }));
  };

  const handleDeleteFooterNavLink = (type: 'quickLinks' | 'supportLinks', id: string) => {
    setDraftFooter((prev) => ({
      ...prev,
      [type]: prev[type].filter((item) => item.id !== id),
    }));
  };

  const handleSaveFooterChanges = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    if (!draftFooter.contact.email.trim() || !draftFooter.contact.email.includes('@')) {
      setUploadError('Please enter a valid email address.');
      return;
    }

    if (!draftFooter.contact.phonePrimary.trim()) {
      setUploadError('Primary phone number is required.');
      return;
    }

    try {
      const { updateSiteSettings, isValidUrl } = await import('@/services/settings-service');

      if (draftFooter.social.youtubeUrl && !isValidUrl(draftFooter.social.youtubeUrl)) {
        setUploadError('Please enter a valid YouTube URL (must start with http:// or https://)');
        return;
      }
      if (draftFooter.social.instagramUrl && !isValidUrl(draftFooter.social.instagramUrl)) {
        setUploadError('Please enter a valid Instagram URL (must start with http:// or https://)');
        return;
      }
      if (draftFooter.social.facebookUrl && !isValidUrl(draftFooter.social.facebookUrl)) {
        setUploadError('Please enter a valid Facebook URL (must start with http:// or https://)');
        return;
      }

      await updateSiteSettings({
        contactEmail: draftFooter.contact.email,
        contactPhone: draftFooter.contact.phonePrimary,
        contactWhatsapp: draftFooter.contact.phoneSecondary || draftFooter.contact.phonePrimary,
        address: draftFooter.contact.address,
        youtubeUrl: draftFooter.social.youtubeUrl,
        instagramUrl: draftFooter.social.instagramUrl,
        facebookUrl: draftFooter.social.facebookUrl,
      });

      setSavedFooter(draftFooter);
      setIsFooterDrawerOpen(false);
      setToastMessage('Footer & social settings saved to database successfully.');
      setTimeout(() => setToastMessage(''), 3500);
    } catch (err: any) {
      setUploadError(err?.message || 'Failed to save settings to database.');
    }
  };

  const handleCancelFooterChanges = () => {
    setDraftFooter(savedFooter);
    setUploadError('');
    setIsFooterDrawerOpen(false);
  };

  // NOTIFICATION PREFERENCES HANDLERS
  const handleToggleActivity = (key: keyof NotificationPreferencesData['activities']) => {
    setDraftNotifications((prev) => ({
      ...prev,
      activities: {
        ...prev.activities,
        [key]: !prev.activities[key],
      },
    }));
  };

  const handleToggleDelivery = (key: keyof NotificationPreferencesData['delivery']) => {
    setDraftNotifications((prev) => ({
      ...prev,
      delivery: {
        ...prev.delivery,
        [key]: !prev.delivery[key],
      },
    }));
  };

  const handleSaveNotificationPreferences = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSavedNotifications(draftNotifications);
    setToastMessage('Notification preferences saved successfully.');
    setTimeout(() => setToastMessage(''), 3500);
  };

  // Final CTA Image File Upload Handler
  const handleFinalCtaImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError('');
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setUploadError('Invalid image file format. Please upload a JPG, JPEG, PNG, or WEBP image.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setUploadError('Image size exceeds 5MB limit. Please choose a smaller image file.');
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setDraftFinalCta((prev) => ({ ...prev, image: objectUrl }));
  };

  const handleRemoveFinalCtaImage = () => {
    setUploadError('');
    setDraftFinalCta((prev) => ({ ...prev, image: null }));
  };

  const handleSaveFinalCtaChanges = (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    if (!draftFinalCta.heading.trim()) {
      setUploadError('Main Heading is required.');
      return;
    }

    if (!draftFinalCta.cta.label.trim()) {
      setUploadError('CTA Button Label is required.');
      return;
    }

    if (!draftFinalCta.cta.href.trim()) {
      setUploadError('CTA Destination Link is required.');
      return;
    }

    setSavedFinalCta(draftFinalCta);
    setIsFinalCtaDrawerOpen(false);
    setToastMessage('Final CTA section updated successfully.');
    setTimeout(() => setToastMessage(''), 3500);
  };

  const handleCancelFinalCtaChanges = () => {
    setDraftFinalCta(savedFinalCta);
    setUploadError('');
    setIsFinalCtaDrawerOpen(false);
  };

  // Visit Kanna Image File Upload Handler
  const handleVisitImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError('');
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setUploadError('Invalid image file format. Please upload a JPG, JPEG, PNG, or WEBP image.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setUploadError('Image size exceeds 5MB limit. Please choose a smaller image file.');
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setDraftVisit((prev) => ({ ...prev, image: objectUrl }));
  };

  const handleRemoveVisitImage = () => {
    setUploadError('');
    setDraftVisit((prev) => ({ ...prev, image: null }));
  };

  const handleSaveVisitChanges = (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    if (!draftVisit.heading.trim()) {
      setUploadError('Main Heading is required.');
      return;
    }

    setSavedVisit(draftVisit);
    setIsVisitDrawerOpen(false);
    setToastMessage('Visit Kanna section updated successfully.');
    setTimeout(() => setToastMessage(''), 3500);
  };

  const handleCancelVisitChanges = () => {
    setDraftVisit(savedVisit);
    setUploadError('');
    setIsVisitDrawerOpen(false);
  };

  // Update Individual Offer Item Fields
  const handleUpdateOfferField = (id: string, field: keyof OfferItem, value: any) => {
    setDraftOffers((prev) => ({
      ...prev,
      items: prev.items.map((item) => (item.id === id ? { ...item, [field]: value } : item)),
    }));
  };

  const handleUpdateOfferCta = (id: string, ctaField: 'label' | 'href', value: string) => {
    setDraftOffers((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.id === id ? { ...item, cta: { ...item.cta, [ctaField]: value } } : item
      ),
    }));
  };

  // Offer Image Upload Handler
  const handleOfferImageFileChange = (id: string, e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError('');
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setUploadError('Invalid image file format. Please upload a JPG, JPEG, PNG, or WEBP image.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setUploadError('Image size exceeds 5MB limit. Please choose a smaller image file.');
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    handleUpdateOfferField(id, 'image', objectUrl);
  };

  // Add New Offer Item
  const handleAddOfferItem = () => {
    const newId = `off-${Date.now()}`;
    const newOrder = draftOffers.items.length + 1;
    const newOffer: OfferItem = {
      id: newId,
      badge: 'SPECIAL DEAL',
      title: 'New Festival Offer Deal',
      description: 'Get special festival discounts on selected cracker boxes.',
      cta: {
        label: 'Claim Deal',
        href: '/products',
      },
      image: '/assets/prod-sky-shot.jpg',
      active: true,
      order: newOrder,
    };

    setDraftOffers((prev) => ({
      ...prev,
      items: [...prev.items, newOffer],
    }));

    setSections((prev) =>
      prev.map((s) => (s.id === 'offers' ? { ...s, itemCountBadge: `${draftOffers.items.length + 1} Offers` } : s))
    );
  };

  // Delete Offer Confirm
  const handleDeleteOfferConfirm = (id: string) => {
    setDraftOffers((prev) => ({
      ...prev,
      items: prev.items.filter((item) => item.id !== id),
    }));
    setDeletingOfferId(null);

    setSections((prev) =>
      prev.map((s) => (s.id === 'offers' ? { ...s, itemCountBadge: `${draftOffers.items.length - 1} Offers` } : s))
    );
  };

  // Move Offer Item Up/Down
  const handleMoveOffer = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === draftOffers.items.length - 1) return;

    const newItems = [...draftOffers.items];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    const temp = newItems[index];
    newItems[index] = newItems[targetIndex];
    newItems[targetIndex] = temp;

    setDraftOffers((prev) => ({ ...prev, items: newItems }));
  };

  // Save Offers Changes
  const handleSaveOffersChanges = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSavedOffers(draftOffers);
    setIsOffersDrawerOpen(false);
    setToastMessage('Offers section updated successfully.');
    setTimeout(() => setToastMessage(''), 3500);
  };

  // Cancel Offers Changes
  const handleCancelOffersChanges = () => {
    setDraftOffers(savedOffers);
    setIsOffersDrawerOpen(false);
  };

  // Add Product from Catalog to Featured List
  const handleAddProductToFeatured = (prod: CatalogProduct) => {
    const isAlreadyFeatured = draftFeatured.items.some((item) => item.productId === prod.id);
    if (isAlreadyFeatured) return;

    const newOrder = draftFeatured.items.length + 1;
    const newFeaturedItem: FeaturedProductItem = {
      productId: prod.id,
      productName: prod.name,
      categoryName: prod.category,
      price: prod.price,
      defaultImage: prod.image,
      slug: prod.slug,
      order: newOrder,
    };

    setDraftFeatured((prev) => ({
      ...prev,
      items: [...prev.items, newFeaturedItem],
    }));

    setSections((prev) =>
      prev.map((s) => (s.id === 'featured' ? { ...s, itemCountBadge: `${draftFeatured.items.length + 1} Products` } : s))
    );
  };

  // Remove Product from Featured List
  const handleRemoveProductFromFeatured = (productId: string) => {
    setDraftFeatured((prev) => ({
      ...prev,
      items: prev.items.filter((item) => item.productId !== productId),
    }));

    setSections((prev) =>
      prev.map((s) => (s.id === 'featured' ? { ...s, itemCountBadge: `${draftFeatured.items.length - 1} Products` } : s))
    );
  };

  // Move Featured Product Up/Down
  const handleMoveFeaturedProduct = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === draftFeatured.items.length - 1) return;

    const newItems = [...draftFeatured.items];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    const temp = newItems[index];
    newItems[index] = newItems[targetIndex];
    newItems[targetIndex] = temp;

    setDraftFeatured((prev) => ({ ...prev, items: newItems }));
  };

  // Handle Featured Product Image Override Upload
  const handleFeaturedImageFileChange = (productId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError('');
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setUploadError('Invalid image file format. Please upload a JPG, JPEG, PNG, or WEBP image.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setUploadError('Image size exceeds 5MB limit. Please choose a smaller image file.');
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setDraftFeatured((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.productId === productId ? { ...item, homepageImageOverride: objectUrl } : item
      ),
    }));
  };

  const handleRemoveFeaturedImageOverride = (productId: string) => {
    setDraftFeatured((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.productId === productId ? { ...item, homepageImageOverride: null } : item
      ),
    }));
  };

  const handleSaveFeaturedChanges = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSavedFeatured(draftFeatured);
    setIsFeaturedDrawerOpen(false);
    setToastMessage('Featured Products section updated successfully.');
    setTimeout(() => setToastMessage(''), 3500);
  };

  const handleCancelFeaturedChanges = () => {
    setDraftFeatured(savedFeatured);
    setIsFeaturedDrawerOpen(false);
  };

  // Render Highlight Icon Component dynamically
  const renderHighlightIcon = (iconName: string, className: string = 'w-5 h-5') => {
    const IconComponent = iconMap[iconName] || Sparkles;
    return <IconComponent className={className} />;
  };

  return (
    <div className="min-h-screen flex bg-[#FAF8F6] text-gray-900 font-noto select-none">
      
      {/* Shared Admin Sidebar Navigation (Settings active) */}
      <AdminSidebar activeTab="settings" />

      {/* Settings Sub-Sidebar Navigation */}
      <aside className="w-64 bg-stone-50/80 border-r border-gray-200/80 p-6 space-y-6 shrink-0 hidden md:block">
        <div className="space-y-1">
          <h2 className="font-serif font-bold text-2xl text-gray-900">
            Settings
          </h2>
          <p className="font-noto text-xs text-gray-500 leading-relaxed">
            Manage your website and business preferences.
          </p>
        </div>

        <nav className="space-y-1.5 font-poppins text-xs font-semibold">
          <Link
            href="/admin/settings?tab=website"
            onClick={() => setActiveSettingsTab('website')}
            className={`w-full text-left px-4 py-3 rounded-xl flex items-center gap-3 transition-all ${
              activeSettingsTab === 'website'
                ? 'bg-amber-100/60 text-gray-900 border-r-4 border-r-[#8C7318] shadow-2xs font-bold'
                : 'text-gray-600 hover:bg-stone-100 hover:text-black'
            }`}
          >
            <Globe className="w-4 h-4 text-[#8C7318]" />
            <span>Website</span>
          </Link>

          <Link
            href="/admin/settings?tab=notifications"
            onClick={() => setActiveSettingsTab('notifications')}
            className={`w-full text-left px-4 py-3 rounded-xl flex items-center gap-3 transition-all ${
              activeSettingsTab === 'notifications'
                ? 'bg-amber-100/60 text-gray-900 border-r-4 border-r-[#8C7318] shadow-2xs font-bold'
                : 'text-gray-600 hover:bg-stone-100 hover:text-black'
            }`}
          >
            <BellRing className="w-4 h-4 text-[#8C7318]" />
            <span>Notifications</span>
          </Link>

          <Link
            href="/admin/settings?tab=account"
            onClick={() => setActiveSettingsTab('account')}
            className={`w-full text-left px-4 py-3 rounded-xl flex items-center gap-3 transition-all ${
              activeSettingsTab === 'account'
                ? 'bg-amber-100/60 text-gray-900 border-r-4 border-r-[#8C7318] shadow-2xs font-bold'
                : 'text-gray-600 hover:bg-stone-100 hover:text-black'
            }`}
          >
            <Lock className="w-4 h-4 text-gray-500" />
            <span>Account</span>
          </Link>
        </nav>

        {/* Need Help Card */}
        <div className="bg-white border border-gray-200/90 rounded-2xl p-4 space-y-2 shadow-2xs">
          <div className="flex items-center gap-2 text-amber-600 font-poppins text-xs font-bold">
            <HelpCircle className="w-4 h-4" />
            <span>Need Help?</span>
          </div>
          <p className="font-noto text-[11px] text-gray-500 leading-relaxed">
            Learn how to manage your website.
          </p>
          <a href="#" className="inline-flex items-center gap-1 font-poppins text-xs font-bold text-[#8C7318] hover:underline pt-1">
            <span>View Guide</span>
            <ArrowRight className="w-3 h-3" />
          </a>
        </div>
      </aside>

      {/* Main Settings Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Top Header Bar */}
        <header className="bg-white border-b border-gray-200/80 h-20 px-8 flex items-center justify-between sticky top-0 z-30">
          <div className="flex-1 max-w-md">
            <div className="relative">
              <input
                type="text"
                placeholder="Search anything..."
                className="w-full bg-stone-100 border border-stone-200/60 rounded-full pl-10 pr-4 py-2 text-xs font-noto text-gray-800 placeholder:text-gray-400 focus:outline-none focus:border-[#8C7318]"
              />
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3.5 top-2.5" />
            </div>
          </div>

          <div className="flex items-center gap-4 text-gray-700">
            <Link
              href="/admin/settings?tab=notifications"
              onClick={() => setActiveSettingsTab('notifications')}
              className="relative p-2 hover:bg-stone-100 rounded-full transition-colors"
              title="Notifications"
            >
              <Bell className="w-4 h-4 stroke-[1.75]" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-amber-500" />
            </Link>

            <Link
              href="/admin/settings?tab=account"
              onClick={() => setActiveSettingsTab('account')}
              className="flex items-center gap-2 font-poppins text-xs font-semibold text-gray-800 pl-2 hover:opacity-80 transition-opacity"
              title="Account"
            >
              <User className="w-4 h-4 text-gray-500" />
              <span>Admin</span>
            </Link>
          </div>
        </header>

        {/* Main Content Body */}
        <main className="p-8 space-y-6 flex-1 max-w-7xl w-full mx-auto pb-24">
          
          {activeSettingsTab === 'notifications' ? (
            /* NOTIFICATIONS SETTINGS VIEW (EXACT MATCH FOR APPROVED REFERENCE UI) */
            <div className="space-y-6 animate-fadeIn">
              {/* Header Title */}
              <div className="space-y-1">
                <div className="flex items-center gap-3">
                  <h1 className="font-serif text-3xl font-bold text-gray-900 tracking-tight">
                    Notifications
                  </h1>
                  {hasUnsavedNotificationChanges && (
                    <span className="bg-amber-100 text-amber-900 font-poppins text-[10px] font-bold px-2.5 py-0.5 rounded-full animate-pulse">
                      Unsaved changes
                    </span>
                  )}
                </div>
                <p className="font-noto text-xs text-gray-500 font-light">
                  Choose which business activities should notify the admin.
                </p>
              </div>

              {/* Toast Message */}
              {toastMessage && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl text-xs font-poppins font-semibold flex items-center gap-2 animate-fadeIn">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{toastMessage}</span>
                </div>
              )}

              {/* Grid: Left Cards (8 Cols) & Right Preview (4 Cols) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                
                {/* Left Column (8 Columns) */}
                <div className="lg:col-span-8 space-y-6">
                  
                  {/* ADMIN ACTIVITIES CARD */}
                  <div className="bg-white border border-gray-200/90 rounded-2xl p-6 shadow-2xs space-y-6">
                    <h3 className="font-poppins text-xs font-bold text-gray-400 uppercase tracking-wider">
                      ADMIN ACTIVITIES
                    </h3>

                    <div className="space-y-6 font-noto">
                      
                      {/* New Customer Request */}
                      <div className="flex items-center justify-between gap-4">
                        <div className="space-y-0.5">
                          <h4 className="font-poppins font-bold text-sm text-gray-900">
                            New Customer Request
                          </h4>
                          <p className="text-xs text-gray-500 font-light">
                            Get notified when a customer submits a new request.
                          </p>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={draftNotifications.activities.newCustomerRequest}
                          onClick={() => handleToggleActivity('newCustomerRequest')}
                          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#8C7318] ${
                            draftNotifications.activities.newCustomerRequest ? 'bg-[#8C7318]' : 'bg-gray-200'
                          }`}
                        >
                          <span
                            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                              draftNotifications.activities.newCustomerRequest ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>

                      <div className="border-b border-gray-100" />

                      {/* Low Stock Alert */}
                      <div className="flex items-center justify-between gap-4">
                        <div className="space-y-0.5">
                          <h4 className="font-poppins font-bold text-sm text-gray-900">
                            Low Stock Alert
                          </h4>
                          <p className="text-xs text-gray-500 font-light">
                            Get notified when a product reaches the low-stock threshold.
                          </p>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={draftNotifications.activities.lowStockAlert}
                          onClick={() => handleToggleActivity('lowStockAlert')}
                          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#8C7318] ${
                            draftNotifications.activities.lowStockAlert ? 'bg-[#8C7318]' : 'bg-gray-200'
                          }`}
                        >
                          <span
                            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                              draftNotifications.activities.lowStockAlert ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>

                      <div className="border-b border-gray-100" />

                      {/* Out of Stock Alert */}
                      <div className="flex items-center justify-between gap-4">
                        <div className="space-y-0.5">
                          <h4 className="font-poppins font-bold text-sm text-gray-900">
                            Out of Stock Alert
                          </h4>
                          <p className="text-xs text-gray-500 font-light">
                            Get notified when a product becomes unavailable.
                          </p>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={draftNotifications.activities.outOfStockAlert}
                          onClick={() => handleToggleActivity('outOfStockAlert')}
                          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#8C7318] ${
                            draftNotifications.activities.outOfStockAlert ? 'bg-[#8C7318]' : 'bg-gray-200'
                          }`}
                        >
                          <span
                            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                              draftNotifications.activities.outOfStockAlert ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>

                      <div className="border-b border-gray-100" />

                      {/* Product Update */}
                      <div className="flex items-center justify-between gap-4">
                        <div className="space-y-0.5">
                          <h4 className="font-poppins font-bold text-sm text-gray-900">
                            Product Update
                          </h4>
                          <p className="text-xs text-gray-500 font-light">
                            Get notified when product information is changed.
                          </p>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={draftNotifications.activities.productUpdate}
                          onClick={() => handleToggleActivity('productUpdate')}
                          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#8C7318] ${
                            draftNotifications.activities.productUpdate ? 'bg-[#8C7318]' : 'bg-gray-200'
                          }`}
                        >
                          <span
                            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                              draftNotifications.activities.productUpdate ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>

                    </div>
                  </div>

                  {/* DELIVERY METHODS CARD */}
                  <div className="bg-white border border-gray-200/90 rounded-2xl p-6 shadow-2xs space-y-6">
                    <h3 className="font-poppins text-xs font-bold text-gray-400 uppercase tracking-wider">
                      DELIVERY METHODS
                    </h3>

                    <div className="space-y-6 font-noto">
                      
                      {/* In-App Notifications */}
                      <div className="flex items-center justify-between gap-4">
                        <h4 className="font-poppins font-bold text-sm text-gray-900">
                          In-App Notifications
                        </h4>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={draftNotifications.delivery.inApp}
                          onClick={() => handleToggleDelivery('inApp')}
                          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#8C7318] ${
                            draftNotifications.delivery.inApp ? 'bg-[#8C7318]' : 'bg-gray-200'
                          }`}
                        >
                          <span
                            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                              draftNotifications.delivery.inApp ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>

                      <div className="border-b border-gray-100" />

                      {/* Email Notifications */}
                      <div className="flex items-center justify-between gap-4">
                        <h4 className="font-poppins font-bold text-sm text-gray-900">
                          Email Notifications
                        </h4>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={draftNotifications.delivery.email}
                          onClick={() => handleToggleDelivery('email')}
                          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#8C7318] ${
                            draftNotifications.delivery.email ? 'bg-[#8C7318]' : 'bg-gray-200'
                          }`}
                        >
                          <span
                            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                              draftNotifications.delivery.email ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>

                    </div>
                  </div>

                  {/* Save Preferences Button */}
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={handleSaveNotificationPreferences}
                      className="bg-[#0B132B] hover:bg-[#060B18] text-white font-poppins font-bold text-xs py-3.5 px-7 rounded-xl shadow-md transition-colors flex items-center gap-2"
                    >
                      <Save className="w-4 h-4" />
                      <span>Save Preferences</span>
                    </button>
                  </div>

                </div>

                {/* Right Column (4 Columns): IN-APP PREVIEW CARD */}
                <div className="lg:col-span-4">
                  <div className="bg-white border border-gray-200/90 rounded-2xl p-6 shadow-2xs space-y-4 sticky top-24">
                    <h3 className="font-poppins text-xs font-bold text-gray-400 uppercase tracking-wider">
                      IN-APP PREVIEW
                    </h3>

                    {draftNotifications.delivery.inApp && draftNotifications.activities.newCustomerRequest ? (
                      <div className="bg-stone-50/90 border border-stone-200/80 rounded-2xl p-5 space-y-3 font-noto">
                        <div className="w-8 h-8 rounded-lg bg-amber-100 text-[#8C7318] flex items-center justify-center">
                          <Mail className="w-4 h-4" />
                        </div>
                        <div className="space-y-1">
                          <h4 className="font-serif font-bold text-sm text-gray-900">
                            New Request
                          </h4>
                          <p className="text-xs text-gray-600 leading-relaxed">
                            <strong className="font-semibold text-gray-900">KANNA-001 | Hari Haran</strong> submitted a new product request.
                          </p>
                        </div>
                        <Link
                          href="/admin/requests"
                          className="font-poppins text-xs font-bold text-[#8C7318] hover:underline inline-flex items-center gap-1 pt-1"
                        >
                          <span>View Request</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    ) : draftNotifications.delivery.inApp && draftNotifications.activities.lowStockAlert ? (
                      <div className="bg-stone-50/90 border border-stone-200/80 rounded-2xl p-5 space-y-3 font-noto">
                        <div className="w-8 h-8 rounded-lg bg-amber-100 text-[#8C7318] flex items-center justify-center">
                          <AlertCircle className="w-4 h-4" />
                        </div>
                        <div className="space-y-1">
                          <h4 className="font-serif font-bold text-sm text-gray-900">
                            Low Stock Alert
                          </h4>
                          <p className="text-xs text-gray-600 leading-relaxed">
                            <strong className="font-semibold text-gray-900">Flower Pots Big</strong> reached low-stock threshold (5 boxes left).
                          </p>
                        </div>
                        <Link
                          href="/admin/inventory"
                          className="font-poppins text-xs font-bold text-[#8C7318] hover:underline inline-flex items-center gap-1 pt-1"
                        >
                          <span>View Inventory</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    ) : !draftNotifications.delivery.inApp ? (
                      <div className="bg-stone-100 border border-dashed border-stone-300 rounded-2xl p-6 text-center space-y-2 font-poppins text-xs text-gray-400">
                        <Bell className="w-6 h-6 text-gray-400 mx-auto" />
                        <p className="font-semibold text-gray-600">In-App Notifications OFF</p>
                        <p className="font-noto text-[11px] text-gray-400">New alerts will not be delivered to the in-app notification center.</p>
                      </div>
                    ) : (
                      <div className="bg-stone-100 border border-dashed border-stone-300 rounded-2xl p-6 text-center space-y-2 font-poppins text-xs text-gray-400">
                        <Bell className="w-6 h-6 text-gray-400 mx-auto" />
                        <p className="font-semibold text-gray-600">No Activity Alerts Selected</p>
                        <p className="font-noto text-[11px] text-gray-400">Turn ON an admin activity toggle above to enable notification delivery.</p>
                      </div>
                    )}

                  </div>
                </div>

              </div>
            </div>
          ) : activeSettingsTab === 'account' ? (
            /* ACCOUNT SETTINGS VIEW */
            <div className="space-y-6 animate-fadeIn">
              {/* Header Title */}
              <div className="space-y-1">
                <h1 className="font-serif text-3xl font-bold text-gray-900 tracking-tight">
                  Account Settings
                </h1>
                <p className="font-noto text-xs text-gray-500 font-light">
                  Manage your admin profile, credentials, and security preferences.
                </p>
              </div>

              {/* Toast Message */}
              {toastMessage && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl text-xs font-poppins font-semibold flex items-center gap-2 animate-fadeIn">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{toastMessage}</span>
                </div>
              )}

              <div className="max-w-3xl space-y-6">
                {/* Admin Profile Card */}
                <div className="bg-white border border-gray-200/90 rounded-2xl p-6 shadow-2xs space-y-6 font-noto">
                  <h3 className="font-poppins text-xs font-bold text-gray-400 uppercase tracking-wider">
                    ADMIN PROFILE
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div className="space-y-1">
                      <span className="text-gray-500 font-poppins text-[11px] font-semibold">NAME</span>
                      <input
                        type="text"
                        defaultValue="Hari Haran"
                        className="w-full bg-stone-50 border border-stone-200 rounded-lg px-4 py-2.5 font-semibold text-gray-900 focus:outline-none focus:border-[#8C7318]"
                      />
                    </div>

                    <div className="space-y-1">
                      <span className="text-gray-500 font-poppins text-[11px] font-semibold">EMAIL</span>
                      <input
                        type="email"
                        defaultValue="kannanpyropark@gmail.com"
                        className="w-full bg-stone-50 border border-stone-200 rounded-lg px-4 py-2.5 font-semibold text-gray-900 focus:outline-none focus:border-[#8C7318]"
                      />
                    </div>

                    <div className="space-y-1">
                      <span className="text-gray-500 font-poppins text-[11px] font-semibold">ROLE</span>
                      <input
                        type="text"
                        defaultValue="Super Admin"
                        disabled
                        className="w-full bg-stone-100 border border-stone-200 rounded-lg px-4 py-2.5 font-semibold text-gray-500 cursor-not-allowed"
                      />
                    </div>

                    <div className="space-y-1">
                      <span className="text-gray-500 font-poppins text-[11px] font-semibold">PRIMARY PHONE</span>
                      <input
                        type="text"
                        defaultValue="8190078401"
                        className="w-full bg-stone-50 border border-stone-200 rounded-lg px-4 py-2.5 font-semibold text-gray-900 focus:outline-none focus:border-[#8C7318]"
                      />
                    </div>
                  </div>
                </div>

                {/* Security Card */}
                <div className="bg-white border border-gray-200/90 rounded-2xl p-6 shadow-2xs space-y-6 font-noto">
                  <h3 className="font-poppins text-xs font-bold text-gray-400 uppercase tracking-wider">
                    SECURITY &amp; AUTHENTICATION
                  </h3>

                  <div className="space-y-4 text-xs">
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <h4 className="font-poppins font-bold text-sm text-gray-900">Password</h4>
                        <p className="text-gray-500 text-xs">Last updated 30 days ago</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setToastMessage('Password change request initiated.');
                          setTimeout(() => setToastMessage(''), 3500);
                        }}
                        className="bg-stone-100 hover:bg-stone-200 text-gray-800 font-poppins font-semibold text-xs py-2 px-4 rounded-xl transition-colors"
                      >
                        Update Password
                      </button>
                    </div>

                    <div className="border-b border-gray-100" />

                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <h4 className="font-poppins font-bold text-sm text-gray-900">Two-Factor Authentication</h4>
                        <p className="text-gray-500 text-xs">Secure your admin account with 2FA protection</p>
                      </div>
                      <span className="bg-emerald-100 text-emerald-800 font-poppins text-[10px] font-bold px-2.5 py-1 rounded-full">
                        ENABLED
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setToastMessage('Account settings updated successfully.');
                    setTimeout(() => setToastMessage(''), 3500);
                  }}
                  className="bg-[#0B132B] hover:bg-[#060B18] text-white font-poppins font-bold text-xs py-3.5 px-7 rounded-xl shadow-md transition-colors flex items-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Account Preferences</span>
                </button>
              </div>
            </div>
          ) : (
            /* WEBSITE EDITOR VIEW */
            <div className="space-y-6 animate-fadeIn">
              {/* Header Action Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <h1 className="font-serif text-3xl font-bold text-gray-900 tracking-tight">
                      Website Editor
                    </h1>
                    {hasAnyUnsavedChanges && (
                      <span className="bg-amber-100 text-amber-900 font-poppins text-[10px] font-bold px-2.5 py-0.5 rounded-full animate-pulse">
                        Unsaved changes
                      </span>
                    )}
                  </div>
                  <p className="font-noto text-xs text-gray-500 font-light">
                    Edit and manage your live website content.
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <Link
                    href="/"
                    target="_blank"
                    className="bg-white border border-gray-300 hover:bg-stone-50 text-gray-700 font-poppins text-xs font-semibold py-2.5 px-4 rounded-xl flex items-center gap-2 shadow-2xs transition-colors"
                  >
                    <span>Preview Website</span>
                    <ExternalLink className="w-3.5 h-3.5 text-gray-500" />
                  </Link>

                  <button
                    type="button"
                    onClick={() => {
                      if (hasUnsavedHeroChanges) handleSaveHeroChanges();
                      if (hasUnsavedTrustChanges) handleSaveTrustChanges();
                      if (hasUnsavedAboutChanges) handleSaveAboutChanges();
                      if (hasUnsavedBannersChanges) handleSaveBannersChanges();
                      if (hasUnsavedCategoriesChanges) handleSaveCategoriesChanges();
                      if (hasUnsavedFeaturedChanges) handleSaveFeaturedChanges();
                      if (hasUnsavedOffersChanges) handleSaveOffersChanges();
                      if (hasUnsavedVisitChanges) handleSaveVisitChanges();
                      if (hasUnsavedFinalCtaChanges) handleSaveFinalCtaChanges();
                      if (hasUnsavedFooterChanges) handleSaveFooterChanges();
                      setToastMessage('All website section changes saved successfully.');
                      setTimeout(() => setToastMessage(''), 3500);
                    }}
                    className="bg-[#8C7318] hover:bg-[#735E13] text-white font-poppins font-bold text-xs py-2.5 px-5 rounded-xl shadow-xs transition-colors flex items-center gap-2"
                  >
                    <Save className="w-4 h-4" />
                    <span>Save All Changes</span>
                  </button>
                </div>
              </div>

              {/* Success Toast */}
              {toastMessage && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl text-xs font-poppins font-semibold flex items-center gap-2 animate-fadeIn">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{toastMessage}</span>
                </div>
              )}

              {/* WEBSITE EDITOR 3-PANEL WORKSPACE */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* CENTER PANEL: Website Section Manager (4 Columns) */}
            <div className="lg:col-span-4 space-y-4">
              <div className="bg-white border border-gray-200/90 rounded-2xl p-5 space-y-4 shadow-2xs max-h-[calc(100vh-220px)] overflow-y-auto">
                <div className="space-y-0.5 border-b border-gray-100 pb-3">
                  <h3 className="font-poppins text-xs font-bold text-gray-900">
                    Website Sections
                  </h3>
                  <p className="font-noto text-[11px] text-gray-400">
                    Manage and customize each section of your website.
                  </p>
                </div>

                {/* Section Manager Cards List (All 10 Sections) */}
                <div className="space-y-2.5">
                  {sections.map((section) => {
                    const isHero = section.id === 'hero';
                    const isTrust = section.id === 'trust';
                    const isAbout = section.id === 'about';
                    const isBanners = section.id === 'banners';
                    const isCategories = section.id === 'categories';
                    const isFeatured = section.id === 'featured';
                    const isOffers = section.id === 'offers';
                    const isVisit = section.id === 'visit';
                    const isFinalCta = section.id === 'final_cta';
                    const isFooter = section.id === 'footer';
                    
                    const isSectionEnabled = isHero 
                      ? draftHero.visible 
                      : isTrust 
                      ? draftTrust.visible 
                      : isAbout
                      ? draftAbout.visible
                      : isBanners
                      ? draftBanners.visible
                      : isCategories
                      ? draftCategories.visible
                      : isFeatured
                      ? draftFeatured.visible
                      : isOffers
                      ? draftOffers.visible
                      : isVisit
                      ? draftVisit.visible
                      : isFinalCta
                      ? draftFinalCta.visible
                      : isFooter
                      ? draftFooter.visible
                      : section.enabled;

                    const currentBadge = isTrust
                      ? `${draftTrust.items.length} Items`
                      : isBanners
                      ? `${draftBanners.items.length} Banners`
                      : isCategories
                      ? `${activeVisibleCategories.length}/${draftCategories.items.length} Shown`
                      : isFeatured
                      ? `${draftFeatured.items.length} Products`
                      : isOffers
                      ? `${activeVisibleOffers.length}/${draftOffers.items.length} Active`
                      : section.itemCountBadge;

                    return (
                      <div
                        key={section.id}
                        onClick={() => {
                          setSelectedSectionId(section.id);
                          if (isHero) handleOpenHeroEditor();
                          if (isTrust) handleOpenTrustEditor();
                          if (isAbout) handleOpenAboutEditor();
                          if (isBanners) handleOpenBannersEditor();
                          if (isCategories) handleOpenCategoriesEditor();
                          if (isFeatured) handleOpenFeaturedEditor();
                          if (isOffers) handleOpenOffersEditor();
                          if (isVisit) handleOpenVisitEditor();
                          if (isFinalCta) handleOpenFinalCtaEditor();
                          if (isFooter) handleOpenFooterEditor();
                        }}
                        className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 group ${
                          selectedSectionId === section.id
                            ? 'bg-amber-50/80 border-[#8C7318] shadow-2xs'
                            : 'bg-white border-gray-200/80 hover:bg-stone-50'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-lg overflow-hidden bg-stone-100 relative shrink-0 border border-stone-200">
                            <Image
                              src={
                                isHero && draftHero.image 
                                  ? draftHero.image 
                                  : isAbout && draftAbout.image 
                                  ? draftAbout.image 
                                  : isBanners && draftBanners.items[0]?.image
                                  ? draftBanners.items[0].image
                                  : isCategories && draftCategories.items[0]?.homepageImageOverride
                                  ? draftCategories.items[0].homepageImageOverride!
                                  : isFeatured && draftFeatured.items[0]?.defaultImage
                                  ? draftFeatured.items[0].defaultImage
                                  : isOffers && draftOffers.items[0]?.image
                                  ? draftOffers.items[0].image!
                                  : isVisit && draftVisit.image
                                  ? draftVisit.image
                                  : isFinalCta && draftFinalCta.image
                                  ? draftFinalCta.image
                                  : section.thumbnail
                              } 
                              alt={section.name} 
                              fill 
                              className="object-cover" 
                            />
                          </div>

                          <div className="min-w-0 space-y-0.5">
                            <div className="flex items-center gap-2">
                              <h4 className="font-serif font-bold text-sm text-gray-900 truncate">
                                {section.sectionNumber}. {section.name.replace(/^\d+\.\s*/, '')}
                              </h4>
                              {currentBadge && (
                                <span className="bg-stone-100 text-gray-500 font-poppins text-[9px] px-1.5 py-0.2 rounded-md">
                                  {currentBadge}
                                </span>
                              )}
                            </div>
                            <p className="font-noto text-[11px] text-gray-400 truncate">
                              {section.description}
                            </p>
                          </div>
                        </div>

                        {/* ON/OFF Visibility Toggle Switch */}
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => toggleSectionEnabled(section.id, e)}
                            className={`px-2 py-0.5 rounded-full text-[10px] font-poppins font-bold transition-colors ${
                              isSectionEnabled ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-500'
                            }`}
                          >
                            {isSectionEnabled ? 'ON' : 'OFF'}
                          </button>
                          <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-black transition-colors" />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Section Action Controls */}
                <div className="space-y-2 pt-2 border-t border-gray-100">
                  <button
                    type="button"
                    className="w-full bg-stone-50 border border-stone-200 hover:bg-amber-50 hover:border-[#8C7318] text-gray-800 font-poppins text-xs font-bold py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-2xs"
                  >
                    <Plus className="w-4 h-4 text-[#8C7318]" />
                    <span>Add New Section</span>
                  </button>

                  <button
                    type="button"
                    className="w-full bg-stone-50 border border-stone-200 hover:bg-stone-100 text-gray-700 font-poppins text-xs font-semibold py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 transition-all"
                  >
                    <Layers className="w-4 h-4 text-gray-500" />
                    <span>Reorder Sections</span>
                  </button>
                </div>

              </div>
            </div>

            {/* RIGHT PANEL: Complete Live Website Preview Frame (8 Columns, Vertically Scrollable) */}
            <div className="lg:col-span-8 bg-white border border-gray-200/90 rounded-2xl p-6 shadow-2xs space-y-4 max-h-[calc(100vh-220px)] overflow-y-auto">
              
              {/* Preview Toolbar */}
              <div className="flex items-center justify-between border-b border-gray-100 pb-3 sticky top-0 bg-white z-20">
                <div className="flex items-center gap-3">
                  <span className="font-poppins text-xs font-bold text-gray-900">
                    Live Website Preview
                  </span>
                  <span className="bg-emerald-50 text-emerald-700 font-poppins text-[10px] font-bold px-2.5 py-0.5 rounded-full inline-flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
                    Your website is live
                  </span>
                </div>

                {/* Device Switcher Controls */}
                <div className="flex items-center gap-1 bg-stone-100 p-1 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setActiveDeviceView('desktop')}
                    className={`p-1.5 rounded-md transition-all ${
                      activeDeviceView === 'desktop' ? 'bg-white shadow-2xs text-[#8C7318]' : 'text-gray-400'
                    }`}
                    title="Desktop View"
                  >
                    <Monitor className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveDeviceView('tablet')}
                    className={`p-1.5 rounded-md transition-all ${
                      activeDeviceView === 'tablet' ? 'bg-white shadow-2xs text-[#8C7318]' : 'text-gray-400'
                    }`}
                    title="Tablet View"
                  >
                    <Tablet className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveDeviceView('mobile')}
                    className={`p-1.5 rounded-md transition-all ${
                      activeDeviceView === 'mobile' ? 'bg-white shadow-2xs text-[#8C7318]' : 'text-gray-400'
                    }`}
                    title="Mobile View"
                  >
                    <Smartphone className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* COMPLETE LANDING PAGE PREVIEW (HERO TO FOOTER) */}
              <div className={`mx-auto transition-all space-y-8 ${
                activeDeviceView === 'tablet' ? 'max-w-xl' : activeDeviceView === 'mobile' ? 'max-w-xs' : 'w-full'
              }`}>
                
                {/* SECTION 01 — HERO PREVIEW */}
                {draftHero.visible ? (
                  <div
                    onClick={handleOpenHeroEditor}
                    className={`relative group rounded-2xl overflow-hidden transition-all cursor-pointer border ${
                      selectedSectionId === 'hero' ? 'border-2 border-[#8C7318] ring-2 ring-[#8C7318]/20' : 'border-transparent hover:border-gray-300'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={handleOpenHeroEditor}
                      className="absolute top-3 right-3 z-20 bg-white/90 backdrop-blur-xs hover:bg-white text-gray-900 font-poppins text-xs font-semibold px-3 py-1.5 rounded-lg shadow-sm border border-gray-200 transition-all flex items-center gap-1.5"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-[#8C7318]" />
                      <span>Edit Hero</span>
                    </button>

                    <div className="relative h-96 w-full rounded-2xl overflow-hidden bg-black flex items-center justify-center text-white text-center p-6">
                      {draftHero.image ? (
                        <Image
                          src={draftHero.image}
                          alt="Hero Banner"
                          fill
                          className="object-cover opacity-60"
                        />
                      ) : (
                        <div className="absolute inset-0 bg-stone-900 flex items-center justify-center text-gray-400 font-noto text-xs">
                          <span>Hero Image Removed (Empty Placeholder State)</span>
                        </div>
                      )}

                      <div className="relative z-10 max-w-lg space-y-4">
                        <span className="font-poppins text-[10px] font-bold uppercase tracking-widest text-amber-400">
                          {draftHero.eyebrow}
                        </span>
                        <h2 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight">
                          {draftHero.heading}
                        </h2>
                        <p className="font-noto text-xs font-light text-gray-200 leading-relaxed">
                          {draftHero.description}
                        </p>
                        <div className="flex items-center justify-center gap-3 pt-2">
                          <span className="bg-[#8C7318] text-white font-poppins font-semibold text-xs px-4 py-2 rounded-lg">
                            {draftHero.primaryCta.label}
                          </span>
                          <span className="border border-white/60 text-white font-poppins font-semibold text-xs px-4 py-2 rounded-lg">
                            {draftHero.secondaryCta.label}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 bg-stone-100 border border-dashed border-stone-300 rounded-2xl text-center font-poppins text-xs text-gray-400">
                    <span>Hero Section is currently OFF (Hidden from Live Customer Website)</span>
                  </div>
                )}

                {/* SECTION 02 — TRUST / HIGHLIGHTS PREVIEW */}
                {draftTrust.visible ? (
                  <div
                    onClick={handleOpenTrustEditor}
                    className={`relative group rounded-2xl overflow-hidden transition-all cursor-pointer border ${
                      selectedSectionId === 'trust' ? 'border-2 border-[#8C7318] ring-2 ring-[#8C7318]/20' : 'border-transparent hover:border-gray-300'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={handleOpenTrustEditor}
                      className="absolute top-3 right-3 z-20 bg-white/90 backdrop-blur-xs hover:bg-white text-gray-900 font-poppins text-xs font-semibold px-3 py-1.5 rounded-lg shadow-sm border border-gray-200 transition-all flex items-center gap-1.5"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-[#8C7318]" />
                      <span>Edit Highlights</span>
                    </button>

                    <div className="bg-[#0B132B] text-white p-6 rounded-2xl">
                      <div className={`grid gap-4 text-center ${
                        draftTrust.items.length <= 4 ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4'
                      }`}>
                        {draftTrust.items.map((item) => (
                          <div key={item.id} className="space-y-1.5 p-3 rounded-xl bg-white/5 border border-white/10 hover:border-amber-400/40 transition-colors">
                            <div className="text-amber-400 mx-auto w-fit">
                              {renderHighlightIcon(item.iconName, 'w-6 h-6')}
                            </div>
                            <p className="font-poppins font-bold text-xs text-amber-400">{item.title}</p>
                            <p className="font-noto text-[10px] text-gray-300 leading-tight">{item.description}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 bg-stone-100 border border-dashed border-stone-300 rounded-2xl text-center font-poppins text-xs text-gray-400">
                    <span>Trust / Highlights Section is currently OFF (Hidden from Live Customer Website)</span>
                  </div>
                )}

                {/* SECTION 03 — ABOUT PREVIEW */}
                {draftAbout.visible ? (
                  <div
                    onClick={handleOpenAboutEditor}
                    className={`relative group rounded-2xl overflow-hidden transition-all cursor-pointer p-6 bg-stone-50/70 border ${
                      selectedSectionId === 'about' ? 'border-2 border-[#8C7318] ring-2 ring-[#8C7318]/20' : 'border-stone-200 hover:border-gray-300'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={handleOpenAboutEditor}
                      className="absolute top-3 right-3 z-20 bg-white/90 backdrop-blur-xs hover:bg-white text-gray-900 font-poppins text-xs font-semibold px-3 py-1.5 rounded-lg shadow-sm border border-gray-200 transition-all flex items-center gap-1.5"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-[#8C7318]" />
                      <span>Edit About</span>
                    </button>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
                      <div className="sm:col-span-8 space-y-3">
                        <span className="font-poppins text-[10px] font-bold text-[#8C7318] uppercase tracking-wider block">
                          {draftAbout.eyebrow}
                        </span>
                        <h3 className="font-serif font-bold text-2xl text-gray-900">
                          {draftAbout.heading}
                        </h3>
                        <p className="font-noto text-xs text-gray-600 leading-relaxed">
                          {draftAbout.description}
                        </p>
                        {draftAbout.supportingText && (
                          <p className="font-noto text-xs text-gray-500 italic pt-1 border-t border-stone-200">
                            {draftAbout.supportingText}
                          </p>
                        )}
                        <span className="font-poppins text-xs font-bold text-[#8C7318] inline-flex items-center gap-1 pt-1">
                          <span>{draftAbout.cta.label}</span>
                          <ArrowRight className="w-3 h-3" />
                        </span>
                      </div>

                      <div className="sm:col-span-4 text-center">
                        {draftAbout.image ? (
                          <div className="w-28 h-28 rounded-full bg-white border border-gray-200 overflow-hidden relative mx-auto p-2 shadow-2xs">
                            <Image src={draftAbout.image} alt="Logo Emblem" fill className="object-contain p-2" />
                          </div>
                        ) : (
                          <div className="w-28 h-28 rounded-full bg-stone-200 border border-stone-300 flex items-center justify-center text-[10px] text-gray-400 font-poppins text-center p-2 mx-auto">
                            <span>Image Removed</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 bg-stone-100 border border-dashed border-stone-300 rounded-2xl text-center font-poppins text-xs text-gray-400">
                    <span>About Section is currently OFF (Hidden from Live Customer Website)</span>
                  </div>
                )}

                {/* SECTION 04 — BANNERS PREVIEW */}
                {draftBanners.visible ? (
                  activeVisibleBanners.length > 0 ? (
                    <div
                      onClick={handleOpenBannersEditor}
                      className={`relative group rounded-2xl overflow-hidden transition-all cursor-pointer border ${
                        selectedSectionId === 'banners' ? 'border-2 border-[#8C7318] ring-2 ring-[#8C7318]/20' : 'border-stone-200 hover:border-gray-300'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={handleOpenBannersEditor}
                        className="absolute top-3 right-3 z-20 bg-white/90 backdrop-blur-xs hover:bg-white text-gray-900 font-poppins text-xs font-semibold px-3 py-1.5 rounded-lg shadow-sm border border-gray-200 transition-all flex items-center gap-1.5"
                      >
                        <Edit3 className="w-3.5 h-3.5 text-[#8C7318]" />
                        <span>Edit Banners</span>
                      </button>

                      {(() => {
                        const activeIndex = previewBannerIndex % activeVisibleBanners.length;
                        const activeBanner = activeVisibleBanners[activeIndex] || activeVisibleBanners[0];

                        return (
                          <div className="relative h-48 w-full bg-[#0B132B] text-white p-6 rounded-2xl flex items-center justify-between overflow-hidden">
                            {activeBanner.image && (
                              <Image
                                src={activeBanner.image}
                                alt={activeBanner.heading}
                                fill
                                className="object-cover opacity-30"
                              />
                            )}

                            <div className="relative z-10 space-y-2 max-w-md">
                              <span className="bg-amber-400 text-gray-900 font-poppins text-[9px] font-extrabold px-2.5 py-0.5 rounded-md uppercase">
                                {activeBanner.eyebrow}
                              </span>
                              <h4 className="font-serif text-xl font-bold">{activeBanner.heading}</h4>
                              <p className="font-noto text-xs text-gray-200 leading-relaxed">{activeBanner.description}</p>
                            </div>

                            <div className="relative z-10 flex flex-col items-end gap-3 shrink-0">
                              <span className="bg-[#8C7318] text-white font-poppins text-xs font-bold px-4 py-2 rounded-lg shadow-sm">
                                {activeBanner.cta.label}
                              </span>

                              {activeVisibleBanners.length > 1 && (
                                <div className="flex items-center gap-1 bg-black/40 backdrop-blur-xs p-1 rounded-lg">
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setPreviewBannerIndex((prev) => (prev > 0 ? prev - 1 : activeVisibleBanners.length - 1));
                                    }}
                                    className="p-1 text-white hover:text-amber-400"
                                  >
                                    <ChevronLeft className="w-3.5 h-3.5" />
                                  </button>
                                  <span className="font-poppins text-[10px] px-1 text-amber-400 font-bold">
                                    {activeIndex + 1}/{activeVisibleBanners.length}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setPreviewBannerIndex((prev) => (prev + 1) % activeVisibleBanners.length);
                                    }}
                                    className="p-1 text-white hover:text-amber-400"
                                  >
                                    <ChevronRight className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  ) : (
                    <div className="p-4 bg-stone-100 border border-dashed border-stone-300 rounded-2xl text-center font-poppins text-xs text-gray-400">
                      <span>No active banners configured to display.</span>
                    </div>
                  )
                ) : (
                  <div className="p-4 bg-stone-100 border border-dashed border-stone-300 rounded-2xl text-center font-poppins text-xs text-gray-400">
                    <span>Banners Section is currently OFF (Hidden from Live Customer Website)</span>
                  </div>
                )}

                {/* SECTION 05 — CATEGORIES PREVIEW */}
                {draftCategories.visible ? (
                  <div
                    onClick={handleOpenCategoriesEditor}
                    className={`relative group rounded-2xl overflow-hidden transition-all cursor-pointer p-6 bg-white border ${
                      selectedSectionId === 'categories' ? 'border-2 border-[#8C7318] ring-2 ring-[#8C7318]/20' : 'border-stone-200 hover:border-gray-300'
                    } space-y-4`}
                  >
                    <button
                      type="button"
                      onClick={handleOpenCategoriesEditor}
                      className="absolute top-3 right-3 z-20 bg-white/90 backdrop-blur-xs hover:bg-white text-gray-900 font-poppins text-xs font-semibold px-3 py-1.5 rounded-lg shadow-sm border border-gray-200 transition-all flex items-center gap-1.5"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-[#8C7318]" />
                      <span>Edit Categories</span>
                    </button>

                    <div className="text-center space-y-1">
                      <span className="font-poppins text-[10px] font-bold text-[#8C7318] uppercase tracking-wider">
                        CATEGORIES
                      </span>
                      <h3 className="font-serif font-bold text-2xl text-gray-900">
                        {draftCategories.heading}
                      </h3>
                      <p className="font-noto text-xs text-gray-400 max-w-lg mx-auto">
                        {draftCategories.description}
                      </p>
                    </div>

                    {activeVisibleCategories.length > 0 ? (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center text-xs">
                        {activeVisibleCategories.map((cat) => {
                          const displayImg = cat.homepageImageOverride || cat.defaultImage;
                          const displayName = cat.homepageLabelOverride || cat.categoryName;
                          const displayDesc = cat.homepageDescOverride || 'Premium Sivakasi Fireworks';

                          return (
                            <Link
                              key={cat.categoryId}
                              href="/products"
                              onClick={(e) => e.stopPropagation()}
                              className="bg-stone-50 p-3 rounded-xl border border-stone-200 hover:border-[#8C7318] transition-all space-y-2 group/card flex flex-col justify-between"
                            >
                              <div className="h-20 bg-stone-200 rounded-lg relative overflow-hidden">
                                {displayImg ? (
                                  <Image src={displayImg} alt={displayName} fill className="object-cover group-hover/card:scale-105 transition-transform" />
                                ) : (
                                  <div className="absolute inset-0 flex items-center justify-center text-[10px] text-gray-400">Default Image</div>
                                )}
                              </div>
                              <div className="space-y-0.5">
                                <p className="font-serif font-bold text-gray-900 truncate">{displayName}</p>
                                <p className="font-noto text-[10px] text-gray-400 line-clamp-1">{displayDesc}</p>
                              </div>
                              <span className="font-poppins text-[10px] font-bold text-[#8C7318] inline-flex items-center justify-center gap-0.5 pt-1">
                                <span>Explore</span>
                                <ArrowRight className="w-2.5 h-2.5" />
                              </span>
                            </Link>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="p-4 bg-stone-100 border border-dashed border-stone-300 rounded-2xl text-center font-poppins text-xs text-gray-400">
                        <span>No categories are currently displayed on the homepage.</span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-4 bg-stone-100 border border-dashed border-stone-300 rounded-2xl text-center font-poppins text-xs text-gray-400">
                    <span>Categories Section is currently OFF (Hidden from Live Customer Website)</span>
                  </div>
                )}

                {/* SECTION 06 — FEATURED PRODUCTS PREVIEW */}
                {draftFeatured.visible ? (
                  <div
                    onClick={handleOpenFeaturedEditor}
                    className={`relative group rounded-2xl overflow-hidden transition-all cursor-pointer p-6 bg-stone-50/70 border ${
                      selectedSectionId === 'featured' ? 'border-2 border-[#8C7318] ring-2 ring-[#8C7318]/20' : 'border-stone-200 hover:border-gray-300'
                    } space-y-4`}
                  >
                    <button
                      type="button"
                      onClick={handleOpenFeaturedEditor}
                      className="absolute top-3 right-3 z-20 bg-white/90 backdrop-blur-xs hover:bg-white text-gray-900 font-poppins text-xs font-semibold px-3 py-1.5 rounded-lg shadow-sm border border-gray-200 transition-all flex items-center gap-1.5"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-[#8C7318]" />
                      <span>Edit Featured</span>
                    </button>

                    <div className="text-center space-y-1">
                      <span className="font-poppins text-[10px] font-bold text-[#8C7318] uppercase tracking-wider">
                        FEATURED PRODUCTS
                      </span>
                      <h3 className="font-serif font-bold text-2xl text-gray-900">
                        {draftFeatured.heading}
                      </h3>
                      <p className="font-noto text-xs text-gray-400 max-w-lg mx-auto">
                        {draftFeatured.description}
                      </p>
                    </div>

                    {draftFeatured.items.length > 0 ? (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                        {draftFeatured.items.map((prod) => {
                          const displayImg = prod.homepageImageOverride || prod.defaultImage;

                          return (
                            <Link
                              key={prod.productId}
                              href={`/products/${prod.slug}`}
                              onClick={(e) => e.stopPropagation()}
                              className="bg-white border border-stone-200 rounded-xl p-3 space-y-2 group/prod hover:border-[#8C7318] transition-all flex flex-col justify-between"
                            >
                              <div className="h-24 bg-stone-100 rounded-lg relative overflow-hidden">
                                {displayImg ? (
                                  <Image src={displayImg} alt={prod.productName} fill className="object-cover group-hover/prod:scale-105 transition-transform" />
                                ) : (
                                  <div className="absolute inset-0 flex items-center justify-center text-[10px] text-gray-400">Default Image</div>
                                )}
                                <span className="absolute top-1.5 left-1.5 bg-black/60 backdrop-blur-xs text-white font-poppins text-[8px] font-semibold px-1.5 py-0.5 rounded-md">
                                  {prod.categoryName}
                                </span>
                              </div>
                              <div className="space-y-0.5">
                                <p className="font-serif font-bold text-gray-900 truncate">{prod.productName}</p>
                                <p className="font-poppins font-bold text-xs text-gray-900">₹{prod.price}</p>
                              </div>
                              <button className="w-full bg-[#8C7318] text-white font-poppins text-[10px] font-bold py-1.5 rounded-md group-hover/prod:bg-[#735E13] transition-colors">
                                Add to List
                              </button>
                            </Link>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="p-4 bg-stone-100 border border-dashed border-stone-300 rounded-2xl text-center font-poppins text-xs text-gray-400">
                        <span>No featured products selected.</span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-4 bg-stone-100 border border-dashed border-stone-300 rounded-2xl text-center font-poppins text-xs text-gray-400">
                    <span>Featured Products Section is currently OFF (Hidden from Live Customer Website)</span>
                  </div>
                )}

                {/* SECTION 07 — OFFERS PREVIEW */}
                {draftOffers.visible ? (
                  <div
                    onClick={handleOpenOffersEditor}
                    className={`relative group rounded-2xl overflow-hidden transition-all cursor-pointer p-6 bg-white border ${
                      selectedSectionId === 'offers' ? 'border-2 border-[#8C7318] ring-2 ring-[#8C7318]/20' : 'border-stone-200 hover:border-gray-300'
                    } space-y-4`}
                  >
                    <button
                      type="button"
                      onClick={handleOpenOffersEditor}
                      className="absolute top-3 right-3 z-20 bg-white/90 backdrop-blur-xs hover:bg-white text-gray-900 font-poppins text-xs font-semibold px-3 py-1.5 rounded-lg shadow-sm border border-gray-200 transition-all flex items-center gap-1.5"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-[#8C7318]" />
                      <span>Edit Offers</span>
                    </button>

                    <div className="text-center space-y-1">
                      <span className="font-poppins text-[10px] font-bold text-[#8C7318] uppercase tracking-wider">
                        OFFERS &amp; DEALS
                      </span>
                      <h3 className="font-serif font-bold text-2xl text-gray-900">
                        {draftOffers.heading}
                      </h3>
                      <p className="font-noto text-xs text-gray-400 max-w-lg mx-auto">
                        {draftOffers.description}
                      </p>
                    </div>

                    {activeVisibleOffers.length > 0 ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                        {activeVisibleOffers.map((offer) => (
                          <div key={offer.id} className="bg-stone-50 border border-stone-200 rounded-xl p-4 flex items-center justify-between gap-3 group/offer hover:border-[#8C7318] transition-all">
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="w-16 h-16 rounded-lg bg-stone-200 relative overflow-hidden shrink-0 border border-stone-200">
                                {offer.image ? (
                                  <Image src={offer.image} alt={offer.title} fill className="object-cover group-hover/offer:scale-105 transition-transform" />
                                ) : (
                                  <div className="absolute inset-0 flex items-center justify-center text-[10px] text-gray-400">No Image</div>
                                )}
                              </div>
                              <div className="space-y-1 min-w-0">
                                <span className="bg-emerald-100 text-emerald-800 font-poppins font-bold text-[9px] px-2 py-0.5 rounded-md inline-block uppercase">
                                  {offer.badge}
                                </span>
                                <h4 className="font-serif font-bold text-gray-900 truncate">{offer.title}</h4>
                                <p className="font-noto text-[11px] text-gray-500 line-clamp-1">{offer.description}</p>
                              </div>
                            </div>

                            <Link
                              href={offer.cta.href}
                              onClick={(e) => e.stopPropagation()}
                              className="bg-[#8C7318] text-white font-poppins font-bold text-[10px] px-3 py-2 rounded-lg shrink-0 hover:bg-[#735E13] transition-colors"
                            >
                              {offer.cta.label}
                            </Link>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="p-4 bg-stone-100 border border-dashed border-stone-300 rounded-2xl text-center font-poppins text-xs text-gray-400">
                        <span>No active offers available to display.</span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-4 bg-stone-100 border border-dashed border-stone-300 rounded-2xl text-center font-poppins text-xs text-gray-400">
                    <span>Offers Section is currently OFF (Hidden from Live Customer Website)</span>
                  </div>
                )}

                {/* SECTION 08 — VISIT KANNA PREVIEW */}
                {draftVisit.visible ? (
                  <div
                    onClick={handleOpenVisitEditor}
                    className={`relative group rounded-2xl overflow-hidden transition-all cursor-pointer p-6 bg-stone-50/70 border ${
                      selectedSectionId === 'visit' ? 'border-2 border-[#8C7318] ring-2 ring-[#8C7318]/20' : 'border-stone-200 hover:border-gray-300'
                    } space-y-4`}
                  >
                    <button
                      type="button"
                      onClick={handleOpenVisitEditor}
                      className="absolute top-3 right-3 z-20 bg-white/90 backdrop-blur-xs hover:bg-white text-gray-900 font-poppins text-xs font-semibold px-3 py-1.5 rounded-lg shadow-sm border border-gray-200 transition-all flex items-center gap-1.5"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-[#8C7318]" />
                      <span>Edit Visit Kanna</span>
                    </button>

                    <div className="text-center space-y-1">
                      <span className="font-poppins text-[10px] font-bold text-[#8C7318] uppercase tracking-wider">
                        {draftVisit.eyebrow}
                      </span>
                      <h3 className="font-serif font-bold text-2xl text-gray-900">
                        {draftVisit.heading}
                      </h3>
                      <p className="font-noto text-xs text-gray-500 max-w-md mx-auto">
                        {draftVisit.description}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center pt-2">
                      <div className="sm:col-span-6 space-y-3 font-noto text-xs">
                        <div className="flex items-center gap-2.5 text-gray-800 bg-white p-2.5 rounded-lg border border-stone-200">
                          <Phone className="w-4 h-4 text-[#8C7318] shrink-0" />
                          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                            <a href={`tel:${draftVisit.phonePrimary}`} onClick={(e) => e.stopPropagation()} className="font-semibold hover:text-[#8C7318] transition-colors">
                              +91 {draftVisit.phonePrimary}
                            </a>
                            <span className="text-gray-300 hidden sm:inline">•</span>
                            <a href={`tel:${draftVisit.phoneSecondary}`} onClick={(e) => e.stopPropagation()} className="font-semibold hover:text-[#8C7318] transition-colors">
                              +91 {draftVisit.phoneSecondary}
                            </a>
                          </div>
                        </div>
                        <div className="flex items-center gap-2.5 text-gray-800 bg-white p-2.5 rounded-lg border border-stone-200">
                          <Mail className="w-4 h-4 text-[#8C7318] shrink-0" />
                          <span className="font-semibold truncate">{draftVisit.email}</span>
                        </div>
                        <div className="flex items-start gap-2.5 text-gray-800 bg-white p-2.5 rounded-lg border border-stone-200">
                          <MapPin className="w-4 h-4 text-[#8C7318] shrink-0 mt-0.5" />
                          <span className="leading-relaxed text-[11px]">{draftVisit.address}</span>
                        </div>
                        <a
                          href={draftVisit.cta.href}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-2 bg-[#8C7318] text-white font-poppins text-xs font-bold px-4 py-2.5 rounded-xl shadow-xs hover:bg-[#735E13] transition-colors"
                        >
                          <Navigation className="w-3.5 h-3.5" />
                          <span>{draftVisit.cta.label}</span>
                        </a>
                      </div>

                      <div className="sm:col-span-6">
                        {draftVisit.image ? (
                          <div className="relative h-44 rounded-xl overflow-hidden border border-stone-200 shadow-2xs group/map">
                            <Image src={draftVisit.image} alt="Sivakasi HQ Location Map" fill className="object-cover group-hover/map:scale-105 transition-transform" />
                            <div className="absolute bottom-2 left-2 bg-white/90 backdrop-blur-xs px-3 py-1 rounded-md text-[10px] font-poppins font-bold text-gray-900 flex items-center gap-1 shadow-2xs">
                              <MapPin className="w-3 h-3 text-[#8C7318]" />
                              <span>Sivakasi HQ</span>
                            </div>
                          </div>
                        ) : (
                          <div className="h-44 rounded-xl border border-dashed border-stone-300 bg-stone-100 flex items-center justify-center text-xs text-gray-400 font-poppins">
                            <span>Visit Image Removed</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 bg-stone-100 border border-dashed border-stone-300 rounded-2xl text-center font-poppins text-xs text-gray-400">
                    <span>Visit Kanna Section is currently OFF (Hidden from Live Customer Website)</span>
                  </div>
                )}

                {/* SECTION 09 — FINAL CTA PREVIEW */}
                {draftFinalCta.visible ? (
                  <div
                    onClick={handleOpenFinalCtaEditor}
                    className={`relative group rounded-2xl overflow-hidden transition-all cursor-pointer border ${
                      selectedSectionId === 'final_cta' ? 'border-2 border-[#8C7318] ring-2 ring-[#8C7318]/20' : 'border-transparent hover:border-gray-300'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={handleOpenFinalCtaEditor}
                      className="absolute top-3 right-3 z-20 bg-white/90 backdrop-blur-xs hover:bg-white text-gray-900 font-poppins text-xs font-semibold px-3 py-1.5 rounded-lg shadow-sm border border-gray-200 transition-all flex items-center gap-1.5"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-[#8C7318]" />
                      <span>Edit Final CTA</span>
                    </button>

                    <div className="relative h-56 w-full rounded-2xl overflow-hidden bg-[#0B132B] text-white p-6 flex items-center justify-between">
                      <div className="space-y-3 max-w-sm relative z-10">
                        <span className="font-poppins text-[10px] font-bold uppercase tracking-wider text-amber-400">
                          {draftFinalCta.eyebrow}
                        </span>
                        <h3 className="font-serif text-2xl font-bold">
                          {draftFinalCta.heading}
                        </h3>
                        <p className="font-noto text-xs text-gray-300">
                          {draftFinalCta.description}
                        </p>
                        <Link
                          href={draftFinalCta.cta.href}
                          onClick={(e) => e.stopPropagation()}
                          className="bg-[#8C7318] hover:bg-[#735E13] text-white font-poppins text-xs font-bold px-4 py-2 rounded-lg inline-flex items-center gap-1 transition-colors"
                        >
                          <span>{draftFinalCta.cta.label}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>

                      {draftFinalCta.image ? (
                        <div className="relative w-44 h-44 shrink-0 rounded-xl overflow-hidden">
                          <Image src={draftFinalCta.image} alt="Final CTA Visual" fill className="object-cover" />
                        </div>
                      ) : (
                        <div className="w-44 h-44 shrink-0 rounded-xl border border-dashed border-gray-700 bg-white/5 flex items-center justify-center text-[10px] text-gray-400 font-poppins text-center p-2">
                          <span>CTA Image Removed</span>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="p-4 bg-stone-100 border border-dashed border-stone-300 rounded-2xl text-center font-poppins text-xs text-gray-400">
                    <span>Final CTA Section is currently OFF (Hidden from Live Customer Website)</span>
                  </div>
                )}

                {/* SECTION 10 — FOOTER PREVIEW (DYNAMIC REAL-TIME UPDATE FROM DRAFT FOOTER STATE) */}
                {draftFooter.visible ? (
                  <div
                    onClick={handleOpenFooterEditor}
                    className={`relative group rounded-2xl overflow-hidden transition-all cursor-pointer border ${
                      selectedSectionId === 'footer' ? 'border-2 border-[#8C7318] ring-2 ring-[#8C7318]/20' : 'border-transparent hover:border-gray-300'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={handleOpenFooterEditor}
                      className="absolute top-3 right-3 z-20 bg-white/90 backdrop-blur-xs hover:bg-white text-gray-900 font-poppins text-xs font-semibold px-3 py-1.5 rounded-lg shadow-sm border border-gray-200 transition-all flex items-center gap-1.5"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-[#8C7318]" />
                      <span>Edit Footer</span>
                    </button>

                    <div className="bg-[#0B132B] text-white p-6 rounded-2xl space-y-6">
                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-6 text-xs font-noto">
                        <div className="space-y-2">
                          <h4 className="font-serif font-bold text-base">{draftFooter.brandHeading}</h4>
                          <p className="text-gray-400 text-[11px] leading-relaxed">
                            {draftFooter.brandDescription}
                          </p>
                          <div className="flex items-center gap-3 pt-1">
                            {draftFooter.social.instagramUrl && (
                              <a
                                href={draftFooter.social.instagramUrl}
                                target="_blank"
                                rel="noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="p-1.5 rounded-lg bg-white/10 text-amber-400 hover:bg-white/20 transition-colors"
                                title="Instagram"
                              >
                                <Instagram className="w-3.5 h-3.5" />
                              </a>
                            )}
                            {draftFooter.social.facebookUrl && (
                              <a
                                href={draftFooter.social.facebookUrl}
                                target="_blank"
                                rel="noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="p-1.5 rounded-lg bg-white/10 text-amber-400 hover:bg-white/20 transition-colors"
                                title="Facebook"
                              >
                                <Facebook className="w-3.5 h-3.5" />
                              </a>
                            )}
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <p className="font-poppins font-bold text-[10px] text-amber-400 uppercase">Quick Links</p>
                          {draftFooter.quickLinks.map((link) => (
                            <Link
                              key={link.id}
                              href={link.href}
                              onClick={(e) => e.stopPropagation()}
                              className="text-gray-300 hover:text-amber-400 block transition-colors"
                            >
                              {link.label}
                            </Link>
                          ))}
                        </div>

                        <div className="space-y-1.5">
                          <p className="font-poppins font-bold text-[10px] text-amber-400 uppercase">Support</p>
                          {draftFooter.supportLinks.map((link) => (
                            <Link
                              key={link.id}
                              href={link.href}
                              onClick={(e) => e.stopPropagation()}
                              className="text-gray-300 hover:text-amber-400 block transition-colors"
                            >
                              {link.label}
                            </Link>
                          ))}
                        </div>

                        <div className="space-y-1.5">
                          <p className="font-poppins font-bold text-[10px] text-amber-400 uppercase">Contact</p>
                          <a
                            href={`mailto:${draftFooter.contact.email}`}
                            onClick={(e) => e.stopPropagation()}
                            className="text-gray-300 hover:text-amber-400 block transition-colors truncate"
                          >
                            {draftFooter.contact.email}
                          </a>
                          <div className="flex items-center gap-2 text-gray-300">
                            <a
                              href={`tel:${draftFooter.contact.phonePrimary}`}
                              onClick={(e) => e.stopPropagation()}
                              className="hover:text-amber-400 transition-colors"
                            >
                              {draftFooter.contact.phonePrimary}
                            </a>
                            {draftFooter.contact.phoneSecondary && (
                              <>
                                <span>/</span>
                                <a
                                  href={`tel:${draftFooter.contact.phoneSecondary}`}
                                  onClick={(e) => e.stopPropagation()}
                                  className="hover:text-amber-400 transition-colors"
                                >
                                  {draftFooter.contact.phoneSecondary}
                                </a>
                              </>
                            )}
                          </div>
                          {draftFooter.contact.locationUrl && (
                            <a
                              href={draftFooter.contact.locationUrl}
                              target="_blank"
                              rel="noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="text-amber-400 hover:underline inline-flex items-center gap-1 pt-1"
                            >
                              <MapPin className="w-3 h-3" />
                              <span>{draftFooter.contact.address}</span>
                            </a>
                          )}
                        </div>
                      </div>

                      <div className="border-t border-gray-800 pt-4 flex items-center justify-between text-[11px] font-noto text-gray-500">
                        <span>{draftFooter.copyright}</span>
                        <span className="text-amber-400 font-poppins font-bold">Kanna Pyro Park</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 bg-stone-100 border border-dashed border-stone-300 rounded-2xl text-center font-poppins text-xs text-gray-400">
                    <span>Footer Section is currently OFF (Hidden from Live Customer Website)</span>
                  </div>
                )}

              </div>
            </div>

          </div>
        </div>
      )}

    </main>

  </div>

  {/* SECTION DRAWERS & MODALS - strictly when activeSettingsTab === 'website' */}
  {activeSettingsTab === 'website' && (
    <>
      {/* FOCUSED HERO SECTION EDITOR SIDE DRAWER */}
      {isHeroDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white w-full max-w-md h-full p-6 sm:p-7 space-y-6 shadow-2xl overflow-y-auto animate-slideLeft">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <div className="space-y-0.5">
                <h3 className="font-serif font-bold text-2xl text-gray-900">
                  Edit Hero Section
                </h3>
                <p className="font-noto text-xs text-gray-400">
                  Modify hero text, buttons, and upload custom hero images.
                </p>
              </div>
              <button
                type="button"
                onClick={handleCancelHeroChanges}
                className="p-1 text-gray-400 hover:text-black rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {uploadError && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-xs font-poppins font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                <span>{uploadError}</span>
              </div>
            )}

            <form onSubmit={handleSaveHeroChanges} className="space-y-5 font-noto text-xs">
              <div className="space-y-1.5">
                <label className="font-poppins text-[11px] font-semibold text-gray-700 uppercase tracking-wider block">
                  EYEBROW / SMALL LABEL
                </label>
                <input
                  type="text"
                  value={draftHero.eyebrow}
                  onChange={(e) => setDraftHero({ ...draftHero, eyebrow: e.target.value })}
                  className="w-full bg-white border border-gray-200 rounded-lg px-4 py-3 text-sm font-noto text-gray-900 focus:outline-none focus:border-[#8C7318]"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-poppins text-[11px] font-semibold text-gray-700 uppercase tracking-wider block">
                  MAIN HEADING
                </label>
                <input
                  type="text"
                  value={draftHero.heading}
                  onChange={(e) => setDraftHero({ ...draftHero, heading: e.target.value })}
                  className="w-full bg-white border border-gray-200 rounded-lg px-4 py-3 text-sm font-noto text-gray-900 focus:outline-none focus:border-[#8C7318]"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-poppins text-[11px] font-semibold text-gray-700 uppercase tracking-wider block">
                  SUPPORTING DESCRIPTION
                </label>
                <textarea
                  rows={4}
                  value={draftHero.description}
                  onChange={(e) => setDraftHero({ ...draftHero, description: e.target.value })}
                  className="w-full bg-white border border-gray-200 rounded-lg px-4 py-3 text-sm font-noto text-gray-900 focus:outline-none focus:border-[#8C7318] resize-none"
                  required
                />
              </div>

              <div className="space-y-3 pt-1 border-t border-gray-100">
                <label className="font-poppins text-[11px] font-semibold text-gray-700 uppercase tracking-wider block">
                  PRIMARY CTA BUTTON
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <span className="text-[10px] text-gray-400 font-poppins">BUTTON TEXT</span>
                    <input
                      type="text"
                      value={draftHero.primaryCta.label}
                      onChange={(e) =>
                        setDraftHero({
                          ...draftHero,
                          primaryCta: { ...draftHero.primaryCta, label: e.target.value },
                        })
                      }
                      className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs font-noto"
                    />
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] text-gray-400 font-poppins">DESTINATION URL</span>
                    <input
                      type="text"
                      value={draftHero.primaryCta.href}
                      onChange={(e) =>
                        setDraftHero({
                          ...draftHero,
                          primaryCta: { ...draftHero.primaryCta, href: e.target.value },
                        })
                      }
                      className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs font-noto"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-3 pt-1 border-t border-gray-100">
                <label className="font-poppins text-[11px] font-semibold text-gray-700 uppercase tracking-wider block">
                  SECONDARY CTA BUTTON
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <span className="text-[10px] text-gray-400 font-poppins">BUTTON TEXT</span>
                    <input
                      type="text"
                      value={draftHero.secondaryCta.label}
                      onChange={(e) =>
                        setDraftHero({
                          ...draftHero,
                          secondaryCta: { ...draftHero.secondaryCta, label: e.target.value },
                        })
                      }
                      className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs font-noto"
                    />
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] text-gray-400 font-poppins">DESTINATION URL</span>
                    <input
                      type="text"
                      value={draftHero.secondaryCta.href}
                      onChange={(e) =>
                        setDraftHero({
                          ...draftHero,
                          secondaryCta: { ...draftHero.secondaryCta, href: e.target.value },
                        })
                      }
                      className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs font-noto"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-3 pt-2 border-t border-gray-100">
                <div className="flex items-center justify-between">
                  <label className="font-poppins text-[11px] font-semibold text-gray-700 uppercase tracking-wider block">
                    CURRENT HERO IMAGE
                  </label>
                  {draftHero.image && (
                    <button
                      type="button"
                      onClick={handleRemoveHeroImage}
                      className="text-red-600 hover:underline text-[11px] font-poppins font-semibold flex items-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>

                {draftHero.image ? (
                  <div className="relative h-44 rounded-xl overflow-hidden border border-gray-200 group">
                    <Image src={draftHero.image} alt="Hero Preview" fill className="object-cover" />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-3 transition-opacity">
                      <label className="bg-[#8C7318] text-white font-poppins text-xs font-bold px-4 py-2 rounded-lg shadow-md cursor-pointer hover:bg-[#735E13]">
                        <span>Replace Image</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/jpg,image/png,image/webp"
                          onChange={handleHeroImageFileChange}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>
                ) : (
                  <div className="border-2 border-dashed border-stone-300 rounded-xl p-6 text-center space-y-3 bg-stone-50/50">
                    <UploadCloud className="w-8 h-8 text-gray-400 mx-auto" />
                    <div className="space-y-1">
                      <p className="font-poppins font-semibold text-xs text-gray-800">
                        Upload Hero Image
                      </p>
                      <p className="font-noto text-[11px] text-gray-400">
                        JPG, PNG, or WEBP up to 5MB
                      </p>
                    </div>
                    <label className="inline-block bg-[#8C7318] text-white font-poppins text-xs font-bold px-4 py-2 rounded-lg cursor-pointer hover:bg-[#735E13]">
                      <span>Browse File</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/jpg,image/png,image/webp"
                        onChange={handleHeroImageFileChange}
                        className="hidden"
                      />
                    </label>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between p-3.5 bg-stone-50 rounded-xl border border-stone-200 pt-2">
                <span className="font-poppins font-bold text-xs text-gray-800">Hero Section Visibility</span>
                <button
                  type="button"
                  onClick={() => toggleHeroVisibility()}
                  className={`px-3 py-1 rounded-full text-xs font-poppins font-bold flex items-center gap-1.5 ${
                    draftHero.visible ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {draftHero.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span>{draftHero.visible ? 'Visible (ON)' : 'Hidden (OFF)'}</span>
                </button>
              </div>

              <div className="flex items-center gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={handleCancelHeroChanges}
                  className="flex-1 bg-stone-100 hover:bg-stone-200 text-gray-700 font-poppins text-xs font-semibold py-3 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-[#8C7318] hover:bg-[#735E13] text-white font-poppins text-xs font-bold py-3 rounded-xl shadow-md transition-colors"
                >
                  Save Changes
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* FOCUSED TRUST / HIGHLIGHTS SECTION EDITOR SIDE DRAWER */}
      {isTrustDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white w-full max-w-md h-full p-6 sm:p-7 space-y-6 shadow-2xl overflow-y-auto animate-slideLeft">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <div className="space-y-0.5">
                <h3 className="font-serif font-bold text-2xl text-gray-900">
                  Edit Highlights
                </h3>
                <p className="font-noto text-xs text-gray-400">
                  Manage trust badges, titles, descriptions, icons, and display order.
                </p>
              </div>
              <button
                type="button"
                onClick={handleCancelTrustChanges}
                className="p-1 text-gray-400 hover:text-black rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveTrustChanges} className="space-y-5 font-noto text-xs">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <label className="font-poppins text-[11px] font-semibold text-gray-700 uppercase tracking-wider block">
                    HIGHLIGHT BADGES ({draftTrust.items.length})
                  </label>
                  <button
                    type="button"
                    onClick={handleAddHighlightItem}
                    className="text-[#8C7318] hover:underline font-poppins text-xs font-bold flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Highlight</span>
                  </button>
                </div>

                {draftTrust.items.map((item, index) => (
                  <div key={item.id} className="bg-stone-50 border border-stone-200 rounded-xl p-4 space-y-3 relative group">
                    <div className="flex items-center justify-between border-b border-stone-200/80 pb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-poppins font-bold text-xs text-[#8C7318]">
                          #{index + 1}
                        </span>
                        <div className="p-1 rounded-md bg-white border border-stone-200 text-[#8C7318]">
                          {renderHighlightIcon(item.iconName, 'w-4 h-4')}
                        </div>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleMoveHighlight(index, 'up')}
                          disabled={index === 0}
                          className="p-1 text-gray-400 hover:text-black disabled:opacity-30"
                          title="Move Up"
                        >
                          <MoveUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveHighlight(index, 'down')}
                          disabled={index === draftTrust.items.length - 1}
                          className="p-1 text-gray-400 hover:text-black disabled:opacity-30"
                          title="Move Down"
                        >
                          <MoveDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingHighlightId(item.id)}
                          className="p-1 text-gray-400 hover:text-red-600 transition-colors ml-1"
                          title="Delete Highlight"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[10px] text-gray-400 font-poppins">HIGHLIGHT TITLE</span>
                      <input
                        type="text"
                        value={item.title}
                        onChange={(e) => handleUpdateHighlightField(item.id, 'title', e.target.value)}
                        className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs font-noto font-semibold text-gray-900"
                        required
                      />
                    </div>

                    <div className="space-y-1">
                      <span className="text-[10px] text-gray-400 font-poppins">SUPPORTING DESCRIPTION</span>
                      <input
                        type="text"
                        value={item.description}
                        onChange={(e) => handleUpdateHighlightField(item.id, 'description', e.target.value)}
                        className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs font-noto text-gray-700"
                        required
                      />
                    </div>

                    <div className="space-y-1.5 pt-1">
                      <span className="text-[10px] text-gray-400 font-poppins block">CHOOSE ICON</span>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {Object.keys(iconMap).map((iconKey) => (
                          <button
                            key={iconKey}
                            type="button"
                            onClick={() => handleUpdateHighlightField(item.id, 'iconName', iconKey)}
                            className={`p-2 rounded-lg border transition-all ${
                              item.iconName === iconKey
                                ? 'bg-amber-100 border-[#8C7318] text-[#8C7318] shadow-2xs font-bold'
                                : 'bg-white border-stone-200 text-gray-500 hover:bg-stone-100'
                            }`}
                            title={iconKey}
                          >
                            {renderHighlightIcon(iconKey, 'w-4 h-4')}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={handleAddHighlightItem}
                className="w-full border-2 border-dashed border-stone-200 hover:border-[#8C7318] hover:bg-amber-50/50 text-gray-800 font-poppins text-xs font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-all"
              >
                <Plus className="w-4 h-4 text-[#8C7318]" />
                <span>Add New Highlight Badge</span>
              </button>

              <div className="flex items-center justify-between p-3.5 bg-stone-50 rounded-xl border border-stone-200">
                <span className="font-poppins font-bold text-xs text-gray-800">Highlights Section Visibility</span>
                <button
                  type="button"
                  onClick={() => toggleTrustVisibility()}
                  className={`px-3 py-1 rounded-full text-xs font-poppins font-bold flex items-center gap-1.5 ${
                    draftTrust.visible ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {draftTrust.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span>{draftTrust.visible ? 'Visible (ON)' : 'Hidden (OFF)'}</span>
                </button>
              </div>

              <div className="flex items-center gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={handleCancelTrustChanges}
                  className="flex-1 bg-stone-100 hover:bg-stone-200 text-gray-700 font-poppins text-xs font-semibold py-3 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-[#8C7318] hover:bg-[#735E13] text-white font-poppins text-xs font-bold py-3 rounded-xl shadow-md transition-colors"
                >
                  Save Changes
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* FOCUSED ABOUT SECTION EDITOR SIDE DRAWER */}
      {isAboutDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white w-full max-w-md h-full p-6 sm:p-7 space-y-6 shadow-2xl overflow-y-auto animate-slideLeft">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <div className="space-y-0.5">
                <h3 className="font-serif font-bold text-2xl text-gray-900">
                  Edit About Section
                </h3>
                <p className="font-noto text-xs text-gray-400">
                  Modify company story, headings, CTA links, and logo image.
                </p>
              </div>
              <button
                type="button"
                onClick={handleCancelAboutChanges}
                className="p-1 text-gray-400 hover:text-black rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {uploadError && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-xs font-poppins font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                <span>{uploadError}</span>
              </div>
            )}

            <form onSubmit={handleSaveAboutChanges} className="space-y-5 font-noto text-xs">
              <div className="space-y-1.5">
                <label className="font-poppins text-[11px] font-semibold text-gray-700 uppercase tracking-wider block">
                  EYEBROW / SMALL LABEL
                </label>
                <input
                  type="text"
                  value={draftAbout.eyebrow}
                  onChange={(e) => setDraftAbout({ ...draftAbout, eyebrow: e.target.value })}
                  className="w-full bg-white border border-gray-200 rounded-lg px-4 py-3 text-sm font-noto text-gray-900 focus:outline-none focus:border-[#8C7318]"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-poppins text-[11px] font-semibold text-gray-700 uppercase tracking-wider block">
                  MAIN HEADING
                </label>
                <input
                  type="text"
                  value={draftAbout.heading}
                  onChange={(e) => setDraftAbout({ ...draftAbout, heading: e.target.value })}
                  className="w-full bg-white border border-gray-200 rounded-lg px-4 py-3 text-sm font-noto text-gray-900 focus:outline-none focus:border-[#8C7318]"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-poppins text-[11px] font-semibold text-gray-700 uppercase tracking-wider block">
                  MAIN DESCRIPTION / STORY
                </label>
                <textarea
                  rows={4}
                  value={draftAbout.description}
                  onChange={(e) => setDraftAbout({ ...draftAbout, description: e.target.value })}
                  className="w-full bg-white border border-gray-200 rounded-lg px-4 py-3 text-sm font-noto text-gray-900 focus:outline-none focus:border-[#8C7318] resize-none"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-poppins text-[11px] font-semibold text-gray-700 uppercase tracking-wider block">
                  SUPPORTING CONTENT / SECONDARY TEXT
                </label>
                <textarea
                  rows={2}
                  value={draftAbout.supportingText}
                  onChange={(e) => setDraftAbout({ ...draftAbout, supportingText: e.target.value })}
                  className="w-full bg-white border border-gray-200 rounded-lg px-4 py-3 text-sm font-noto text-gray-900 focus:outline-none focus:border-[#8C7318] resize-none"
                />
              </div>

              <div className="space-y-3 pt-1 border-t border-gray-100">
                <label className="font-poppins text-[11px] font-semibold text-gray-700 uppercase tracking-wider block">
                  CTA BUTTON
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <span className="text-[10px] text-gray-400 font-poppins">BUTTON TEXT</span>
                    <input
                      type="text"
                      value={draftAbout.cta.label}
                      onChange={(e) =>
                        setDraftAbout({
                          ...draftAbout,
                          cta: { ...draftAbout.cta, label: e.target.value },
                        })
                      }
                      className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs font-noto"
                    />
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] text-gray-400 font-poppins">DESTINATION URL</span>
                    <input
                      type="text"
                      value={draftAbout.cta.href}
                      onChange={(e) =>
                        setDraftAbout({
                          ...draftAbout,
                          cta: { ...draftAbout.cta, href: e.target.value },
                        })
                      }
                      className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs font-noto"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-3 pt-2 border-t border-gray-100">
                <div className="flex items-center justify-between">
                  <label className="font-poppins text-[11px] font-semibold text-gray-700 uppercase tracking-wider block">
                    CURRENT ABOUT IMAGE / EMBLEM
                  </label>
                  {draftAbout.image && (
                    <button
                      type="button"
                      onClick={handleRemoveAboutImage}
                      className="text-red-600 hover:underline text-[11px] font-poppins font-semibold flex items-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>

                {draftAbout.image ? (
                  <div className="relative h-36 rounded-xl overflow-hidden border border-gray-200 bg-stone-50 flex items-center justify-center group p-4">
                    <Image src={draftAbout.image} alt="About Emblem Preview" fill className="object-contain p-4" />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-3 transition-opacity z-10">
                      <label className="bg-[#8C7318] text-white font-poppins text-xs font-bold px-4 py-2 rounded-lg shadow-md cursor-pointer hover:bg-[#735E13]">
                        <span>Replace Image</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/jpg,image/png,image/webp"
                          onChange={handleAboutImageFileChange}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>
                ) : (
                  <div className="border-2 border-dashed border-stone-300 rounded-xl p-6 text-center space-y-3 bg-stone-50/50">
                    <UploadCloud className="w-8 h-8 text-gray-400 mx-auto" />
                    <div className="space-y-1">
                      <p className="font-poppins font-semibold text-xs text-gray-800">
                        Upload About Image
                      </p>
                      <p className="font-noto text-[11px] text-gray-400">
                        JPG, PNG, or WEBP up to 5MB
                      </p>
                    </div>
                    <label className="inline-block bg-[#8C7318] text-white font-poppins text-xs font-bold px-4 py-2 rounded-lg cursor-pointer hover:bg-[#735E13]">
                      <span>Browse File</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/jpg,image/png,image/webp"
                        onChange={handleAboutImageFileChange}
                        className="hidden"
                      />
                    </label>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between p-3.5 bg-stone-50 rounded-xl border border-stone-200 pt-2">
                <span className="font-poppins font-bold text-xs text-gray-800">About Section Visibility</span>
                <button
                  type="button"
                  onClick={() => toggleAboutVisibility()}
                  className={`px-3 py-1 rounded-full text-xs font-poppins font-bold flex items-center gap-1.5 ${
                    draftAbout.visible ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {draftAbout.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span>{draftAbout.visible ? 'Visible (ON)' : 'Hidden (OFF)'}</span>
                </button>
              </div>

              <div className="flex items-center gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={handleCancelAboutChanges}
                  className="flex-1 bg-stone-100 hover:bg-stone-200 text-gray-700 font-poppins text-xs font-semibold py-3 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-[#8C7318] hover:bg-[#735E13] text-white font-poppins text-xs font-bold py-3 rounded-xl shadow-md transition-colors"
                >
                  Save Changes
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* FOCUSED BANNERS SECTION EDITOR SIDE DRAWER */}
      {isBannersDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white w-full max-w-md h-full p-6 sm:p-7 space-y-6 shadow-2xl overflow-y-auto animate-slideLeft">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <div className="space-y-0.5">
                <h3 className="font-serif font-bold text-2xl text-gray-900">
                  Edit Banners
                </h3>
                <p className="font-noto text-xs text-gray-400">
                  Manage promotional banners, text, images, CTAs, and order.
                </p>
              </div>
              <button
                type="button"
                onClick={handleCancelBannersChanges}
                className="p-1 text-gray-400 hover:text-black rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {uploadError && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-xs font-poppins font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                <span>{uploadError}</span>
              </div>
            )}

            <form onSubmit={handleSaveBannersChanges} className="space-y-5 font-noto text-xs">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <label className="font-poppins text-[11px] font-semibold text-gray-700 uppercase tracking-wider block">
                    PROMOTIONAL BANNERS ({draftBanners.items.length})
                  </label>
                  <button
                    type="button"
                    onClick={handleAddBannerItem}
                    className="text-[#8C7318] hover:underline font-poppins text-xs font-bold flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add New Banner</span>
                  </button>
                </div>

                {draftBanners.items.map((item, index) => (
                  <div key={item.id} className="bg-stone-50 border border-stone-200 rounded-xl p-4 space-y-3 relative group">
                    <div className="flex items-center justify-between border-b border-stone-200/80 pb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-poppins font-bold text-xs text-[#8C7318]">
                          Banner #{index + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleUpdateBannerField(item.id, 'visible', !item.visible)}
                          className={`px-2 py-0.5 rounded-full text-[9px] font-poppins font-bold ${
                            item.visible ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-600'
                          }`}
                        >
                          {item.visible ? 'Active' : 'Inactive'}
                        </button>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleMoveBanner(index, 'up')}
                          disabled={index === 0}
                          className="p-1 text-gray-400 hover:text-black disabled:opacity-30"
                          title="Move Up"
                        >
                          <MoveUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveBanner(index, 'down')}
                          disabled={index === draftBanners.items.length - 1}
                          className="p-1 text-gray-400 hover:text-black disabled:opacity-30"
                          title="Move Down"
                        >
                          <MoveDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingBannerId(item.id)}
                          className="p-1 text-gray-400 hover:text-red-600 transition-colors ml-1"
                          title="Delete Banner"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[10px] text-gray-400 font-poppins">BANNER EYEBROW / BADGE</span>
                      <input
                        type="text"
                        value={item.eyebrow}
                        onChange={(e) => handleUpdateBannerField(item.id, 'eyebrow', e.target.value)}
                        className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs font-noto uppercase font-bold text-gray-900"
                        required
                      />
                    </div>

                    <div className="space-y-1">
                      <span className="text-[10px] text-gray-400 font-poppins">BANNER HEADING</span>
                      <input
                        type="text"
                        value={item.heading}
                        onChange={(e) => handleUpdateBannerField(item.id, 'heading', e.target.value)}
                        className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs font-noto font-bold text-gray-900"
                        required
                      />
                    </div>

                    <div className="space-y-1">
                      <span className="text-[10px] text-gray-400 font-poppins">BANNER DESCRIPTION</span>
                      <textarea
                        rows={2}
                        value={item.description}
                        onChange={(e) => handleUpdateBannerField(item.id, 'description', e.target.value)}
                        className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs font-noto text-gray-700 resize-none"
                        required
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <div className="space-y-1">
                        <span className="text-[10px] text-gray-400 font-poppins">CTA LABEL</span>
                        <input
                          type="text"
                          value={item.cta.label}
                          onChange={(e) => handleUpdateBannerCta(item.id, 'label', e.target.value)}
                          className="w-full bg-white border border-gray-200 rounded-lg px-3 py-1.5 text-xs font-noto"
                        />
                      </div>
                      <div className="space-y-1">
                        <span className="text-[10px] text-gray-400 font-poppins">CTA DESTINATION</span>
                        <input
                          type="text"
                          value={item.cta.href}
                          onChange={(e) => handleUpdateBannerCta(item.id, 'href', e.target.value)}
                          className="w-full bg-white border border-gray-200 rounded-lg px-3 py-1.5 text-xs font-noto"
                        />
                      </div>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-stone-200">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-gray-400 font-poppins">BANNER IMAGE</span>
                        {item.image && (
                          <button
                            type="button"
                            onClick={() => handleUpdateBannerField(item.id, 'image', null)}
                            className="text-red-600 hover:underline text-[10px] font-poppins font-semibold"
                          >
                            Remove Image
                          </button>
                        )}
                      </div>

                      {item.image ? (
                        <div className="relative h-28 rounded-lg overflow-hidden border border-gray-200 group">
                          <Image src={item.image} alt={item.heading} fill className="object-cover" />
                          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                            <label className="bg-[#8C7318] text-white font-poppins text-[10px] font-bold px-3 py-1.5 rounded-md cursor-pointer hover:bg-[#735E13]">
                              <span>Replace Image</span>
                              <input
                                type="file"
                                accept="image/jpeg,image/jpg,image/png,image/webp"
                                onChange={(e) => handleBannerImageFileChange(item.id, e)}
                                className="hidden"
                              />
                            </label>
                          </div>
                        </div>
                      ) : (
                        <div className="border border-dashed border-stone-300 rounded-lg p-3 text-center space-y-1 bg-stone-100/50">
                          <span className="text-[11px] text-gray-500 font-noto block">No Image (Placeholder State)</span>
                          <label className="inline-block bg-[#8C7318] text-white font-poppins text-[10px] font-bold px-3 py-1 rounded-md cursor-pointer hover:bg-[#735E13]">
                            <span>Upload Image</span>
                            <input
                              type="file"
                              accept="image/jpeg,image/jpg,image/png,image/webp"
                              onChange={(e) => handleBannerImageFileChange(item.id, e)}
                              className="hidden"
                            />
                          </label>
                        </div>
                      )}
                    </div>

                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={handleAddBannerItem}
                className="w-full border-2 border-dashed border-stone-200 hover:border-[#8C7318] hover:bg-amber-50/50 text-gray-800 font-poppins text-xs font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-all"
              >
                <Plus className="w-4 h-4 text-[#8C7318]" />
                <span>Add New Promotional Banner</span>
              </button>

              <div className="flex items-center justify-between p-3.5 bg-stone-50 rounded-xl border border-stone-200">
                <span className="font-poppins font-bold text-xs text-gray-800">Entire Banners Section Visibility</span>
                <button
                  type="button"
                  onClick={() => toggleBannersVisibility()}
                  className={`px-3 py-1 rounded-full text-xs font-poppins font-bold flex items-center gap-1.5 ${
                    draftBanners.visible ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {draftBanners.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span>{draftBanners.visible ? 'Visible (ON)' : 'Hidden (OFF)'}</span>
                </button>
              </div>

              <div className="flex items-center gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={handleCancelBannersChanges}
                  className="flex-1 bg-stone-100 hover:bg-stone-200 text-gray-700 font-poppins text-xs font-semibold py-3 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-[#8C7318] hover:bg-[#735E13] text-white font-poppins text-xs font-bold py-3 rounded-xl shadow-md transition-colors"
                >
                  Save Changes
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* FOCUSED CATEGORIES SECTION EDITOR SIDE DRAWER */}
      {isCategoriesDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white w-full max-w-md h-full p-6 sm:p-7 space-y-6 shadow-2xl overflow-y-auto animate-slideLeft">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <div className="space-y-0.5">
                <h3 className="font-serif font-bold text-2xl text-gray-900">
                  Edit Categories Section
                </h3>
                <p className="font-noto text-xs text-gray-400">
                  Configure homepage category display, order, labels, and overrides.
                </p>
              </div>
              <button
                type="button"
                onClick={handleCancelCategoriesChanges}
                className="p-1 text-gray-400 hover:text-black rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {uploadError && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-xs font-poppins font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                <span>{uploadError}</span>
              </div>
            )}

            <form onSubmit={handleSaveCategoriesChanges} className="space-y-5 font-noto text-xs">
              <div className="space-y-3 pb-3 border-b border-stone-200">
                <div className="space-y-1">
                  <span className="text-[10px] text-gray-400 font-poppins uppercase">SECTION MAIN HEADING</span>
                  <input
                    type="text"
                    value={draftCategories.heading}
                    onChange={(e) => setDraftCategories({ ...draftCategories, heading: e.target.value })}
                    className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs font-noto font-bold text-gray-900"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] text-gray-400 font-poppins uppercase">SECTION SUBTITLE / DESCRIPTION</span>
                  <input
                    type="text"
                    value={draftCategories.description}
                    onChange={(e) => setDraftCategories({ ...draftCategories, description: e.target.value })}
                    className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs font-noto text-gray-700"
                    required
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <label className="font-poppins text-[11px] font-semibold text-gray-700 uppercase tracking-wider block">
                    HOMEPAGE CATEGORIES DISPLAY ({draftCategories.items.length})
                  </label>
                  <span className="font-poppins text-[10px] text-gray-400">
                    {activeVisibleCategories.length} Shown on Homepage
                  </span>
                </div>

                {draftCategories.items.map((item, index) => {
                  const displayImg = item.homepageImageOverride || item.defaultImage;

                  return (
                    <div key={item.categoryId} className="bg-stone-50 border border-stone-200 rounded-xl p-4 space-y-3 relative group">
                      <div className="flex items-center justify-between border-b border-stone-200/80 pb-2">
                        <div className="flex items-center gap-2">
                          <span className="font-poppins font-bold text-xs text-[#8C7318]">
                            #{index + 1}
                          </span>
                          <span className="font-serif font-bold text-xs text-gray-900">
                            {item.categoryName}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleUpdateCategoryPresentationField(item.categoryId, 'visible', !item.visible)}
                            className={`px-2 py-0.5 rounded-full text-[9px] font-poppins font-bold ${
                              item.visible ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-600'
                            }`}
                          >
                            {item.visible ? 'Show on Homepage' : 'Hidden'}
                          </button>

                          <div className="flex items-center gap-0.5 ml-1">
                            <button
                              type="button"
                              onClick={() => handleMoveCategory(index, 'up')}
                              disabled={index === 0}
                              className="p-1 text-gray-400 hover:text-black disabled:opacity-30"
                              title="Move Up"
                            >
                              <MoveUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleMoveCategory(index, 'down')}
                              disabled={index === draftCategories.items.length - 1}
                              className="p-1 text-gray-400 hover:text-black disabled:opacity-30"
                              title="Move Down"
                            >
                              <MoveDown className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <span className="text-[10px] text-gray-400 font-poppins">HOMEPAGE DISPLAY LABEL OVERRIDE</span>
                        <input
                          type="text"
                          value={item.homepageLabelOverride || ''}
                          onChange={(e) => handleUpdateCategoryPresentationField(item.categoryId, 'homepageLabelOverride', e.target.value)}
                          placeholder={item.categoryName}
                          className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs font-noto font-semibold text-gray-900"
                        />
                      </div>

                      <div className="space-y-1">
                        <span className="text-[10px] text-gray-400 font-poppins">SHORT HOMEPAGE DESCRIPTION</span>
                        <input
                          type="text"
                          value={item.homepageDescOverride || ''}
                          onChange={(e) => handleUpdateCategoryPresentationField(item.categoryId, 'homepageDescOverride', e.target.value)}
                          placeholder="e.g. Bright bursts of colour & fountains"
                          className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs font-noto text-gray-700"
                        />
                      </div>

                      <div className="space-y-2 pt-2 border-t border-stone-200">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] text-gray-400 font-poppins">
                            HOMEPAGE IMAGE ({item.homepageImageOverride ? 'Custom Override' : 'Catalog Default'})
                          </span>
                          {item.homepageImageOverride && (
                            <button
                              type="button"
                              onClick={() => handleUpdateCategoryPresentationField(item.categoryId, 'homepageImageOverride', null)}
                              className="text-red-600 hover:underline text-[10px] font-poppins font-semibold"
                            >
                              Remove Override (Reset to Default)
                            </button>
                          )}
                        </div>

                        <div className="relative h-24 rounded-lg overflow-hidden border border-gray-200 group bg-stone-100">
                          {displayImg ? (
                            <Image src={displayImg} alt={item.categoryName} fill className="object-cover" />
                          ) : (
                            <div className="absolute inset-0 flex items-center justify-center text-[10px] text-gray-400">No Image</div>
                          )}

                          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                            <label className="bg-[#8C7318] text-white font-poppins text-[10px] font-bold px-3 py-1.5 rounded-md cursor-pointer hover:bg-[#735E13]">
                              <span>Upload Image Override</span>
                              <input
                                type="file"
                                accept="image/jpeg,image/jpg,image/png,image/webp"
                                onChange={(e) => handleCategoryImageFileChange(item.categoryId, e)}
                                className="hidden"
                              />
                            </label>
                          </div>
                        </div>
                      </div>

                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-between p-3.5 bg-stone-50 rounded-xl border border-stone-200">
                <span className="font-poppins font-bold text-xs text-gray-800">Entire Categories Section Visibility</span>
                <button
                  type="button"
                  onClick={() => toggleCategoriesVisibility()}
                  className={`px-3 py-1 rounded-full text-xs font-poppins font-bold flex items-center gap-1.5 ${
                    draftCategories.visible ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {draftCategories.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span>{draftCategories.visible ? 'Visible (ON)' : 'Hidden (OFF)'}</span>
                </button>
              </div>

              <div className="flex items-center gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={handleCancelCategoriesChanges}
                  className="flex-1 bg-stone-100 hover:bg-stone-200 text-gray-700 font-poppins text-xs font-semibold py-3 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-[#8C7318] hover:bg-[#735E13] text-white font-poppins text-xs font-bold py-3 rounded-xl shadow-md transition-colors"
                >
                  Save Changes
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* FOCUSED FEATURED PRODUCTS SECTION EDITOR SIDE DRAWER */}
      {isFeaturedDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white w-full max-w-md h-full p-6 sm:p-7 space-y-6 shadow-2xl overflow-y-auto animate-slideLeft">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <div className="space-y-0.5">
                <h3 className="font-serif font-bold text-2xl text-gray-900">
                  Edit Featured Products
                </h3>
                <p className="font-noto text-xs text-gray-400">
                  Select catalog products to showcase on the customer landing page.
                </p>
              </div>
              <button
                type="button"
                onClick={handleCancelFeaturedChanges}
                className="p-1 text-gray-400 hover:text-black rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {uploadError && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-xs font-poppins font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                <span>{uploadError}</span>
              </div>
            )}

            <form onSubmit={handleSaveFeaturedChanges} className="space-y-5 font-noto text-xs">
              <div className="space-y-3 pb-3 border-b border-stone-200">
                <div className="space-y-1">
                  <span className="text-[10px] text-gray-400 font-poppins uppercase">SECTION MAIN HEADING</span>
                  <input
                    type="text"
                    value={draftFeatured.heading}
                    onChange={(e) => setDraftFeatured({ ...draftFeatured, heading: e.target.value })}
                    className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs font-noto font-bold text-gray-900"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] text-gray-400 font-poppins uppercase">SECTION SUBTITLE / DESCRIPTION</span>
                  <input
                    type="text"
                    value={draftFeatured.description}
                    onChange={(e) => setDraftFeatured({ ...draftFeatured, description: e.target.value })}
                    className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs font-noto text-gray-700"
                    required
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <label className="font-poppins text-[11px] font-semibold text-gray-700 uppercase tracking-wider block">
                    FEATURED PRODUCTS ({draftFeatured.items.length})
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setPickerSearchQuery('');
                      setPickerCategoryFilter('All');
                      setIsProductPickerOpen(true);
                    }}
                    className="text-[#8C7318] hover:underline font-poppins text-xs font-bold flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Product</span>
                  </button>
                </div>

                {draftFeatured.items.length > 0 ? (
                  draftFeatured.items.map((item, index) => {
                    const displayImg = item.homepageImageOverride || item.defaultImage;

                    return (
                      <div key={item.productId} className="bg-stone-50 border border-stone-200 rounded-xl p-4 space-y-3 relative group">
                        <div className="flex items-center justify-between border-b border-stone-200/80 pb-2">
                          <div className="flex items-center gap-2">
                            <span className="font-poppins font-bold text-xs text-[#8C7318]">
                              #{index + 1}
                            </span>
                            <span className="font-serif font-bold text-xs text-gray-900 truncate max-w-[160px]">
                              {item.productName}
                            </span>
                            <span className="bg-stone-200 text-gray-600 font-poppins text-[9px] px-1.5 py-0.2 rounded-md">
                              {item.categoryName}
                            </span>
                          </div>

                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleMoveFeaturedProduct(index, 'up')}
                              disabled={index === 0}
                              className="p-1 text-gray-400 hover:text-black disabled:opacity-30"
                              title="Move Up"
                            >
                              <MoveUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleMoveFeaturedProduct(index, 'down')}
                              disabled={index === draftFeatured.items.length - 1}
                              className="p-1 text-gray-400 hover:text-black disabled:opacity-30"
                              title="Move Down"
                            >
                              <MoveDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemoveProductFromFeatured(item.productId)}
                              className="p-1 text-gray-400 hover:text-red-600 transition-colors ml-1"
                              title="Remove from Featured"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="flex items-center justify-between bg-white p-2.5 rounded-lg border border-stone-200">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-md bg-stone-100 relative overflow-hidden shrink-0 border border-stone-200">
                              <Image src={displayImg} alt={item.productName} fill className="object-cover" />
                            </div>
                            <div>
                              <p className="font-serif font-bold text-xs text-gray-900">{item.productName}</p>
                              <p className="font-poppins font-bold text-xs text-[#8C7318]">₹{item.price}</p>
                            </div>
                          </div>
                          <span className="text-[9px] text-gray-400 font-poppins italic">Price set in Catalog</span>
                        </div>

                        <div className="space-y-2 pt-1 border-t border-stone-200">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] text-gray-400 font-poppins">
                              HOMEPAGE IMAGE ({item.homepageImageOverride ? 'Custom Override' : 'Catalog Default'})
                            </span>
                            {item.homepageImageOverride && (
                              <button
                                type="button"
                                onClick={() => handleRemoveFeaturedImageOverride(item.productId)}
                                className="text-red-600 hover:underline text-[10px] font-poppins font-semibold"
                              >
                                Remove Override
                              </button>
                            )}
                          </div>

                          <div className="relative h-20 rounded-lg overflow-hidden border border-gray-200 group bg-stone-100">
                            <Image src={displayImg} alt={item.productName} fill className="object-cover" />
                            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                              <label className="bg-[#8C7318] text-white font-poppins text-[10px] font-bold px-3 py-1.5 rounded-md cursor-pointer hover:bg-[#735E13]">
                                <span>Replace Image Override</span>
                                <input
                                  type="file"
                                  accept="image/jpeg,image/jpg,image/png,image/webp"
                                  onChange={(e) => handleFeaturedImageFileChange(item.productId, e)}
                                  className="hidden"
                                />
                              </label>
                            </div>
                          </div>
                        </div>

                      </div>
                    );
                  })
                ) : (
                  <div className="p-6 bg-stone-100 border border-dashed border-stone-300 rounded-2xl text-center space-y-3">
                    <Package className="w-8 h-8 text-gray-400 mx-auto" />
                    <p className="font-poppins font-semibold text-xs text-gray-600">No featured products selected.</p>
                    <button
                      type="button"
                      onClick={() => setIsProductPickerOpen(true)}
                      className="bg-[#8C7318] text-white font-poppins text-xs font-bold px-4 py-2 rounded-lg"
                    >
                      + Add Product to Homepage
                    </button>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  setPickerSearchQuery('');
                  setPickerCategoryFilter('All');
                  setIsProductPickerOpen(true);
                }}
                className="w-full border-2 border-dashed border-stone-200 hover:border-[#8C7318] hover:bg-amber-50/50 text-gray-800 font-poppins text-xs font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-all"
              >
                <Plus className="w-4 h-4 text-[#8C7318]" />
                <span>Add Product from Catalog</span>
              </button>

              <div className="flex items-center justify-between p-3.5 bg-stone-50 rounded-xl border border-stone-200">
                <span className="font-poppins font-bold text-xs text-gray-800">Entire Featured Products Visibility</span>
                <button
                  type="button"
                  onClick={() => toggleFeaturedVisibility()}
                  className={`px-3 py-1 rounded-full text-xs font-poppins font-bold flex items-center gap-1.5 ${
                    draftFeatured.visible ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {draftFeatured.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span>{draftFeatured.visible ? 'Visible (ON)' : 'Hidden (OFF)'}</span>
                </button>
              </div>

              <div className="flex items-center gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={handleCancelFeaturedChanges}
                  className="flex-1 bg-stone-100 hover:bg-stone-200 text-gray-700 font-poppins text-xs font-semibold py-3 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-[#8C7318] hover:bg-[#735E13] text-white font-poppins text-xs font-bold py-3 rounded-xl shadow-md transition-colors"
                >
                  Save Changes
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* FOCUSED OFFERS SECTION EDITOR SIDE DRAWER */}
      {isOffersDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white w-full max-w-md h-full p-6 sm:p-7 space-y-6 shadow-2xl overflow-y-auto animate-slideLeft">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <div className="space-y-0.5">
                <h3 className="font-serif font-bold text-2xl text-gray-900">
                  Edit Special Offers
                </h3>
                <p className="font-noto text-xs text-gray-400">
                  Manage promotional offer deals, titles, images, CTAs, and display order.
                </p>
              </div>
              <button
                type="button"
                onClick={handleCancelOffersChanges}
                className="p-1 text-gray-400 hover:text-black rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {uploadError && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-xs font-poppins font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                <span>{uploadError}</span>
              </div>
            )}

            <form onSubmit={handleSaveOffersChanges} className="space-y-5 font-noto text-xs">
              <div className="space-y-3 pb-3 border-b border-stone-200">
                <div className="space-y-1">
                  <span className="text-[10px] text-gray-400 font-poppins uppercase">SECTION MAIN HEADING</span>
                  <input
                    type="text"
                    value={draftOffers.heading}
                    onChange={(e) => setDraftOffers({ ...draftOffers, heading: e.target.value })}
                    className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs font-noto font-bold text-gray-900"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] text-gray-400 font-poppins uppercase">SECTION SUBTITLE / DESCRIPTION</span>
                  <input
                    type="text"
                    value={draftOffers.description}
                    onChange={(e) => setDraftOffers({ ...draftOffers, description: e.target.value })}
                    className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs font-noto text-gray-700"
                    required
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <label className="font-poppins text-[11px] font-semibold text-gray-700 uppercase tracking-wider block">
                    SPECIAL OFFERS &amp; DEALS ({draftOffers.items.length})
                  </label>
                  <button
                    type="button"
                    onClick={handleAddOfferItem}
                    className="text-[#8C7318] hover:underline font-poppins text-xs font-bold flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add New Offer</span>
                  </button>
                </div>

                {draftOffers.items.length > 0 ? (
                  draftOffers.items.map((item, index) => (
                    <div key={item.id} className="bg-stone-50 border border-stone-200 rounded-xl p-4 space-y-3 relative group">
                      <div className="flex items-center justify-between border-b border-stone-200/80 pb-2">
                        <div className="flex items-center gap-2">
                          <span className="font-poppins font-bold text-xs text-[#8C7318]">
                            Offer #{index + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleUpdateOfferField(item.id, 'active', !item.active)}
                            className={`px-2 py-0.5 rounded-full text-[9px] font-poppins font-bold ${
                              item.active ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-600'
                            }`}
                          >
                            {item.active ? 'Active' : 'Inactive'}
                          </button>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleMoveOffer(index, 'up')}
                            disabled={index === 0}
                            className="p-1 text-gray-400 hover:text-black disabled:opacity-30"
                            title="Move Up"
                          >
                            <MoveUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMoveOffer(index, 'down')}
                            disabled={index === draftOffers.items.length - 1}
                            className="p-1 text-gray-400 hover:text-black disabled:opacity-30"
                            title="Move Down"
                          >
                            <MoveDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingOfferId(item.id)}
                            className="p-1 text-gray-400 hover:text-red-600 transition-colors ml-1"
                            title="Delete Offer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <span className="text-[10px] text-gray-400 font-poppins">OFFER BADGE (e.g. 20% OFF)</span>
                        <input
                          type="text"
                          value={item.badge}
                          onChange={(e) => handleUpdateOfferField(item.id, 'badge', e.target.value)}
                          className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs font-noto uppercase font-bold text-gray-900"
                          required
                        />
                      </div>

                      <div className="space-y-1">
                        <span className="text-[10px] text-gray-400 font-poppins">OFFER TITLE</span>
                        <input
                          type="text"
                          value={item.title}
                          onChange={(e) => handleUpdateOfferField(item.id, 'title', e.target.value)}
                          className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs font-noto font-bold text-gray-900"
                          required
                        />
                      </div>

                      <div className="space-y-1">
                        <span className="text-[10px] text-gray-400 font-poppins">OFFER DESCRIPTION &amp; VALIDITY</span>
                        <textarea
                          rows={2}
                          value={item.description}
                          onChange={(e) => handleUpdateOfferField(item.id, 'description', e.target.value)}
                          className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs font-noto text-gray-700 resize-none"
                          required
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <div className="space-y-1">
                          <span className="text-[10px] text-gray-400 font-poppins">CTA LABEL</span>
                          <input
                            type="text"
                            value={item.cta.label}
                            onChange={(e) => handleUpdateOfferCta(item.id, 'label', e.target.value)}
                            className="w-full bg-white border border-gray-200 rounded-lg px-3 py-1.5 text-xs font-noto"
                          />
                        </div>
                        <div className="space-y-1">
                          <span className="text-[10px] text-gray-400 font-poppins">CTA DESTINATION</span>
                          <input
                            type="text"
                            value={item.cta.href}
                            onChange={(e) => handleUpdateOfferCta(item.id, 'href', e.target.value)}
                            className="w-full bg-white border border-gray-200 rounded-lg px-3 py-1.5 text-xs font-noto"
                          />
                        </div>
                      </div>

                      <div className="space-y-2 pt-2 border-t border-stone-200">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] text-gray-400 font-poppins">OFFER IMAGE</span>
                          {item.image && (
                            <button
                              type="button"
                              onClick={() => handleUpdateOfferField(item.id, 'image', null)}
                              className="text-red-600 hover:underline text-[10px] font-poppins font-semibold"
                            >
                              Remove Image
                            </button>
                          )}
                        </div>

                        {item.image ? (
                          <div className="relative h-24 rounded-lg overflow-hidden border border-gray-200 group">
                            <Image src={item.image} alt={item.title} fill className="object-cover" />
                            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                              <label className="bg-[#8C7318] text-white font-poppins text-[10px] font-bold px-3 py-1.5 rounded-md cursor-pointer hover:bg-[#735E13]">
                                <span>Replace Image</span>
                                <input
                                  type="file"
                                  accept="image/jpeg,image/jpg,image/png,image/webp"
                                  onChange={(e) => handleOfferImageFileChange(item.id, e)}
                                  className="hidden"
                                />
                              </label>
                            </div>
                          </div>
                        ) : (
                          <div className="border border-dashed border-stone-300 rounded-lg p-3 text-center space-y-1 bg-stone-100/50">
                            <span className="text-[11px] text-gray-500 font-noto block">No Image (Placeholder State)</span>
                            <label className="inline-block bg-[#8C7318] text-white font-poppins text-[10px] font-bold px-3 py-1 rounded-md cursor-pointer hover:bg-[#735E13]">
                              <span>Upload Image</span>
                              <input
                                type="file"
                                accept="image/jpeg,image/jpg,image/png,image/webp"
                                onChange={(e) => handleOfferImageFileChange(item.id, e)}
                                className="hidden"
                              />
                            </label>
                          </div>
                        )}
                      </div>

                    </div>
                  ))
                ) : (
                  <div className="p-6 bg-stone-100 border border-dashed border-stone-300 rounded-2xl text-center space-y-2">
                    <Tag className="w-8 h-8 text-gray-400 mx-auto" />
                    <p className="font-poppins font-semibold text-xs text-gray-600">No offers available.</p>
                    <button
                      type="button"
                      onClick={handleAddOfferItem}
                      className="bg-[#8C7318] text-white font-poppins text-xs font-bold px-4 py-2 rounded-lg"
                    >
                      + Add New Offer Deal
                    </button>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={handleAddOfferItem}
                className="w-full border-2 border-dashed border-stone-200 hover:border-[#8C7318] hover:bg-amber-50/50 text-gray-800 font-poppins text-xs font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-all"
              >
                <Plus className="w-4 h-4 text-[#8C7318]" />
                <span>Add New Promotional Offer Deal</span>
              </button>

              <div className="flex items-center justify-between p-3.5 bg-stone-50 rounded-xl border border-stone-200">
                <span className="font-poppins font-bold text-xs text-gray-800">Entire Offers Section Visibility</span>
                <button
                  type="button"
                  onClick={() => toggleOffersVisibility()}
                  className={`px-3 py-1 rounded-full text-xs font-poppins font-bold flex items-center gap-1.5 ${
                    draftOffers.visible ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {draftOffers.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span>{draftOffers.visible ? 'Visible (ON)' : 'Hidden (OFF)'}</span>
                </button>
              </div>

              <div className="flex items-center gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={handleCancelOffersChanges}
                  className="flex-1 bg-stone-100 hover:bg-stone-200 text-gray-700 font-poppins text-xs font-semibold py-3 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-[#8C7318] hover:bg-[#735E13] text-white font-poppins text-xs font-bold py-3 rounded-xl shadow-md transition-colors"
                >
                  Save Changes
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* FOCUSED VISIT KANNA SECTION EDITOR SIDE DRAWER */}
      {isVisitDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white w-full max-w-md h-full p-6 sm:p-7 space-y-6 shadow-2xl overflow-y-auto animate-slideLeft">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <div className="space-y-0.5">
                <h3 className="font-serif font-bold text-2xl text-gray-900">
                  Edit Visit Kanna Section
                </h3>
                <p className="font-noto text-xs text-gray-400">
                  Modify contact details, address, location map image, and direction link.
                </p>
              </div>
              <button
                type="button"
                onClick={handleCancelVisitChanges}
                className="p-1 text-gray-400 hover:text-black rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {uploadError && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-xs font-poppins font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                <span>{uploadError}</span>
              </div>
            )}

            <form onSubmit={handleSaveVisitChanges} className="space-y-5 font-noto text-xs">
              <div className="space-y-1.5">
                <label className="font-poppins text-[11px] font-semibold text-gray-700 uppercase tracking-wider block">
                  EYEBROW / SMALL LABEL
                </label>
                <input
                  type="text"
                  value={draftVisit.eyebrow}
                  onChange={(e) => setDraftVisit({ ...draftVisit, eyebrow: e.target.value })}
                  className="w-full bg-white border border-gray-200 rounded-lg px-4 py-3 text-sm font-noto text-gray-900 focus:outline-none focus:border-[#8C7318]"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-poppins text-[11px] font-semibold text-gray-700 uppercase tracking-wider block">
                  MAIN HEADING
                </label>
                <input
                  type="text"
                  value={draftVisit.heading}
                  onChange={(e) => setDraftVisit({ ...draftVisit, heading: e.target.value })}
                  className="w-full bg-white border border-gray-200 rounded-lg px-4 py-3 text-sm font-noto text-gray-900 focus:outline-none focus:border-[#8C7318]"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-poppins text-[11px] font-semibold text-gray-700 uppercase tracking-wider block">
                  SUPPORTING DESCRIPTION
                </label>
                <textarea
                  rows={3}
                  value={draftVisit.description}
                  onChange={(e) => setDraftVisit({ ...draftVisit, description: e.target.value })}
                  className="w-full bg-white border border-gray-200 rounded-lg px-4 py-3 text-sm font-noto text-gray-900 focus:outline-none focus:border-[#8C7318] resize-none"
                  required
                />
              </div>

              <div className="space-y-3 pt-1 border-t border-gray-100">
                <label className="font-poppins text-[11px] font-semibold text-gray-700 uppercase tracking-wider block">
                  CONTACT DETAILS
                </label>
                
                <div className="space-y-1">
                  <span className="text-[10px] text-gray-400 font-poppins">PHONE NUMBER 1</span>
                  <input
                    type="text"
                    value={draftVisit.phonePrimary}
                    onChange={(e) => setDraftVisit({ ...draftVisit, phonePrimary: e.target.value })}
                    className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs font-noto text-gray-900"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] text-gray-400 font-poppins">PHONE NUMBER 2</span>
                  <input
                    type="text"
                    value={draftVisit.phoneSecondary}
                    onChange={(e) => setDraftVisit({ ...draftVisit, phoneSecondary: e.target.value })}
                    className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs font-noto text-gray-900"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] text-gray-400 font-poppins">EMAIL ADDRESS</span>
                  <input
                    type="email"
                    value={draftVisit.email}
                    onChange={(e) => setDraftVisit({ ...draftVisit, email: e.target.value })}
                    className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs font-noto text-gray-900"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] text-gray-400 font-poppins">PHYSICAL ADDRESS</span>
                  <textarea
                    rows={2}
                    value={draftVisit.address}
                    onChange={(e) => setDraftVisit({ ...draftVisit, address: e.target.value })}
                    className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs font-noto text-gray-900 resize-none"
                    required
                  />
                </div>
              </div>

              <div className="space-y-3 pt-1 border-t border-gray-100">
                <label className="font-poppins text-[11px] font-semibold text-gray-700 uppercase tracking-wider block">
                  MAP DIRECTION BUTTON
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <span className="text-[10px] text-gray-400 font-poppins">BUTTON TEXT</span>
                    <input
                      type="text"
                      value={draftVisit.cta.label}
                      onChange={(e) =>
                        setDraftVisit({
                          ...draftVisit,
                          cta: { ...draftVisit.cta, label: e.target.value },
                        })
                      }
                      className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs font-noto"
                    />
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] text-gray-400 font-poppins">MAP DESTINATION URL</span>
                    <input
                      type="text"
                      value={draftVisit.cta.href}
                      onChange={(e) =>
                        setDraftVisit({
                          ...draftVisit,
                          cta: { ...draftVisit.cta, href: e.target.value },
                        })
                      }
                      className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs font-noto"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-3 pt-2 border-t border-gray-100">
                <div className="flex items-center justify-between">
                  <label className="font-poppins text-[11px] font-semibold text-gray-700 uppercase tracking-wider block">
                    LOCATION MAP IMAGE
                  </label>
                  {draftVisit.image && (
                    <button
                      type="button"
                      onClick={handleRemoveVisitImage}
                      className="text-red-600 hover:underline text-[11px] font-poppins font-semibold flex items-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>

                {draftVisit.image ? (
                  <div className="relative h-40 rounded-xl overflow-hidden border border-gray-200 group">
                    <Image src={draftVisit.image} alt="Sivakasi Location Map" fill className="object-cover" />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-3 transition-opacity">
                      <label className="bg-[#8C7318] text-white font-poppins text-xs font-bold px-4 py-2 rounded-lg shadow-md cursor-pointer hover:bg-[#735E13]">
                        <span>Replace Image</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/jpg,image/png,image/webp"
                          onChange={handleVisitImageFileChange}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>
                ) : (
                  <div className="border-2 border-dashed border-stone-300 rounded-xl p-6 text-center space-y-3 bg-stone-50/50">
                    <UploadCloud className="w-8 h-8 text-gray-400 mx-auto" />
                    <div className="space-y-1">
                      <p className="font-poppins font-semibold text-xs text-gray-800">
                        Upload Location Image / Map
                      </p>
                      <p className="font-noto text-[11px] text-gray-400">
                        JPG, PNG, or WEBP up to 5MB
                      </p>
                    </div>
                    <label className="inline-block bg-[#8C7318] text-white font-poppins text-xs font-bold px-4 py-2 rounded-lg cursor-pointer hover:bg-[#735E13]">
                      <span>Browse File</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/jpg,image/png,image/webp"
                        onChange={handleVisitImageFileChange}
                        className="hidden"
                      />
                    </label>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between p-3.5 bg-stone-50 rounded-xl border border-stone-200">
                <span className="font-poppins font-bold text-xs text-gray-800">Visit Kanna Section Visibility</span>
                <button
                  type="button"
                  onClick={() => toggleVisitVisibility()}
                  className={`px-3 py-1 rounded-full text-xs font-poppins font-bold flex items-center gap-1.5 ${
                    draftVisit.visible ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {draftVisit.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span>{draftVisit.visible ? 'Visible (ON)' : 'Hidden (OFF)'}</span>
                </button>
              </div>

              <div className="flex items-center gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={handleCancelVisitChanges}
                  className="flex-1 bg-stone-100 hover:bg-stone-200 text-gray-700 font-poppins text-xs font-semibold py-3 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-[#8C7318] hover:bg-[#735E13] text-white font-poppins text-xs font-bold py-3 rounded-xl shadow-md transition-colors"
                >
                  Save Changes
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* FOCUSED FINAL CTA SECTION EDITOR SIDE DRAWER */}
      {isFinalCtaDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white w-full max-w-md h-full p-6 sm:p-7 space-y-6 shadow-2xl overflow-y-auto animate-slideLeft">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <div className="space-y-0.5">
                <h3 className="font-serif font-bold text-2xl text-gray-900">
                  Edit Final CTA Section
                </h3>
                <p className="font-noto text-xs text-gray-400">
                  Modify bottom call to action text, button destination link, and visual image asset.
                </p>
              </div>
              <button
                type="button"
                onClick={handleCancelFinalCtaChanges}
                className="p-1 text-gray-400 hover:text-black rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {uploadError && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-xs font-poppins font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                <span>{uploadError}</span>
              </div>
            )}

            <form onSubmit={handleSaveFinalCtaChanges} className="space-y-5 font-noto text-xs">
              <div className="space-y-1.5">
                <label className="font-poppins text-[11px] font-semibold text-gray-700 uppercase tracking-wider block">
                  EYEBROW / SMALL LABEL
                </label>
                <input
                  type="text"
                  value={draftFinalCta.eyebrow}
                  onChange={(e) => setDraftFinalCta({ ...draftFinalCta, eyebrow: e.target.value })}
                  className="w-full bg-white border border-gray-200 rounded-lg px-4 py-3 text-sm font-noto text-gray-900 focus:outline-none focus:border-[#8C7318]"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-poppins text-[11px] font-semibold text-gray-700 uppercase tracking-wider block">
                  MAIN HEADING
                </label>
                <input
                  type="text"
                  value={draftFinalCta.heading}
                  onChange={(e) => setDraftFinalCta({ ...draftFinalCta, heading: e.target.value })}
                  className="w-full bg-white border border-gray-200 rounded-lg px-4 py-3 text-sm font-noto text-gray-900 focus:outline-none focus:border-[#8C7318]"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-poppins text-[11px] font-semibold text-gray-700 uppercase tracking-wider block">
                  SUPPORTING DESCRIPTION
                </label>
                <textarea
                  rows={3}
                  value={draftFinalCta.description}
                  onChange={(e) => setDraftFinalCta({ ...draftFinalCta, description: e.target.value })}
                  className="w-full bg-white border border-gray-200 rounded-lg px-4 py-3 text-sm font-noto text-gray-900 focus:outline-none focus:border-[#8C7318] resize-none"
                  required
                />
              </div>

              <div className="space-y-3 pt-1 border-t border-gray-100">
                <label className="font-poppins text-[11px] font-semibold text-gray-700 uppercase tracking-wider block">
                  CTA BUTTON CONFIGURATION
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <span className="text-[10px] text-gray-400 font-poppins">BUTTON TEXT</span>
                    <input
                      type="text"
                      value={draftFinalCta.cta.label}
                      onChange={(e) =>
                        setDraftFinalCta({
                          ...draftFinalCta,
                          cta: { ...draftFinalCta.cta, label: e.target.value },
                        })
                      }
                      className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs font-noto"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] text-gray-400 font-poppins">DESTINATION URL</span>
                    <input
                      type="text"
                      value={draftFinalCta.cta.href}
                      onChange={(e) =>
                        setDraftFinalCta({
                          ...draftFinalCta,
                          cta: { ...draftFinalCta.cta, href: e.target.value },
                        })
                      }
                      className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs font-noto"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-3 pt-2 border-t border-gray-100">
                <div className="flex items-center justify-between">
                  <label className="font-poppins text-[11px] font-semibold text-gray-700 uppercase tracking-wider block">
                    VISUAL ASSET / IMAGE
                  </label>
                  {draftFinalCta.image && (
                    <button
                      type="button"
                      onClick={handleRemoveFinalCtaImage}
                      className="text-red-600 hover:underline text-[11px] font-poppins font-semibold flex items-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>

                {draftFinalCta.image ? (
                  <div className="relative h-44 rounded-xl overflow-hidden border border-gray-200 group bg-stone-900">
                    <Image src={draftFinalCta.image} alt="Final CTA Visual" fill className="object-cover" />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-3 transition-opacity">
                      <label className="bg-[#8C7318] text-white font-poppins text-xs font-bold px-4 py-2 rounded-lg shadow-md cursor-pointer hover:bg-[#735E13]">
                        <span>Replace Image</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/jpg,image/png,image/webp"
                          onChange={handleFinalCtaImageFileChange}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>
                ) : (
                  <div className="border-2 border-dashed border-stone-300 rounded-xl p-6 text-center space-y-3 bg-stone-50/50">
                    <UploadCloud className="w-8 h-8 text-gray-400 mx-auto" />
                    <div className="space-y-1">
                      <p className="font-poppins font-semibold text-xs text-gray-800">
                        Upload Final CTA Visual Image
                      </p>
                      <p className="font-noto text-[11px] text-gray-400">
                        JPG, PNG, or WEBP up to 5MB
                      </p>
                    </div>
                    <label className="inline-block bg-[#8C7318] text-white font-poppins text-xs font-bold px-4 py-2 rounded-lg cursor-pointer hover:bg-[#735E13]">
                      <span>Browse File</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/jpg,image/png,image/webp"
                        onChange={handleFinalCtaImageFileChange}
                        className="hidden"
                      />
                    </label>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between p-3.5 bg-stone-50 rounded-xl border border-stone-200">
                <span className="font-poppins font-bold text-xs text-gray-800">Final CTA Section Visibility</span>
                <button
                  type="button"
                  onClick={() => toggleFinalCtaVisibility()}
                  className={`px-3 py-1 rounded-full text-xs font-poppins font-bold flex items-center gap-1.5 ${
                    draftFinalCta.visible ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {draftFinalCta.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span>{draftFinalCta.visible ? 'Visible (ON)' : 'Hidden (OFF)'}</span>
                </button>
              </div>

              <div className="flex items-center gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={handleCancelFinalCtaChanges}
                  className="flex-1 bg-stone-100 hover:bg-stone-200 text-gray-700 font-poppins text-xs font-semibold py-3 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-[#8C7318] hover:bg-[#735E13] text-white font-poppins text-xs font-bold py-3 rounded-xl shadow-md transition-colors"
                >
                  Save Changes
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* FOCUSED FOOTER SECTION EDITOR SIDE DRAWER */}
      {isFooterDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white w-full max-w-md h-full p-6 sm:p-7 space-y-6 shadow-2xl overflow-y-auto animate-slideLeft">
            
            {/* Drawer Header */}
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <div className="space-y-0.5">
                <h3 className="font-serif font-bold text-2xl text-gray-900">
                  Edit Footer Section
                </h3>
                <p className="font-noto text-xs text-gray-400">
                  Manage brand details, contact info, social links, navigation, and copyright.
                </p>
              </div>
              <button
                type="button"
                onClick={handleCancelFooterChanges}
                className="p-1 text-gray-400 hover:text-black rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Validation Error */}
            {uploadError && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-xs font-poppins font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                <span>{uploadError}</span>
              </div>
            )}

            {/* Footer Form */}
            <form onSubmit={handleSaveFooterChanges} className="space-y-5 font-noto text-xs">
              
              {/* Brand Heading & Description */}
              <div className="space-y-3 pb-3 border-b border-stone-200">
                <div className="space-y-1">
                  <span className="text-[10px] text-gray-400 font-poppins uppercase">BRAND / FOOTER HEADING</span>
                  <input
                    type="text"
                    value={draftFooter.brandHeading}
                    onChange={(e) => setDraftFooter({ ...draftFooter, brandHeading: e.target.value })}
                    className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs font-noto font-bold text-gray-900"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] text-gray-400 font-poppins uppercase">FOOTER BRAND DESCRIPTION</span>
                  <textarea
                    rows={3}
                    value={draftFooter.brandDescription}
                    onChange={(e) => setDraftFooter({ ...draftFooter, brandDescription: e.target.value })}
                    className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs font-noto text-gray-700 resize-none"
                    required
                  />
                </div>
              </div>

              {/* Quick Links List */}
              <div className="space-y-3 pb-3 border-b border-stone-200">
                <div className="flex items-center justify-between">
                  <label className="font-poppins text-[11px] font-semibold text-gray-700 uppercase tracking-wider block">
                    QUICK NAVIGATION LINKS ({draftFooter.quickLinks.length})
                  </label>
                  <button
                    type="button"
                    onClick={() => handleAddFooterNavLink('quickLinks')}
                    className="text-[#8C7318] hover:underline font-poppins text-xs font-bold flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Link</span>
                  </button>
                </div>

                {draftFooter.quickLinks.map((link) => (
                  <div key={link.id} className="grid grid-cols-12 gap-2 items-center bg-stone-50 p-2 rounded-lg border border-stone-200">
                    <input
                      type="text"
                      value={link.label}
                      onChange={(e) => handleUpdateFooterNavLink('quickLinks', link.id, 'label', e.target.value)}
                      placeholder="Label"
                      className="col-span-5 bg-white border border-gray-200 rounded-md px-2.5 py-1.5 text-xs font-noto font-semibold"
                    />
                    <input
                      type="text"
                      value={link.href}
                      onChange={(e) => handleUpdateFooterNavLink('quickLinks', link.id, 'href', e.target.value)}
                      placeholder="URL Destination"
                      className="col-span-6 bg-white border border-gray-200 rounded-md px-2.5 py-1.5 text-xs font-noto"
                    />
                    <button
                      type="button"
                      onClick={() => handleDeleteFooterNavLink('quickLinks', link.id)}
                      className="col-span-1 text-gray-400 hover:text-red-600 transition-colors p-1"
                      title="Delete Link"
                    >
                      <Trash2 className="w-3.5 h-3.5 mx-auto" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Support Links List */}
              <div className="space-y-3 pb-3 border-b border-stone-200">
                <div className="flex items-center justify-between">
                  <label className="font-poppins text-[11px] font-semibold text-gray-700 uppercase tracking-wider block">
                    SUPPORT &amp; POLICY LINKS ({draftFooter.supportLinks.length})
                  </label>
                  <button
                    type="button"
                    onClick={() => handleAddFooterNavLink('supportLinks')}
                    className="text-[#8C7318] hover:underline font-poppins text-xs font-bold flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Link</span>
                  </button>
                </div>

                {draftFooter.supportLinks.map((link) => (
                  <div key={link.id} className="grid grid-cols-12 gap-2 items-center bg-stone-50 p-2 rounded-lg border border-stone-200">
                    <input
                      type="text"
                      value={link.label}
                      onChange={(e) => handleUpdateFooterNavLink('supportLinks', link.id, 'label', e.target.value)}
                      placeholder="Label"
                      className="col-span-5 bg-white border border-gray-200 rounded-md px-2.5 py-1.5 text-xs font-noto font-semibold"
                    />
                    <input
                      type="text"
                      value={link.href}
                      onChange={(e) => handleUpdateFooterNavLink('supportLinks', link.id, 'href', e.target.value)}
                      placeholder="URL Destination"
                      className="col-span-6 bg-white border border-gray-200 rounded-md px-2.5 py-1.5 text-xs font-noto"
                    />
                    <button
                      type="button"
                      onClick={() => handleDeleteFooterNavLink('supportLinks', link.id)}
                      className="col-span-1 text-gray-400 hover:text-red-600 transition-colors p-1"
                      title="Delete Link"
                    >
                      <Trash2 className="w-3.5 h-3.5 mx-auto" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Contact Information */}
              <div className="space-y-3 pb-3 border-b border-stone-200">
                <label className="font-poppins text-[11px] font-semibold text-gray-700 uppercase tracking-wider block">
                  CONTACT DETAILS
                </label>

                <div className="space-y-1">
                  <span className="text-[10px] text-gray-400 font-poppins">EMAIL (mailto: ACTION)</span>
                  <input
                    type="email"
                    value={draftFooter.contact.email}
                    onChange={(e) =>
                      setDraftFooter({
                        ...draftFooter,
                        contact: { ...draftFooter.contact, email: e.target.value },
                      })
                    }
                    className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs font-noto text-gray-900"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <span className="text-[10px] text-gray-400 font-poppins">PHONE 1 (tel:)</span>
                    <input
                      type="text"
                      value={draftFooter.contact.phonePrimary}
                      onChange={(e) =>
                        setDraftFooter({
                          ...draftFooter,
                          contact: { ...draftFooter.contact, phonePrimary: e.target.value },
                        })
                      }
                      className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs font-noto text-gray-900"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] text-gray-400 font-poppins">PHONE 2 (tel:)</span>
                    <input
                      type="text"
                      value={draftFooter.contact.phoneSecondary}
                      onChange={(e) =>
                        setDraftFooter({
                          ...draftFooter,
                          contact: { ...draftFooter.contact, phoneSecondary: e.target.value },
                        })
                      }
                      className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs font-noto text-gray-900"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] text-gray-400 font-poppins">PHYSICAL ADDRESS</span>
                  <input
                    type="text"
                    value={draftFooter.contact.address}
                    onChange={(e) =>
                      setDraftFooter({
                        ...draftFooter,
                        contact: { ...draftFooter.contact, address: e.target.value },
                      })
                    }
                    className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs font-noto text-gray-900"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] text-gray-400 font-poppins">MAP LOCATION URL</span>
                  <input
                    type="text"
                    value={draftFooter.contact.locationUrl}
                    onChange={(e) =>
                      setDraftFooter({
                        ...draftFooter,
                        contact: { ...draftFooter.contact, locationUrl: e.target.value },
                      })
                    }
                    className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs font-noto text-gray-900"
                  />
                </div>
              </div>

              {/* Social Media Links */}
              <div className="space-y-3 pb-3 border-b border-stone-200">
                <label className="font-poppins text-[11px] font-semibold text-gray-700 uppercase tracking-wider block">
                  SOCIAL MEDIA DESTINATION URLS
                </label>

                <div className="space-y-1">
                  <div className="flex items-center gap-1 text-[10px] text-gray-400 font-poppins">
                    <Instagram className="w-3 h-3 text-amber-600" />
                    <span>INSTAGRAM PROFILE URL</span>
                  </div>
                  <input
                    type="text"
                    value={draftFooter.social.instagramUrl}
                    onChange={(e) =>
                      setDraftFooter({
                        ...draftFooter,
                        social: { ...draftFooter.social, instagramUrl: e.target.value },
                      })
                    }
                    className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs font-noto text-gray-900"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-1 text-[10px] text-gray-400 font-poppins">
                    <Facebook className="w-3 h-3 text-amber-600" />
                    <span>FACEBOOK PAGE URL</span>
                  </div>
                  <input
                    type="text"
                    value={draftFooter.social.facebookUrl}
                    onChange={(e) =>
                      setDraftFooter({
                        ...draftFooter,
                        social: { ...draftFooter.social, facebookUrl: e.target.value },
                      })
                    }
                    className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs font-noto text-gray-900"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-1 text-[10px] text-gray-400 font-poppins">
                    <Youtube className="w-3 h-3 text-red-600" />
                    <span>YOUTUBE CHANNEL / VIDEO URL</span>
                  </div>
                  <input
                    type="url"
                    placeholder="https://www.youtube.com/@KannaPyroPark"
                    value={draftFooter.social.youtubeUrl || ''}
                    onChange={(e) =>
                      setDraftFooter({
                        ...draftFooter,
                        social: { ...draftFooter.social, youtubeUrl: e.target.value },
                      })
                    }
                    className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs font-noto text-gray-900"
                  />
                </div>
              </div>

              {/* Copyright Statement */}
              <div className="space-y-1.5">
                <label className="font-poppins text-[11px] font-semibold text-gray-700 uppercase tracking-wider block">
                  COPYRIGHT STATEMENT TEXT
                </label>
                <input
                  type="text"
                  value={draftFooter.copyright}
                  onChange={(e) => setDraftFooter({ ...draftFooter, copyright: e.target.value })}
                  className="w-full bg-white border border-gray-200 rounded-lg px-4 py-3 text-xs font-noto text-gray-900 focus:outline-none focus:border-[#8C7318]"
                  required
                />
              </div>

              {/* Section Level Visibility Switch */}
              <div className="flex items-center justify-between p-3.5 bg-stone-50 rounded-xl border border-stone-200">
                <span className="font-poppins font-bold text-xs text-gray-800">Footer Section Visibility</span>
                <button
                  type="button"
                  onClick={() => toggleFooterVisibility()}
                  className={`px-3 py-1 rounded-full text-xs font-poppins font-bold flex items-center gap-1.5 ${
                    draftFooter.visible ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {draftFooter.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span>{draftFooter.visible ? 'Visible (ON)' : 'Hidden (OFF)'}</span>
                </button>
              </div>

              {/* Form Action Buttons */}
              <div className="flex items-center gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={handleCancelFooterChanges}
                  className="flex-1 bg-stone-100 hover:bg-stone-200 text-gray-700 font-poppins text-xs font-semibold py-3 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-[#8C7318] hover:bg-[#735E13] text-white font-poppins text-xs font-bold py-3 rounded-xl shadow-md transition-colors"
                >
                  Save Changes
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* PRODUCT PICKER MODAL (ADD FEATURED PRODUCT FROM CATALOG) */}
      {isProductPickerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white border border-gray-200 rounded-2xl max-w-xl w-full p-6 space-y-5 shadow-2xl animate-scaleUp max-h-[85vh] flex flex-col">
            
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div>
                <h3 className="font-serif font-bold text-xl text-gray-900">Select Product from Catalog</h3>
                <p className="font-noto text-xs text-gray-500">Choose an existing product to feature on the customer landing page.</p>
              </div>
              <button
                type="button"
                onClick={() => setIsProductPickerOpen(false)}
                className="p-1 text-gray-400 hover:text-black rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div className="sm:col-span-7 relative">
                <input
                  type="text"
                  placeholder="Search products by name..."
                  value={pickerSearchQuery}
                  onChange={(e) => setPickerSearchQuery(e.target.value)}
                  className="w-full bg-stone-100 border border-stone-200 rounded-xl pl-9 pr-3 py-2 text-xs font-noto focus:outline-none focus:border-[#8C7318]"
                />
                <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-3" />
              </div>

              <div className="sm:col-span-5 relative">
                <select
                  value={pickerCategoryFilter}
                  onChange={(e) => setPickerCategoryFilter(e.target.value)}
                  className="w-full bg-stone-100 border border-stone-200 rounded-xl px-3 py-2 text-xs font-noto focus:outline-none focus:border-[#8C7318] appearance-none"
                >
                  {pickerCategoriesList.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat === 'All' ? 'All Categories' : cat}
                    </option>
                  ))}
                </select>
                <Filter className="w-3.5 h-3.5 text-gray-400 absolute right-3 top-3 pointer-events-none" />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
              {filteredPickerProducts.length > 0 ? (
                filteredPickerProducts.map((prod) => {
                  const isAlreadyFeatured = draftFeatured.items.some((item) => item.productId === prod.id);

                  return (
                    <div
                      key={prod.id}
                      className={`p-3 rounded-xl border flex items-center justify-between gap-3 transition-all ${
                        isAlreadyFeatured ? 'bg-stone-50 border-gray-200 opacity-60' : 'bg-white border-stone-200 hover:border-[#8C7318]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-12 h-12 rounded-lg bg-stone-100 relative overflow-hidden shrink-0 border border-stone-200">
                          <Image src={prod.image} alt={prod.name} fill className="object-cover" />
                        </div>
                        <div className="min-w-0">
                          <h4 className="font-serif font-bold text-xs text-gray-900 truncate">{prod.name}</h4>
                          <div className="flex items-center gap-2 font-poppins text-[10px] text-gray-500">
                            <span className="bg-stone-100 px-1.5 py-0.2 rounded-md">{prod.category}</span>
                            <span className="font-bold text-[#8C7318]">₹{prod.price}</span>
                          </div>
                        </div>
                      </div>

                      {isAlreadyFeatured ? (
                        <span className="bg-emerald-100 text-emerald-800 font-poppins text-[10px] font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 shrink-0">
                          <Check className="w-3 h-3" />
                          <span>Already Featured</span>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            handleAddProductToFeatured(prod);
                            setIsProductPickerOpen(false);
                          }}
                          className="bg-[#8C7318] hover:bg-[#735E13] text-white font-poppins text-xs font-bold px-4 py-1.5 rounded-lg transition-colors shrink-0"
                        >
                          Select Product
                        </button>
                      )}
                    </div>
                  );
                })
              ) : (
                <div className="p-8 text-center text-xs text-gray-400 font-noto">
                  No matching products found in catalog.
                </div>
              )}
            </div>

            <div className="pt-2 border-t border-gray-100 flex justify-end">
              <button
                type="button"
                onClick={() => setIsProductPickerOpen(false)}
                className="bg-stone-100 text-gray-700 font-poppins text-xs font-semibold px-4 py-2 rounded-xl"
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

      {/* HIGHLIGHT DELETION CONFIRMATION MODAL */}
      {deletingHighlightId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white border border-gray-200 rounded-2xl max-w-sm w-full p-6 space-y-4 text-center shadow-2xl animate-scaleUp">
            <AlertCircle className="w-10 h-10 text-red-600 mx-auto" />
            <h3 className="font-serif font-bold text-xl text-gray-900">Delete this highlight?</h3>
            <p className="font-noto text-xs text-gray-500">
              This item will be removed from your Trust / Highlights section.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeletingHighlightId(null)}
                className="flex-1 bg-stone-100 text-gray-700 font-poppins text-xs font-semibold py-3 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDeleteHighlightConfirm(deletingHighlightId)}
                className="flex-1 bg-red-600 text-white font-poppins text-xs font-bold py-3 rounded-xl shadow-md"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* BANNER DELETION CONFIRMATION MODAL */}
      {deletingBannerId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white border border-gray-200 rounded-2xl max-w-sm w-full p-6 space-y-4 text-center shadow-2xl animate-scaleUp">
            <AlertCircle className="w-10 h-10 text-red-600 mx-auto" />
            <h3 className="font-serif font-bold text-xl text-gray-900">Delete this banner?</h3>
            <p className="font-noto text-xs text-gray-500">
              This banner will be permanently removed from your website banners list.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeletingBannerId(null)}
                className="flex-1 bg-stone-100 text-gray-700 font-poppins text-xs font-semibold py-3 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDeleteBannerConfirm(deletingBannerId)}
                className="flex-1 bg-red-600 text-white font-poppins text-xs font-bold py-3 rounded-xl shadow-md"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* OFFER DELETION CONFIRMATION MODAL */}
      {deletingOfferId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white border border-gray-200 rounded-2xl max-w-sm w-full p-6 space-y-4 text-center shadow-2xl animate-scaleUp">
            <AlertCircle className="w-10 h-10 text-red-600 mx-auto" />
            <h3 className="font-serif font-bold text-xl text-gray-900">Delete this offer?</h3>
            <p className="font-noto text-xs text-gray-500">
              This offer deal will be permanently removed from your website offers list.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeletingOfferId(null)}
                className="flex-1 bg-stone-100 text-gray-700 font-poppins text-xs font-semibold py-3 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDeleteOfferConfirm(deletingOfferId)}
                className="flex-1 bg-red-600 text-white font-poppins text-xs font-bold py-3 rounded-xl shadow-md"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

    </>
  )}

</div>
  );
}

export default function AdminSettingsWebsiteEditorPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FAF8F6] p-8 text-xs font-poppins font-semibold text-gray-500">Loading settings...</div>}>
      <SettingsContent />
    </Suspense>
  );
}

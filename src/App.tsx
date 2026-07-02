import React, { useState, useMemo, useEffect } from "react";
import { 
  motion, 
  AnimatePresence 
} from "motion/react";
import { 
  Check, 
  X, 
  Star, 
  ShoppingBag, 
  Search, 
  ShieldCheck, 
  Truck, 
  Sparkles, 
  ChevronDown, 
  ChevronUp, 
  Phone, 
  MapPin, 
  RotateCcw, 
  Info, 
  Lock, 
  Plus, 
  Minus, 
  Heart, 
  Award, 
  Barcode, 
  ArrowRight, 
  MessageSquare, 
  Menu, 
  Users,
  AlertCircle
} from "lucide-react";
import { products, reviews, faqs, Product, Review, FAQ } from "./data";

export default function App() {
  // --- States ---
  const [activeFilterType, setActiveFilterType] = useState<"all" | "category" | "skinType" | "activeIngredient">("all");
  const [activeFilterValue, setActiveFilterValue] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [favorites, setFavorites] = useState<string[]>([]);
  
  // Cart State
  const [cart, setCart] = useState<{ product: Product; quantity: number }[]>([]);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  
  // Modals / Overlays
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState<boolean>(false);
  const [checkoutStep, setCheckoutStep] = useState<"form" | "success">("form");
  
  // Form State
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    address: "",
    area: "inside" as "inside" | "outside"
  });
  
  // Form Errors State
  const [formErrors, setFormErrors] = useState({
    name: "",
    phone: "",
    address: ""
  });

  // Placed Order Details (for tracking)
  const [placedOrder, setPlacedOrder] = useState<{
    orderId: string;
    items: { product: Product; quantity: number }[];
    subtotal: number;
    shipping: number;
    discount: number;
    total: number;
    date: string;
    customer: typeof formData;
  } | null>(null);

  // Simulated Delivery Tracking Step
  const [trackingStep, setTrackingStep] = useState<number>(0);

  // Accordion FAQs Expanded State
  const [expandedFaqId, setExpandedFaqId] = useState<string | null>(null);

  // Notification Toast State
  const [toast, setToast] = useState<{ message: string; type: "success" | "info" } | null>(null);

  // Quick Skincare Concern Filter preset
  const [skinConcernPreset, setSkinConcernPreset] = useState<string | null>(null);

  // --- Toast Trigger Helper ---
  const triggerToast = (message: string, type: "success" | "info" = "success") => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3000);
  };

  // --- Favorite Toggle ---
  const toggleFavorite = (productId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (favorites.includes(productId)) {
      setFavorites(favorites.filter(id => id !== productId));
      triggerToast("Removed from wish list", "info");
    } else {
      setFavorites([...favorites, productId]);
      triggerToast("Added to wish list! ❤️");
    }
  };

  // --- Cart Actions ---
  const addToCart = (product: Product, quantity: number = 1, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    
    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.product.id === product.id);
      if (existingItem) {
        return prevCart.map(item => 
          item.product.id === product.id 
            ? { ...item, quantity: item.quantity + quantity } 
            : item
        );
      } else {
        return [...prevCart, { product, quantity }];
      }
    });

    triggerToast(`Added ${product.brand} ${product.category} to your cart! 🛍️`);
  };

  const updateCartQuantity = (productId: string, delta: number) => {
    setCart(prevCart => {
      return prevCart.map(item => {
        if (item.product.id === productId) {
          const newQty = item.quantity + delta;
          return newQty > 0 ? { ...item, quantity: newQty } : null;
        }
        return item;
      }).filter(Boolean) as { product: Product; quantity: number }[];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart(prevCart => prevCart.filter(item => item.product.id !== productId));
    triggerToast("Item removed from cart", "info");
  };

  // --- Smart Filters Calculation ---
  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      // Search matching
      const matchesSearch = 
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.activeIngredients.some(ing => ing.toLowerCase().includes(searchQuery.toLowerCase()));

      if (!matchesSearch) return false;

      // Category / SkinType / Ingredient filter matching
      if (activeFilterType === "all" || activeFilterValue === "All") return true;

      if (activeFilterType === "category") {
        return product.category === activeFilterValue;
      }
      if (activeFilterType === "skinType") {
        return product.skinTypes.includes(activeFilterValue as any);
      }
      if (activeFilterType === "activeIngredient") {
        return product.activeIngredients.some(ing => ing.startsWith(activeFilterValue));
      }

      return true;
    });
  }, [activeFilterType, activeFilterValue, searchQuery]);

  // Handle Preset Quick Concerns click
  const handleConcernPreset = (concern: string) => {
    setSkinConcernPreset(concern);
    setSearchQuery(""); // Clear search to avoid conflict
    if (concern === "Acne Control") {
      setActiveFilterType("skinType");
      setActiveFilterValue("Oily/Acne-Prone Skin");
      triggerToast("Displaying acne-safe routines! 🧼");
    } else if (concern === "Deep Hydration") {
      setActiveFilterType("skinType");
      setActiveFilterValue("Dry/Dehydrated Skin");
      triggerToast("Displaying intense hydrators! 💧");
    } else if (concern === "Melasma & Dark Spots") {
      setActiveFilterType("skinType");
      setActiveFilterValue("Dull/Pigmented Skin");
      triggerToast("Displaying brightening correctors! ✨");
    } else {
      setActiveFilterType("all");
      setActiveFilterValue("All");
      setSkinConcernPreset(null);
    }
  };

  // --- Pricing Calculations ---
  const cartSubtotal = useMemo(() => {
    return cart.reduce((total, item) => total + item.product.price * item.quantity, 0);
  }, [cart]);

  // Premium discount rule: ৳100 off if buying 2 or more items total
  const totalCartItems = useMemo(() => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  }, [cart]);

  const cartDiscount = useMemo(() => {
    return totalCartItems >= 2 ? 100 : 0;
  }, [totalCartItems]);

  const shippingFee = useMemo(() => {
    if (cart.length === 0) return 0;
    return formData.area === "inside" ? 60 : 120;
  }, [formData.area, cart]);

  const cartTotal = useMemo(() => {
    return Math.max(0, cartSubtotal - cartDiscount + shippingFee);
  }, [cartSubtotal, cartDiscount, shippingFee]);

  // --- Checkout Validation & Submission ---
  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate
    const errors = { name: "", phone: "", address: "" };
    let hasError = false;

    if (!formData.name.trim()) {
      errors.name = "আপনার সম্পূর্ণ নাম লিখুন (Full name is required)";
      hasError = true;
    }
    
    // Bangladesh phone formats: starting with 01, exactly 11 digits
    const cleanedPhone = formData.phone.replace(/\s+/g, "");
    if (!cleanedPhone) {
      errors.phone = "আপনার সচল মোবাইল নম্বর লিখুন (Active phone number is required)";
      hasError = true;
    } else if (!/^(01)[3-9]\d{8}$/.test(cleanedPhone)) {
      errors.phone = "একটি সঠিক ১১ ডিজিটের নম্বর দিন, যেমন: 01712345678";
      hasError = true;
    }

    if (!formData.address.trim()) {
      errors.address = "আপনার বিস্তারিত ডেলিভারি ঠিকানা লিখুন (Detailed address is required)";
      hasError = true;
    }

    setFormErrors(errors);

    if (hasError) {
      triggerToast("Please correct the errors in the form", "info");
      return;
    }

    // Process successful order
    const randomOrderId = `PG-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;
    const newOrder = {
      orderId: randomOrderId,
      items: [...cart],
      subtotal: cartSubtotal,
      shipping: shippingFee,
      discount: cartDiscount,
      total: cartTotal,
      date: new Date().toLocaleDateString("en-US", { year: 'numeric', month: 'long', day: 'numeric' }),
      customer: { ...formData }
    };

    setPlacedOrder(newOrder);
    setCheckoutStep("success");
    setTrackingStep(0); // Starts at processing
    setCart([]); // Clear Cart
    triggerToast("Order placed successfully! 🎉");
  };

  // Simulate Order Tracking Movement
  useEffect(() => {
    if (checkoutStep === "success" && placedOrder) {
      const interval = setInterval(() => {
        setTrackingStep(prev => {
          if (prev < 3) {
            return prev + 1;
          }
          clearInterval(interval);
          return prev;
        });
      }, 7000); // Progress tracking status every 7 seconds for dynamic demo experience

      return () => clearInterval(interval);
    }
  }, [checkoutStep, placedOrder]);

  return (
    <div id="landing-page-root" className="min-h-screen bg-[#FDFBF7] text-slate-800 font-sans antialiased selection:bg-teal-900 selection:text-white">
      
      {/* 1. TOP PREMIUM ANNOUNCEMENT NOTIFICATION BAR */}
      <div id="announcement-banner" className="bg-teal-950 text-[#FAF6F0] py-2 px-4 text-center text-xs tracking-wider border-b border-teal-800/40 relative z-50">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-center items-center gap-2 md:gap-8">
          <span className="flex items-center gap-1 font-medium text-[11px] md:text-xs">
            <ShieldCheck className="w-4 h-4 text-emerald-400 inline" /> 
            100% AUTHENTIC GUARANTEED • BARCODE SCAN VERIFICATION AT DOOR
          </span>
          <span className="hidden md:inline text-teal-700">|</span>
          <span className="flex items-center gap-1 font-semibold text-[11px] md:text-xs text-amber-300">
            <Sparkles className="w-4 h-4 text-amber-300 inline" />
            SUPER OFFER: GET ৳100 INSTANT DISCOUNT ON ORDERING ANY 2+ PRODUCTS
          </span>
          <span className="hidden md:inline text-teal-700">|</span>
          <span className="flex items-center gap-1 font-medium text-[11px] md:text-xs">
            <Truck className="w-4 h-4 text-emerald-400 inline" />
            CASH ON DELIVERY NATIONWIDE (BD)
          </span>
        </div>
      </div>

      {/* 2. SLICK FLOATING TOAST NOTIFICATION */}
      <AnimatePresence>
        {toast && (
          <motion.div 
            id="global-toast"
            initial={{ opacity: 0, y: -50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-[100] bg-teal-950 border border-teal-800 text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 max-w-sm w-[90%]"
          >
            <div className="p-1 rounded-full bg-emerald-500/20 text-emerald-400">
              <Check className="w-4 h-4" />
            </div>
            <p className="text-sm font-medium">{toast.message}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3. PREMIUM FLOATING CART BADGE */}
      <motion.div 
        id="floating-cart-button"
        className="fixed bottom-6 right-6 z-40"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <button
          onClick={() => setIsCartOpen(true)}
          className="bg-emerald-900 text-[#FAF6F0] p-4 rounded-full shadow-2xl border border-emerald-800/60 relative flex items-center justify-center group"
          title="Open Shopping Cart"
        >
          <ShoppingBag className="w-6 h-6 group-hover:rotate-6 transition-transform duration-300" />
          {totalCartItems > 0 && (
            <span className="absolute -top-1 -right-1 bg-amber-500 text-teal-950 text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center animate-bounce shadow">
              {totalCartItems}
            </span>
          )}
        </button>
      </motion.div>

      {/* 4. BRAND HEADER NAVIGATION BAR */}
      <header id="main-header" className="sticky top-0 bg-[#FDFBF7]/95 backdrop-blur-md border-b border-stone-200/50 z-40 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-3 md:py-4 flex items-center justify-between">
          
          {/* Logo Brand Title */}
          <a href="#" className="flex flex-col select-none">
            <span className="font-serif text-2xl md:text-3xl font-extrabold tracking-tight text-teal-950 leading-none">
              PURE<span className="text-emerald-700">GLOW</span>
            </span>
            <span className="font-mono text-[9px] uppercase tracking-[0.25em] text-amber-800 font-bold mt-0.5">
              Clinical & Authentic
            </span>
          </a>

          {/* Instant Search Bar inside header (Excellent for conversions) */}
          <div className="hidden md:flex items-center relative w-96">
            <Search className="w-4 h-4 absolute left-3.5 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search active serum, SPF, niacinamide..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-stone-100 hover:bg-stone-100/80 focus:bg-white text-sm pl-10 pr-4 py-2 rounded-full border border-stone-200 focus:border-teal-900 focus:ring-1 focus:ring-teal-900 transition-all duration-200 outline-none placeholder:text-slate-400"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery("")} 
                className="absolute right-3 p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-stone-200/60 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Quick Header Contacts & Cart Info */}
          <div className="flex items-center gap-3 md:gap-6">
            <a 
              href="tel:01700000000" 
              className="hidden lg:flex items-center gap-2 text-xs font-semibold text-teal-950 hover:text-emerald-800 transition-colors bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-100/50"
            >
              <Phone className="w-3.5 h-3.5 text-emerald-700" />
              <span>Helpline: 017-0000-0000</span>
            </a>

            {/* Shopping Cart Header Icon */}
            <button 
              onClick={() => setIsCartOpen(true)}
              className="flex items-center gap-2 hover:bg-stone-100 p-2 rounded-xl transition-all relative border border-transparent hover:border-stone-200"
            >
              <div className="relative">
                <ShoppingBag className="w-5 h-5 text-teal-950" />
                {totalCartItems > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-emerald-700 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                    {totalCartItems}
                  </span>
                )}
              </div>
              <span className="hidden sm:inline text-xs font-bold text-teal-950">
                ৳{cartSubtotal.toLocaleString("en-IN")}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* MOBILE ONLY SEARCH BAR CONTAINER */}
      <div className="md:hidden px-4 py-2.5 bg-[#FDFBF7] border-b border-stone-200/40">
        <div className="relative flex items-center">
          <Search className="w-4 h-4 absolute left-3 text-slate-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Search active serum, SPF, ingredients..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-stone-100 text-xs pl-9 pr-8 py-2 rounded-xl border border-stone-200 focus:border-teal-900 focus:ring-1 focus:ring-teal-900 outline-none"
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery("")} 
              className="absolute right-3 text-slate-400 hover:text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* 5. HERO SECTION (ABOVE THE FOLD) */}
      <section id="hero-section" className="relative py-12 md:py-20 lg:py-24 px-4 md:px-8 max-w-7xl mx-auto overflow-hidden">
        
        {/* Subtle high-end backdrop blobs */}
        <div className="absolute top-1/4 left-10 w-96 h-96 bg-emerald-100/30 rounded-full blur-3xl -z-10" />
        <div className="absolute bottom-1/4 right-10 w-96 h-96 bg-amber-100/30 rounded-full blur-3xl -z-10" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* Left Side: Rich copy & Badges */}
          <div className="lg:col-span-7 flex flex-col items-start space-y-6 md:space-y-8">
            
            {/* Top Micro-badge */}
            <div className="inline-flex items-center gap-1.5 bg-[#FAF6F0] px-3.5 py-1.5 rounded-full border border-amber-200 text-amber-900 text-xs font-semibold tracking-wide shadow-sm">
              <Award className="w-4 h-4 text-amber-600" />
              <span>Dhaka's Leading Dermatologist-Approved Hub</span>
            </div>

            {/* Main Headline */}
            <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl font-extrabold text-teal-950 tracking-tight leading-[1.1]">
              Discover Authentic, <br />
              <span className="text-emerald-800 italic font-normal">Science-Backed</span> Skincare <br />
              Tailored For Your Skin Type.
            </h1>

            {/* Subheadline detailing pain points */}
            <p className="text-slate-600 text-sm md:text-base lg:text-lg leading-relaxed max-w-2xl font-light">
              Stop guessing which formula works. Shop 100% verified, top-selling serums, physical gel sunscreens, and ceramide creams specially formulated to resist Bangladesh’s hot, humid summer humidity. Enjoy <strong className="text-teal-950 font-semibold">100% Nationwide Cash on Delivery</strong> with physical verification before payment.
            </p>

            {/* CTA & Trust Badges Layout */}
            <div className="w-full sm:w-auto flex flex-col space-y-4">
              <div className="flex flex-col sm:flex-row gap-4">
                <a
                  href="#products-filtering-section"
                  className="bg-emerald-900 hover:bg-emerald-950 text-white text-center text-sm md:text-base font-bold py-4 px-8 rounded-xl shadow-lg shadow-emerald-950/15 transition-all duration-200 hover:-translate-y-0.5 flex items-center justify-center gap-2 group cursor-pointer"
                >
                  <span>Shop Top-Sellers Now</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </a>
                
                <a
                  href="#risk-reversal-section"
                  className="bg-white hover:bg-[#FAF6F0] text-teal-950 text-center text-sm md:text-base font-bold py-4 px-6 rounded-xl border border-stone-300 transition-all duration-200 flex items-center justify-center gap-2 shadow-sm"
                >
                  <Barcode className="w-4.5 h-4.5 text-emerald-700" />
                  <span>How to Verify Authenticity</span>
                </a>
              </div>

              {/* Badges Under CTA */}
              <div className="pt-2 flex flex-wrap gap-y-2 gap-x-4 md:gap-x-6 text-slate-500 font-medium text-[11px] md:text-xs">
                <span className="flex items-center gap-1 text-teal-900">
                  <Check className="w-4 h-4 text-emerald-600" /> 100% Authentic Products
                </span>
                <span className="flex items-center gap-1 text-teal-900">
                  <Check className="w-4 h-4 text-emerald-600" /> Scan Barcode to Verify
                </span>
                <span className="flex items-center gap-1 text-teal-900">
                  <Check className="w-4 h-4 text-emerald-600" /> Check in Front of Delivery Agent
                </span>
              </div>
            </div>

            {/* Mini Social Proof Stats */}
            <div className="pt-4 border-t border-stone-200/80 w-full flex items-center gap-6 md:gap-12 text-slate-500">
              <div>
                <span className="block font-serif text-2xl md:text-3xl font-extrabold text-teal-950">50K+</span>
                <span className="text-[11px] md:text-xs tracking-wider uppercase">Happy BD Customers</span>
              </div>
              <div className="w-px h-10 bg-stone-200" />
              <div>
                <span className="block font-serif text-2xl md:text-3xl font-extrabold text-teal-950">100%</span>
                <span className="text-[11px] md:text-xs tracking-wider uppercase">Genuine Quality Certified</span>
              </div>
              <div className="w-px h-10 bg-stone-200" />
              <div>
                <div className="flex items-center text-amber-500">
                  <span className="font-serif text-2xl md:text-3xl font-extrabold text-teal-950 mr-1">4.9</span>
                  <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                </div>
                <span className="text-[11px] md:text-xs tracking-wider uppercase">12,000+ Real Reviews</span>
              </div>
            </div>

          </div>

          {/* Right Side: High-res layered aesthetic mockup product image representation */}
          <div className="lg:col-span-5 relative flex justify-center">
            
            {/* Visual backdrop decorative ring */}
            <div className="absolute w-[80%] aspect-square rounded-full border border-amber-300/30 scale-110 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -z-10" />
            <div className="absolute w-[95%] aspect-square rounded-full border border-emerald-950/5 scale-125 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -z-10" />
            
            {/* Real Aesthetic Image */}
            <div className="relative bg-gradient-to-tr from-amber-50 to-teal-50/20 p-4 rounded-3xl border border-stone-200/60 shadow-2xl overflow-hidden max-w-[420px] w-full">
              
              <div className="aspect-[4/5] rounded-2xl overflow-hidden relative group">
                <img
                  src="https://images.unsplash.com/photo-1608248597481-496100c80836?q=80&w=800&auto=format&fit=crop"
                  alt="Premium Skincare Texture & Formulation Bottles"
                  className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
                  referrerPolicy="no-referrer"
                />
                
                {/* Embedded dynamic overlay tag inside picture */}
                <div className="absolute top-4 left-4 bg-teal-950/90 backdrop-blur-md text-[#FAF6F0] py-1.5 px-3 rounded-lg border border-teal-800 text-[10px] font-bold tracking-wider uppercase flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  Verified Lab Formulation
                </div>

                <div className="absolute bottom-4 right-4 bg-amber-500 text-teal-950 py-1 px-2.5 rounded text-[11px] font-bold uppercase shadow-md">
                  ৳100 OFF combo
                </div>
              </div>

              {/* Floating review preview widget on image border */}
              <div className="absolute -bottom-2 -left-4 md:-left-8 bg-white/95 backdrop-blur-sm p-4 rounded-2xl shadow-xl border border-stone-200/80 max-w-[240px] hidden sm:block">
                <div className="flex items-center gap-1 text-amber-500 mb-1">
                  {[...Array(5)].map((_, i) => <Star key={i} className="w-3.5 h-3.5 fill-current" />)}
                  <span className="text-[10px] text-teal-950 font-bold ml-1">5.0/5</span>
                </div>
                <p className="text-[11px] text-slate-600 leading-tight font-light italic">
                  "Perfect for oily skin in extreme humidity. Dhaka's heat doesn't melt this away!"
                </p>
                <span className="block mt-1 text-[9px] font-bold uppercase tracking-wider text-teal-950">
                  — Tasnim R., Banani
                </span>
              </div>

            </div>

          </div>

        </div>
      </section>

      {/* 6. TRUST REVERSAL & BANGLADESH TRANS-TRUST BANNER */}
      <section id="trust-reversal-banner" className="bg-emerald-950 text-[#FAF6F0] py-10 px-4 md:px-8 border-y border-teal-800/60">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
            
            <div className="flex gap-4 items-start">
              <div className="p-3.5 bg-teal-900/60 rounded-2xl border border-teal-800/80 text-emerald-400 shrink-0">
                <Barcode className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-serif text-lg font-bold text-amber-300 mb-1.5">
                  Instant Holographic Barcode Verification
                </h3>
                <p className="text-slate-300 text-xs md:text-sm leading-relaxed font-light">
                  Every product is tagged with an original brand seal. Open, look at the barcode, and scan with any smartphone during delivery to assure 100% genuine origin.
                </p>
              </div>
            </div>

            <div className="flex gap-4 items-start">
              <div className="p-3.5 bg-teal-900/60 rounded-2xl border border-teal-800/80 text-emerald-400 shrink-0">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-serif text-lg font-bold text-amber-300 mb-1.5">
                  Check Package Before Paying
                </h3>
                <p className="text-slate-300 text-xs md:text-sm leading-relaxed font-light">
                  Never risk buying fake skincare. Pay only after you touch, inspect, and verify the original packaging in front of our delivery executive.
                </p>
              </div>
            </div>

            <div className="flex gap-4 items-start">
              <div className="p-3.5 bg-teal-900/60 rounded-2xl border border-teal-800/80 text-emerald-400 shrink-0">
                <RotateCcw className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-serif text-lg font-bold text-amber-300 mb-1.5">
                  Hassle-Free Instant Spot Returns
                </h3>
                <p className="text-slate-300 text-xs md:text-sm leading-relaxed font-light">
                  Product match na korle instant return directly to the courier agent with absolutely zero hassle, zero questions asked, and zero return cost.
                </p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 7. QUICK INTERACTIVE SKIN DIAGNOSTIC / CONCERNS */}
      <section id="skincare-diagnostic" className="py-12 md:py-16 px-4 md:px-8 max-w-7xl mx-auto text-center">
        <h2 className="font-serif text-2xl md:text-3xl font-extrabold text-teal-950 mb-3">
          What is Your Main Skincare Goal?
        </h2>
        <p className="text-slate-500 text-sm max-w-xl mx-auto mb-8 font-light">
          Tap on your primary concern below to dynamically reveal the tailored, dermatologist-tested clinical routine that matches.
        </p>

        <div className="flex flex-wrap justify-center gap-3 md:gap-4 max-w-3xl mx-auto">
          {[
            { id: "all", label: "Show All Products", icon: Sparkles },
            { id: "Acne Control", label: "Control Acne & Clear Pores", icon: ShieldCheck },
            { id: "Deep Hydration", label: "Deep Hydration & Dry Patch Relief", icon: Check },
            { id: "Melasma & Dark Spots", label: "Fade Dark Spots & Dullness", icon: Award },
          ].map((concern) => {
            const Icon = concern.icon;
            const isActive = concern.id === "all" ? !skinConcernPreset : skinConcernPreset === concern.id;
            return (
              <button
                key={concern.id}
                onClick={() => handleConcernPreset(concern.id === "all" ? "all" : concern.id)}
                className={`flex items-center gap-2 px-5 py-3 rounded-xl border text-xs font-bold transition-all ${
                  isActive 
                    ? "bg-teal-950 border-teal-950 text-[#FAF6F0] shadow-md shadow-teal-950/15 scale-102"
                    : "bg-white border-stone-200 text-slate-700 hover:border-slate-300"
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? "text-amber-300" : "text-emerald-700"}`} />
                <span>{concern.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 8. CORE ENGINE: DYNAMIC FILTERS & CATEGORIZATION */}
      <section id="products-filtering-section" className="scroll-mt-24 bg-[#FAF6F0] py-12 md:py-16 px-4 md:px-8 border-y border-stone-200/50">
        <div className="max-w-7xl mx-auto">
          
          <div className="text-center max-w-3xl mx-auto mb-10">
            <span className="font-mono text-xs uppercase tracking-wider text-emerald-800 font-bold block mb-2">
              Clinically Formulated
            </span>
            <h2 className="font-serif text-3xl md:text-4xl font-extrabold text-teal-950 tracking-tight">
              Science-Backed Best Sellers
            </h2>
            <p className="text-slate-600 text-sm mt-3 font-light">
              Filter by Product Category, Skin Type, or Active Ingredient. Our Javascript engine instantly sorts the perfect clinical solutions for your skin concerns.
            </p>
          </div>

          {/* Interactive Filter Angle Selector */}
          <div className="flex flex-col md:flex-row items-center justify-center gap-4 mb-8 bg-white p-2 rounded-2xl border border-stone-200/80 max-w-4xl mx-auto">
            <span className="text-xs font-bold text-teal-950/60 uppercase tracking-wider px-3">
              Filter Angle:
            </span>
            <div className="flex flex-wrap gap-1.5 w-full md:w-auto">
              {[
                { type: "all", label: "View All Products" },
                { type: "category", label: "Browse by Category" },
                { type: "skinType", label: "Browse by Skin Type" },
                { type: "activeIngredient", label: "Browse by Active Ingredient" },
              ].map((filterTab) => (
                <button
                  key={filterTab.type}
                  onClick={() => {
                    setActiveFilterType(filterTab.type as any);
                    setActiveFilterValue("All");
                    setSkinConcernPreset(null); // Clear specific concern highlight
                  }}
                  className={`flex-1 md:flex-initial text-xs font-semibold px-4 py-2.5 rounded-xl transition-all ${
                    activeFilterType === filterTab.type
                      ? "bg-teal-905 bg-teal-900 text-white shadow-sm"
                      : "bg-transparent text-slate-600 hover:text-teal-950 hover:bg-stone-50"
                  }`}
                >
                  {filterTab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Sub-tags Pill Container based on Selected Filter Angle */}
          <div className="flex flex-wrap justify-center gap-2 max-w-4xl mx-auto mb-12">
            
            {/* Show "All" Tag */}
            <button
              onClick={() => {
                setActiveFilterValue("All");
                setSkinConcernPreset(null);
              }}
              className={`text-xs px-4 py-2 rounded-full border transition-all ${
                activeFilterValue === "All"
                  ? "bg-emerald-900 border-emerald-900 text-white font-bold"
                  : "bg-white border-stone-200 text-slate-600 hover:border-stone-300"
              }`}
            >
              Show All ({products.length})
            </button>

            {/* Dynamic list depending on Selected Filter Angle */}
            {activeFilterType === "category" && (
              <>
                {["Sunscreen", "Active Serum", "Night Cream"].map((val) => (
                  <button
                    key={val}
                    onClick={() => setActiveFilterValue(val)}
                    className={`text-xs px-4 py-2 rounded-full border transition-all ${
                      activeFilterValue === val
                        ? "bg-emerald-900 border-emerald-900 text-white font-bold"
                        : "bg-white border-stone-200 text-slate-600 hover:border-stone-300"
                    }`}
                  >
                    {val}
                  </button>
                ))}
              </>
            )}

            {activeFilterType === "skinType" && (
              <>
                {["Oily/Acne-Prone Skin", "Dry/Dehydrated Skin", "Dull/Pigmented Skin"].map((val) => (
                  <button
                    key={val}
                    onClick={() => setActiveFilterValue(val)}
                    className={`text-xs px-4 py-2 rounded-full border transition-all ${
                      activeFilterValue === val
                        ? "bg-emerald-900 border-emerald-900 text-white font-bold"
                        : "bg-white border-stone-200 text-slate-600 hover:border-stone-300"
                    }`}
                  >
                    {val === "Oily/Acne-Prone Skin" ? "Oily / Acne-Prone (তৈলাক্ত ও ব্রণপ্রবণ)" : val === "Dry/Dehydrated Skin" ? "Dry / Dehydrated (শুষ্ক ত্বক)" : "Dull / Pigmented (কালচে ও অনুজ্জ্বল ত্বক)"}
                  </button>
                ))}
              </>
            )}

            {activeFilterType === "activeIngredient" && (
              <>
                {[
                  "Niacinamide (Brightening)", 
                  "Salicylic Acid (Acne Control)", 
                  "Hyaluronic Acid (Hydration)", 
                  "Vitamin C"
                ].map((val) => (
                  <button
                    key={val}
                    onClick={() => setActiveFilterValue(val)}
                    className={`text-xs px-4 py-2 rounded-full border transition-all ${
                      activeFilterValue === val
                        ? "bg-emerald-900 border-emerald-900 text-white font-bold"
                        : "bg-white border-stone-200 text-slate-600 hover:border-stone-300"
                    }`}
                  >
                    {val}
                  </button>
                ))}
              </>
            )}

          </div>

          {/* 9. PRODUCT GRID SYSTEM */}
          <div id="product-grid" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <AnimatePresence mode="popLayout">
              {filteredProducts.map((product) => {
                const isFavorite = favorites.includes(product.id);
                return (
                  <motion.div
                    key={product.id}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.3 }}
                    className="bg-white rounded-2xl border border-stone-200/80 overflow-hidden shadow-sm hover:shadow-xl hover:border-stone-300 transition-all duration-300 group flex flex-col h-full"
                  >
                    
                    {/* Image Box */}
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-stone-100 shrink-0">
                      
                      {/* Badge Pill overlay */}
                      <span className="absolute top-3.5 left-3.5 z-10 bg-emerald-950 text-[#FAF6F0] text-[10px] font-bold py-1 px-2.5 rounded-md tracking-wider uppercase border border-teal-800">
                        {product.badge}
                      </span>

                      {/* Favorite Button Overlay */}
                      <button
                        onClick={(e) => toggleFavorite(product.id, e)}
                        className="absolute top-3.5 right-3.5 z-10 p-2 rounded-full bg-white/90 backdrop-blur-sm shadow hover:bg-white text-slate-400 hover:text-rose-500 transition-all border border-stone-200/40"
                      >
                        <Heart className={`w-4 h-4 transition-colors ${isFavorite ? "fill-rose-500 text-rose-500" : ""}`} />
                      </button>

                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                        referrerPolicy="no-referrer"
                        onClick={() => setSelectedProduct(product)}
                      />

                      {/* Rapid Interactive Hover Detail Panel */}
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-teal-950/80 to-transparent p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center">
                        <button
                          onClick={() => setSelectedProduct(product)}
                          className="bg-white/95 backdrop-blur-sm text-teal-950 font-bold text-xs py-2 px-4 rounded-xl shadow-md border border-stone-200 hover:bg-white transition-all scale-95 group-hover:scale-100 duration-300"
                        >
                          Quick Formulas & Ingredients
                        </button>
                      </div>

                    </div>

                    {/* Card Content details */}
                    <div className="p-5 flex flex-col flex-grow">
                      
                      {/* Brand & Category row */}
                      <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                        <span>{product.brand}</span>
                        <span className="text-emerald-800">{product.category}</span>
                      </div>

                      {/* Product Name */}
                      <h3 
                        onClick={() => setSelectedProduct(product)}
                        className="font-serif text-base font-extrabold text-teal-950 hover:text-emerald-800 transition-colors line-clamp-2 leading-snug h-12 cursor-pointer mb-2"
                      >
                        {product.name}
                      </h3>

                      {/* Five-Star Ratings row */}
                      <div className="flex items-center gap-1 mb-3">
                        <div className="flex text-amber-500">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className="w-3.5 h-3.5 fill-current" />
                          ))}
                        </div>
                        <span className="text-[11px] font-bold text-slate-500">
                          {product.rating} ({product.reviewsCount} reviews)
                        </span>
                      </div>

                      {/* Dynamic Ingredients tags */}
                      <div className="flex flex-wrap gap-1.5 mb-3">
                        {product.activeIngredients.map((ing, i) => (
                          <span key={i} className="bg-emerald-50 text-emerald-900 border border-emerald-100 text-[10px] font-bold px-2 py-0.5 rounded">
                            {ing}
                          </span>
                        ))}
                      </div>

                      {/* Bangladesh Humid-specific micro warning badge (TRUST METRIC) */}
                      <p className="bg-amber-50/50 text-amber-900 border border-amber-100/40 text-[10px] p-2 rounded-lg leading-relaxed mb-4 flex items-start gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                        <span><strong>Perfect for BD:</strong> {product.humidityNote}</span>
                      </p>

                      {/* Bottom Price & Call to Actions */}
                      <div className="mt-auto pt-4 border-t border-stone-100">
                        <div className="flex items-baseline gap-2 mb-4">
                          <span className="font-mono text-xl font-black text-teal-950">৳{product.price.toLocaleString("en-IN")}</span>
                          <span className="font-mono text-xs text-slate-400 line-through">৳{product.originalPrice.toLocaleString("en-IN")}</span>
                          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                            Save ৳{product.originalPrice - product.price}
                          </span>
                        </div>

                        {/* Interactive Buttons */}
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            onClick={() => setSelectedProduct(product)}
                            className="bg-stone-50 hover:bg-stone-100 text-slate-700 font-bold text-xs py-3 px-3 rounded-xl border border-stone-200 transition-all flex items-center justify-center gap-1"
                          >
                            <span>Formula Details</span>
                          </button>
                          
                          <button
                            onClick={() => {
                              addToCart(product, 1);
                              setIsCartOpen(true);
                            }}
                            className="bg-emerald-900 hover:bg-emerald-950 text-white font-bold text-xs py-3 px-3 rounded-xl transition-all shadow shadow-emerald-950/10 flex items-center justify-center gap-1"
                          >
                            <ShoppingBag className="w-3.5 h-3.5" />
                            <span>Buy Now COD</span>
                          </button>
                        </div>
                      </div>

                    </div>

                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {filteredProducts.length === 0 && (
            <div className="text-center py-16 bg-white rounded-3xl border border-stone-200/60 p-8 max-w-xl mx-auto">
              <Search className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <h3 className="font-serif text-lg font-bold text-teal-950 mb-1">
                No matching formulations found
              </h3>
              <p className="text-slate-500 text-sm mb-6">
                We couldn't find any products matching "{searchQuery}" under the selected filter criteria. Try clicking "Show All Products" or clear the search.
              </p>
              <button
                onClick={() => {
                  setSearchQuery("");
                  setActiveFilterType("all");
                  setActiveFilterValue("All");
                  setSkinConcernPreset(null);
                }}
                className="bg-teal-950 text-white font-bold text-xs py-2.5 px-5 rounded-xl hover:bg-teal-900 transition-all"
              >
                Clear Search & Filters
              </button>
            </div>
          )}

        </div>
      </section>

      {/* 10. PRODUCT DETAILED VIEW MODAL (QUICK VIEW ENGINE) */}
      <AnimatePresence>
        {selectedProduct && (
          <motion.div
            id="quick-view-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto"
            onClick={() => setSelectedProduct(null)}
          >
            <motion.div
              id="quick-view-modal-content"
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto border border-stone-200/80 shadow-2xl relative"
              onClick={(e) => e.stopPropagation()}
            >
              
              {/* Close Button */}
              <button
                onClick={() => setSelectedProduct(null)}
                className="absolute top-4 right-4 z-10 p-2 rounded-full bg-stone-100 hover:bg-stone-200 text-slate-500 hover:text-slate-800 transition-colors"
                title="Close Modal"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Grid content */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 md:p-8">
                
                {/* Product Image and Highlights */}
                <div>
                  <div className="aspect-square bg-stone-100 rounded-xl overflow-hidden mb-4 border border-stone-200/30">
                    <img
                      src={selectedProduct.image}
                      alt={selectedProduct.name}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  
                  {/* BD Weather suitability warning */}
                  <div className="bg-amber-50 text-amber-900 p-3.5 rounded-xl border border-amber-100/50">
                    <h4 className="text-xs font-bold uppercase tracking-wider mb-1 flex items-center gap-1.5 text-amber-900">
                      <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                      Dhaka Summer Compatibility
                    </h4>
                    <p className="text-[11px] leading-relaxed text-amber-800">
                      {selectedProduct.humidityNote}
                    </p>
                  </div>
                </div>

                {/* Right Product Copy details */}
                <div className="flex flex-col">
                  
                  {/* Brand & Badge Row */}
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs font-bold uppercase tracking-widest text-slate-400">
                      {selectedProduct.brand}
                    </span>
                    <span className="bg-emerald-100 text-emerald-900 text-[10px] font-bold py-0.5 px-2 rounded-full uppercase">
                      {selectedProduct.badge}
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="font-serif text-xl md:text-2xl font-extrabold text-teal-950 tracking-tight leading-tight mb-2">
                    {selectedProduct.name}
                  </h3>

                  {/* Reviews rating */}
                  <div className="flex items-center gap-1.5 mb-4">
                    <div className="flex text-amber-500">
                      {[...Array(5)].map((_, i) => <Star key={i} className="w-3.5 h-3.5 fill-current" />)}
                    </div>
                    <span className="text-xs text-slate-500 font-bold">
                      {selectedProduct.rating} ({selectedProduct.reviewsCount} verified reviews)
                    </span>
                  </div>

                  {/* Pricing */}
                  <div className="flex items-baseline gap-2.5 mb-4 bg-stone-50 p-3 rounded-xl border border-stone-200/40">
                    <span className="text-2xl font-mono font-black text-teal-950">
                      ৳{selectedProduct.price.toLocaleString("en-IN")}
                    </span>
                    <span className="text-sm font-mono text-slate-400 line-through">
                      ৳{selectedProduct.originalPrice.toLocaleString("en-IN")}
                    </span>
                    <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                      Save ৳{selectedProduct.originalPrice - selectedProduct.price}
                    </span>
                  </div>

                  {/* Short Description */}
                  <p className="text-slate-600 text-xs md:text-sm leading-relaxed mb-4">
                    {selectedProduct.description}
                  </p>

                  {/* Tabs / Bullet benefits */}
                  <div className="mb-4">
                    <h4 className="text-xs font-bold uppercase text-teal-950 mb-2 tracking-wider">
                      Core Skin Benefits:
                    </h4>
                    <ul className="space-y-1.5 text-slate-600 text-xs font-light">
                      {selectedProduct.benefits.map((b, idx) => (
                        <li key={idx} className="flex items-start gap-1.5">
                          <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Active Ingredient display */}
                  <div className="mb-4">
                    <span className="text-xs font-bold text-teal-950 uppercase tracking-wider block mb-1">
                      Main Active Ingredients:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedProduct.activeIngredients.map((ing, i) => (
                        <span key={i} className="bg-stone-100 text-teal-900 text-xs font-semibold px-2.5 py-1 rounded-lg border border-stone-200/50">
                          {ing}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* How To Use */}
                  <div className="mb-6 bg-emerald-50/50 p-3 rounded-xl border border-emerald-100/30">
                    <h4 className="text-xs font-bold uppercase text-emerald-950 mb-1 tracking-wider">
                      Application Directions:
                    </h4>
                    <p className="text-[11px] leading-relaxed text-emerald-900 font-light">
                      {selectedProduct.howToUse}
                    </p>
                  </div>

                  {/* Immediate Add to Cart CTA */}
                  <button
                    onClick={() => {
                      addToCart(selectedProduct, 1);
                      setSelectedProduct(null);
                      setIsCartOpen(true);
                    }}
                    className="w-full bg-emerald-900 hover:bg-emerald-950 text-[#FAF6F0] font-bold text-sm py-4 px-6 rounded-xl transition-all shadow-lg shadow-emerald-950/10 flex items-center justify-center gap-2"
                  >
                    <ShoppingBag className="w-4.5 h-4.5" />
                    <span>Add formulation to cart & checkout</span>
                  </button>

                </div>

              </div>

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 11. DOCKABLE SHOPPING CART DRAWER PANEL */}
      <AnimatePresence>
        {isCartOpen && (
          <motion.div
            id="cart-drawer-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex justify-end"
            onClick={() => setIsCartOpen(false)}
          >
            <motion.div
              id="cart-drawer-content"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="bg-white w-full max-w-md h-full shadow-2xl flex flex-col border-l border-stone-200"
              onClick={(e) => e.stopPropagation()}
            >
              
              {/* Cart Header */}
              <div className="p-5 border-b border-stone-200 flex items-center justify-between bg-stone-50 shrink-0">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="w-5 h-5 text-teal-950" />
                  <h3 className="font-serif text-lg font-bold text-teal-950">
                    Your Selection Basket ({totalCartItems})
                  </h3>
                </div>
                
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="p-2 rounded-full hover:bg-stone-200 text-slate-500 hover:text-slate-800 transition-colors"
                  title="Close Cart"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Special Offer Alert Banner in Cart */}
              <div className="bg-amber-50 text-amber-900 py-2.5 px-5 text-xs font-semibold border-b border-amber-200/50 flex items-center gap-2 shrink-0">
                <Sparkles className="w-4 h-4 text-amber-600 animate-pulse shrink-0" />
                <span>
                  {totalCartItems >= 2 
                    ? "🎉 Congratulations! You unlocked ৳100 Combo Discount." 
                    : "Add any 1 more product to unlock your ৳100 Combo Discount!"}
                </span>
              </div>

              {/* Cart Item List */}
              <div className="flex-grow overflow-y-auto p-5 space-y-4">
                {cart.length === 0 ? (
                  <div className="text-center py-20">
                    <ShoppingBag className="w-16 h-16 text-slate-200 mx-auto mb-4" />
                    <h4 className="font-serif text-base font-bold text-teal-950 mb-1">
                      Your selection basket is empty
                    </h4>
                    <p className="text-slate-400 text-xs mb-6 max-w-[240px] mx-auto">
                      Explore our top formulations and choose what’s best for your skin type.
                    </p>
                    <button
                      onClick={() => setIsCartOpen(false)}
                      className="bg-teal-950 text-white font-bold text-xs py-2.5 px-5 rounded-xl hover:bg-teal-900 transition-all"
                    >
                      Start Shopping
                    </button>
                  </div>
                ) : (
                  cart.map((item) => (
                    <div 
                      key={item.product.id}
                      className="flex gap-3 bg-stone-50/50 p-3.5 rounded-xl border border-stone-200/40 relative group"
                    >
                      {/* Product Mini Image */}
                      <div className="w-16 h-16 bg-stone-100 rounded-lg overflow-hidden shrink-0 border border-stone-200/20">
                        <img 
                          src={item.product.image} 
                          alt={item.product.name} 
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      </div>

                      {/* Content details */}
                      <div className="flex-grow min-w-0">
                        <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400">
                          {item.product.brand}
                        </span>
                        <h4 className="font-serif text-xs font-bold text-teal-950 line-clamp-1 mb-1">
                          {item.product.name}
                        </h4>
                        
                        {/* Price Tag info */}
                        <div className="flex items-center gap-2 mb-2">
                          <span className="font-mono text-xs font-bold text-teal-950">
                            ৳{item.product.price.toLocaleString("en-IN")}
                          </span>
                          <span className="font-mono text-[10px] text-slate-400 line-through">
                            ৳{item.product.originalPrice.toLocaleString("en-IN")}
                          </span>
                        </div>

                        {/* Quantity controls */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center bg-white border border-stone-200 rounded-lg">
                            <button
                              onClick={() => updateCartQuantity(item.product.id, -1)}
                              className="p-1 px-2 hover:bg-stone-100 text-slate-500 transition-all text-xs"
                              title="Decrease quantity"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="font-mono text-xs px-2.5 font-bold text-teal-950">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateCartQuantity(item.product.id, 1)}
                              className="p-1 px-2 hover:bg-stone-100 text-slate-500 transition-all text-xs"
                              title="Increase quantity"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <button
                            onClick={() => removeFromCart(item.product.id)}
                            className="text-[10px] font-bold text-slate-400 hover:text-red-600 transition-colors"
                          >
                            Remove
                          </button>
                        </div>

                      </div>

                    </div>
                  ))
                )}
              </div>

              {/* Cart Footer Price panel & CTA */}
              {cart.length > 0 && (
                <div className="p-5 border-t border-stone-200 bg-stone-50 shrink-0">
                  <div className="space-y-2 mb-4">
                    
                    <div className="flex justify-between text-xs text-slate-500">
                      <span>Subtotal (আইটেমের দাম)</span>
                      <span className="font-mono font-semibold">৳{cartSubtotal.toLocaleString("en-IN")}</span>
                    </div>

                    {cartDiscount > 0 && (
                      <div className="flex justify-between text-xs text-emerald-800 font-bold">
                        <span>Combo Discount (কম্বো অফার ডিসকাউন্ট)</span>
                        <span className="font-mono">-৳{cartDiscount}</span>
                      </div>
                    )}

                    <div className="flex justify-between text-xs text-slate-500 items-center">
                      <div className="flex items-center gap-1">
                        <span>Shipping Fee (ডেলিভারি চার্জ)</span>
                        <span className="text-[10px] bg-stone-200 text-stone-700 px-1.5 py-0.5 rounded font-mono uppercase">
                          {formData.area === "inside" ? "Dhaka" : "Outside"}
                        </span>
                      </div>
                      <span className="font-mono font-semibold">৳{shippingFee}</span>
                    </div>

                    <div className="h-px bg-stone-200/80 my-1" />

                    <div className="flex justify-between text-base font-bold text-teal-950">
                      <span>Grand Total (সর্বমোট বিল)</span>
                      <span className="font-mono text-lg text-emerald-950">৳{cartTotal.toLocaleString("en-IN")}</span>
                    </div>

                  </div>

                  {/* Immediate Trigger Secure Checkout Button */}
                  <button
                    onClick={() => {
                      setIsCartOpen(false);
                      setIsCheckoutOpen(true);
                      setCheckoutStep("form");
                    }}
                    className="w-full bg-emerald-900 hover:bg-emerald-950 text-white font-bold py-4 px-6 rounded-xl transition-all shadow-lg shadow-emerald-950/15 flex items-center justify-center gap-2 hover:-translate-y-0.5"
                  >
                    <Lock className="w-4 h-4 text-emerald-300" />
                    <span>Proceed to 1-Click COD Checkout</span>
                  </button>

                  <p className="text-center text-[10px] text-slate-400 mt-2.5 font-light">
                    🔒 SSL Secure Verification • Live package checking supported
                  </p>
                </div>
              )}

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 12. FAST CHECKOUT POPUP FORM / MODAL */}
      <AnimatePresence>
        {isCheckoutOpen && (
          <motion.div
            id="checkout-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto"
            onClick={() => setIsCheckoutOpen(false)}
          >
            <motion.div
              id="checkout-modal-content"
              initial={{ opacity: 0, scale: 0.95, y: 25 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 25 }}
              className="bg-white rounded-2xl max-w-2xl w-full border border-stone-200/80 shadow-2xl overflow-hidden relative max-h-[90vh] flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              
              {/* Close Button */}
              <button
                onClick={() => setIsCheckoutOpen(false)}
                className="absolute top-4 right-4 z-10 p-2 rounded-full bg-stone-100 hover:bg-stone-200 text-slate-500 hover:text-slate-800 transition-colors"
                title="Close Checkout"
              >
                <X className="w-5 h-5" />
              </button>

              {checkoutStep === "form" ? (
                // STEP A: CODES OF CHECKOUT FORM
                <form onSubmit={handleCheckoutSubmit} className="flex flex-col h-full overflow-y-auto">
                  
                  {/* Header Banner */}
                  <div className="bg-emerald-950 text-white p-6 md:p-8 shrink-0">
                    <span className="font-mono text-[9px] font-bold text-amber-300 tracking-wider uppercase block mb-1">
                      1-Step Order System
                    </span>
                    <h3 className="font-serif text-xl md:text-2xl font-extrabold tracking-tight">
                      Express Cash on Delivery
                    </h3>
                    <p className="text-slate-300 text-xs mt-1 leading-relaxed">
                      Please fill out your active delivery details below. No pre-payment or advance bKash/Nagad cash is ever required!
                    </p>
                  </div>

                  <div className="p-6 md:p-8 space-y-6 flex-grow">
                    
                    {/* Error Alerts if any */}
                    {(formErrors.name || formErrors.phone || formErrors.address) && (
                      <div className="bg-rose-50 text-rose-900 text-xs p-3 rounded-xl border border-rose-100 flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-bold">ফর্ম পূরণ সঠিক হয়নি (Form incomplete):</p>
                          <ul className="list-disc pl-4 space-y-0.5 mt-1 text-rose-800 font-light">
                            {formErrors.name && <li>{formErrors.name}</li>}
                            {formErrors.phone && <li>{formErrors.phone}</li>}
                            {formErrors.address && <li>{formErrors.address}</li>}
                          </ul>
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      
                      {/* Left: Input fields */}
                      <div className="space-y-4">
                        
                        <div>
                          <label className="block text-xs font-bold text-teal-950 uppercase mb-1.5 tracking-wider">
                            আপনার সম্পূর্ণ নাম (Full Name) <span className="text-rose-500">*</span>
                          </label>
                          <input
                            type="text"
                            placeholder="যেমন: মেহজাবিন চৌধুরী"
                            value={formData.name}
                            onChange={(e) => {
                              setFormData({ ...formData, name: e.target.value });
                              setFormErrors({ ...formErrors, name: "" });
                            }}
                            className={`w-full bg-stone-50 border p-3 rounded-xl text-sm focus:bg-white focus:outline-none transition-all ${
                              formErrors.name ? "border-rose-400 focus:border-rose-500" : "border-stone-200 focus:border-teal-900"
                            }`}
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-teal-950 uppercase mb-1.5 tracking-wider">
                            সচল মোবাইল নম্বর (Active Phone Number) <span className="text-rose-500">*</span>
                          </label>
                          <div className="relative">
                            <input
                              type="tel"
                              placeholder="যেমন: 01712345678"
                              value={formData.phone}
                              onChange={(e) => {
                                setFormData({ ...formData, phone: e.target.value });
                                setFormErrors({ ...formErrors, phone: "" });
                              }}
                              className={`w-full bg-stone-50 border p-3 rounded-xl text-sm focus:bg-white focus:outline-none transition-all ${
                                formErrors.phone ? "border-rose-400 focus:border-rose-500" : "border-stone-200 focus:border-teal-900"
                              }`}
                            />
                            <Phone className="w-4 h-4 absolute right-3.5 top-3.5 text-slate-400 pointer-events-none" />
                          </div>
                          <span className="text-[10px] text-slate-400 block mt-1 leading-normal font-light">
                            ডেলিভারির সময় কুরিয়ার প্রতিনিধি এই নম্বরে কল করবেন।
                          </span>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-teal-950 uppercase mb-1.5 tracking-wider">
                            ডেলিভারি এরিয়া (Delivery Location) <span className="text-rose-500">*</span>
                          </label>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => setFormData({ ...formData, area: "inside" })}
                              className={`py-2.5 px-4 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                                formData.area === "inside"
                                  ? "bg-emerald-900/10 border-emerald-900 text-emerald-900"
                                  : "bg-white border-stone-200 text-slate-600 hover:border-stone-300"
                              }`}
                            >
                              <MapPin className="w-3.5 h-3.5" />
                              <span>Inside Dhaka (৳60)</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => setFormData({ ...formData, area: "outside" })}
                              className={`py-2.5 px-4 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                                formData.area === "outside"
                                  ? "bg-emerald-900/10 border-emerald-900 text-emerald-900"
                                  : "bg-white border-stone-200 text-slate-600 hover:border-stone-300"
                              }`}
                            >
                              <MapPin className="w-3.5 h-3.5" />
                              <span>Outside Dhaka (৳120)</span>
                            </button>
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-teal-950 uppercase mb-1.5 tracking-wider">
                            বিস্তারিত ঠিকানা (Detailed Delivery Address) <span className="text-rose-500">*</span>
                          </label>
                          <textarea
                            rows={3}
                            placeholder="যেমন: বাড়ি নম্বর, রোড নম্বর, ফ্ল্যাট নম্বর, এলাকা, জেলা"
                            value={formData.address}
                            onChange={(e) => {
                              setFormData({ ...formData, address: e.target.value });
                              setFormErrors({ ...formErrors, address: "" });
                            }}
                            className={`w-full bg-stone-50 border p-3 rounded-xl text-sm focus:bg-white focus:outline-none transition-all resize-none ${
                              formErrors.address ? "border-rose-400 focus:border-rose-500" : "border-stone-200 focus:border-teal-900"
                            }`}
                          ></textarea>
                        </div>

                      </div>

                      {/* Right: Quick Order summary */}
                      <div className="bg-[#FAF6F0] p-5 rounded-2xl border border-stone-200 flex flex-col justify-between">
                        <div>
                          <h4 className="font-serif text-sm font-bold text-teal-950 pb-2 border-b border-stone-200 mb-3">
                            Order Summary (অর্ডার রিভিউ)
                          </h4>
                          
                          <div className="space-y-3 max-h-48 overflow-y-auto pr-1">
                            {cart.map((item) => (
                              <div key={item.product.id} className="flex gap-2.5 items-center justify-between">
                                <div className="flex gap-2 items-center min-w-0">
                                  <div className="w-10 h-10 rounded bg-stone-200 overflow-hidden border border-stone-200/50 shrink-0">
                                    <img 
                                      src={item.product.image} 
                                      alt={item.product.name} 
                                      className="w-full h-full object-cover" 
                                      referrerPolicy="no-referrer"
                                    />
                                  </div>
                                  <div className="min-w-0">
                                    <h5 className="text-xs font-bold text-teal-950 line-clamp-1">
                                      {item.product.name}
                                    </h5>
                                    <span className="text-[10px] text-slate-500">
                                      ৳{item.product.price} × {item.quantity}
                                    </span>
                                  </div>
                                </div>
                                <span className="font-mono text-xs font-bold text-teal-950">
                                  ৳{(item.product.price * item.quantity).toLocaleString("en-IN")}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Calculated pricing block */}
                        <div className="pt-4 border-t border-stone-200/80 mt-4 space-y-2 text-xs text-slate-600">
                          
                          <div className="flex justify-between">
                            <span>Subtotal (দাম)</span>
                            <span className="font-mono font-medium">৳{cartSubtotal.toLocaleString("en-IN")}</span>
                          </div>

                          {cartDiscount > 0 && (
                            <div className="flex justify-between text-emerald-800 font-bold">
                              <span>Combo Discount (ডিসকাউন্ট)</span>
                              <span className="font-mono">-৳{cartDiscount}</span>
                            </div>
                          )}

                          <div className="flex justify-between">
                            <span>Delivery Fee (ডেলিভারি চার্জ)</span>
                            <span className="font-mono font-medium">৳{shippingFee}</span>
                          </div>

                          <div className="h-px bg-stone-200/60 my-1" />

                          <div className="flex justify-between text-sm font-bold text-teal-950">
                            <span>Grand Total (সর্বমোট)</span>
                            <span className="font-mono text-base text-emerald-950">
                              ৳{cartTotal.toLocaleString("en-IN")}
                            </span>
                          </div>

                        </div>

                      </div>

                    </div>

                    {/* Instant verification security disclaimer */}
                    <div className="bg-emerald-50 text-emerald-950 p-4 rounded-xl border border-emerald-100 flex gap-3 items-start">
                      <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                      <div className="text-xs font-light leading-relaxed">
                        <span className="font-bold text-emerald-950">100% Risk-Free Guarantee:</span> ডেলিভারি ম্যান যখন আপনার কাছে পৌঁছাবে, আপনি পার্সেল খুলে যাচাই করবেন, প্রয়োজন মনে হলে সিকিউরিটি সিল স্ক্যান করবেন। আপনার পছন্দ হলেই কেবল মূল্য পরিশোধ করবেন। কোনো অগ্রিম ফি লাগবে না!
                      </div>
                    </div>

                  </div>

                  {/* Submission CTA footer */}
                  <div className="p-6 bg-stone-50 border-t border-stone-200 shrink-0 flex flex-col sm:flex-row justify-between items-center gap-4">
                    <button
                      type="button"
                      onClick={() => {
                        setIsCheckoutOpen(false);
                        setIsCartOpen(true);
                      }}
                      className="text-xs font-bold text-slate-500 hover:text-slate-800 py-2 px-3 hover:bg-stone-100 rounded-lg transition-all"
                    >
                      ← Back to Basket
                    </button>

                    <button
                      type="submit"
                      className="w-full sm:w-auto bg-emerald-900 hover:bg-emerald-950 text-[#FAF6F0] font-bold text-sm py-4 px-10 rounded-xl transition-all shadow-lg shadow-emerald-950/20 hover:-translate-y-0.5 flex items-center justify-center gap-2"
                    >
                      <Lock className="w-4 h-4 text-emerald-300" />
                      <span>Confirm Order - Cash on Delivery (৳{cartTotal.toLocaleString("en-IN")})</span>
                    </button>
                  </div>

                </form>
              ) : (
                // STEP B: DETAILED SUCCESS INVOICE RECEIPT WITH REAL-TIME SHIPMENT TRACKER
                <div className="p-6 md:p-8 space-y-6 overflow-y-auto flex-grow flex flex-col">
                  
                  {/* Success Header */}
                  <div className="text-center space-y-2 py-4">
                    <div className="w-16 h-16 bg-emerald-100 border border-emerald-200 text-emerald-700 rounded-full flex items-center justify-center mx-auto shadow-sm">
                      <Check className="w-8 h-8 stroke-[3]" />
                    </div>
                    <h3 className="font-serif text-2xl font-extrabold text-teal-950">
                      আপনার অর্ডারটি নিশ্চিত হয়েছে!
                    </h3>
                    <p className="text-xs text-slate-500 max-w-sm mx-auto font-light">
                      Thank you, <strong className="font-bold text-slate-700">{placedOrder?.customer.name}</strong>. Your premium skincare routine is prepared. Below is your official invoice and real-time shipment progress tracker.
                    </p>
                  </div>

                  {/* REAL-TIME SIMULATED TRACKING TIMELINE */}
                  <div className="bg-stone-50 p-5 rounded-2xl border border-stone-200/80">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-teal-950 flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
                        Live Package Tracking (রিয়েল-টাইম ট্র্যাকিং)
                      </h4>
                      <span className="font-mono text-[10px] font-bold text-slate-400">
                        Updates automatically
                      </span>
                    </div>

                    {/* Timeline Tracker */}
                    <div className="grid grid-cols-4 gap-2 relative pt-2">
                      {/* Gray track behind */}
                      <div className="absolute top-5 left-[12%] right-[12%] h-[3px] bg-stone-200 -z-10" />
                      
                      {/* Highlighted track */}
                      <div 
                        className="absolute top-5 left-[12%] h-[3px] bg-emerald-600 -z-10 transition-all duration-1000" 
                        style={{ width: `${(trackingStep / 3) * 76}%` }}
                      />

                      {[
                        { step: 0, title: "Processing", desc: "অর্ডার যাচাই করা হচ্ছে", time: "Just now" },
                        { step: 1, title: "Dispatched", desc: "প্যাকেজ পাঠানো হয়েছে", time: "In progress" },
                        { step: 2, title: "Out for Delivery", desc: "ডেলিভারি ম্যানের কাছে", time: "Scheduled" },
                        { step: 3, title: "Delivered", desc: "সফলভাবে সম্পন্ন", time: "Pending" }
                      ].map((track) => {
                        const isDone = trackingStep >= track.step;
                        const isCurrent = trackingStep === track.step;
                        return (
                          <div key={track.step} className="text-center flex flex-col items-center">
                            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border transition-all ${
                              isDone 
                                ? "bg-emerald-600 border-emerald-600 text-white shadow-md"
                                : "bg-white border-stone-200 text-slate-400"
                            } ${isCurrent ? "ring-4 ring-emerald-100" : ""}`}>
                              {isDone ? <Check className="w-4.5 h-4.5 stroke-[3]" /> : track.step + 1}
                            </div>
                            <span className={`block text-[10px] font-bold mt-2 ${isDone ? "text-teal-950" : "text-slate-400"}`}>
                              {track.title}
                            </span>
                            <span className="block text-[8px] text-slate-400 leading-tight">
                              {track.desc}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    {/* Simulation Notification hint */}
                    <div className="mt-4 text-center bg-stone-100 p-2 rounded-xl text-[10px] text-slate-500 font-light italic">
                      💡 Tip: For demonstration purposes, this shipment dynamically simulates moving along each step every few seconds!
                    </div>

                  </div>

                  {/* DETAILED DIGITAL INVOICE */}
                  <div className="border border-dashed border-stone-300 rounded-2xl p-5 md:p-6 bg-[#FCFAF5]/50 space-y-4">
                    
                    <div className="flex justify-between items-start pb-4 border-b border-stone-200">
                      <div>
                        <span className="font-serif text-lg font-black text-teal-950">PUREGLOW INVOICE</span>
                        <div className="flex items-center gap-1.5 mt-1">
                          <span className="font-mono text-xs font-bold text-slate-500">ID: {placedOrder?.orderId}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">Date Placed</span>
                        <span className="text-xs font-bold text-teal-950">{placedOrder?.date}</span>
                      </div>
                    </div>

                    {/* Customer Info */}
                    <div className="text-xs grid grid-cols-1 md:grid-cols-2 gap-4 pb-4 border-b border-stone-200">
                      <div>
                        <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block mb-1">Shipping To (গ্রাহক বিবরণ)</span>
                        <strong className="block text-slate-700 font-bold mb-0.5">{placedOrder?.customer.name}</strong>
                        <span className="block text-slate-500 font-light">{placedOrder?.customer.address}</span>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block mb-1">Contact & terms</span>
                        <span className="block font-medium text-slate-700">{placedOrder?.customer.phone}</span>
                        <span className="text-emerald-800 font-bold block mt-1">✓ Term: Cash On Delivery (COD)</span>
                      </div>
                    </div>

                    {/* Items table */}
                    <div className="space-y-2.5">
                      <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">Formulations Shipped</span>
                      
                      {placedOrder?.items.map((item) => (
                        <div key={item.product.id} className="flex justify-between items-center text-xs">
                          <div className="min-w-0 pr-4">
                            <h5 className="font-bold text-slate-700 line-clamp-1">
                              {item.product.name}
                            </h5>
                            <span className="text-[10px] text-slate-400 font-light">
                              {item.product.brand} • Quantity: {item.quantity}
                            </span>
                          </div>
                          <span className="font-mono text-slate-700 font-semibold shrink-0">
                            ৳{(item.product.price * item.quantity).toLocaleString("en-IN")}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Pricing breakdown */}
                    <div className="pt-4 border-t border-dashed border-stone-300 space-y-1.5 text-xs text-slate-600">
                      
                      <div className="flex justify-between">
                        <span>Items Subtotal</span>
                        <span className="font-mono">৳{placedOrder?.subtotal.toLocaleString("en-IN")}</span>
                      </div>

                      {placedOrder && placedOrder.discount > 0 && (
                        <div className="flex justify-between text-emerald-800 font-semibold">
                          <span>Combo Volume Discount</span>
                          <span className="font-mono">-৳{placedOrder.discount}</span>
                        </div>
                      )}

                      <div className="flex justify-between">
                        <span>Nationwide Delivery Charge</span>
                        <span className="font-mono">৳{placedOrder?.shipping}</span>
                      </div>

                      <div className="h-px bg-stone-200 my-1" />

                      <div className="flex justify-between text-sm font-extrabold text-teal-950">
                        <span>Total Payable at Door</span>
                        <span className="font-mono text-base text-emerald-950">
                          ৳{placedOrder?.total.toLocaleString("en-IN")}
                        </span>
                      </div>

                    </div>

                  </div>

                  {/* Support CTA and Dismiss */}
                  <div className="space-y-3 pt-2 shrink-0">
                    <a
                      href={`https://wa.me/8801700000000?text=Hi%20PureGlow%2C%20I%20just%20placed%20an%20order.%20My%20Order%20ID%20is%20${placedOrder?.orderId}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full bg-[#25D366] hover:bg-[#20ba59] text-white font-bold py-3 px-6 rounded-xl transition-all shadow text-center flex items-center justify-center gap-2 text-sm"
                    >
                      <MessageSquare className="w-4.5 h-4.5" />
                      <span>Contact customer care via WhatsApp</span>
                    </a>

                    <button
                      onClick={() => setIsCheckoutOpen(false)}
                      className="w-full bg-teal-950 hover:bg-teal-900 text-white font-bold py-3 px-6 rounded-xl transition-all text-sm"
                    >
                      Done & Back to Store
                    </button>
                  </div>

                </div>
              )}

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 13. INTERACTIVE CUSTOMER REVIEW GALLERY */}
      <section id="reviews-section" className="py-16 md:py-20 px-4 md:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="font-mono text-xs uppercase tracking-wider text-emerald-800 font-bold block mb-2">
            Real Skin Transformations
          </span>
          <h2 className="font-serif text-3xl md:text-4xl font-extrabold text-teal-950 tracking-tight">
            Loved By 50,000+ Customers Across Bangladesh
          </h2>
          <p className="text-slate-500 text-sm mt-3 font-light">
            Read transparent feedback from real people experiencing Dhaka summer heat. No filters, no edits—just pure skin improvement.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {reviews.map((rev) => (
            <div 
              key={rev.id} 
              className="bg-white p-6 rounded-2xl border border-stone-200/80 shadow-sm relative flex flex-col justify-between"
            >
              <div>
                
                {/* Rating & Verified Star */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex text-amber-500">
                    {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-current" />)}
                  </div>
                  {rev.verified && (
                    <span className="bg-emerald-50 text-emerald-800 text-[10px] font-bold py-0.5 px-2.5 rounded-full uppercase flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 inline text-emerald-700" />
                      Verified Purchase (সত্যতা যাচাইকৃত)
                    </span>
                  )}
                </div>

                {/* Comment */}
                <p className="text-slate-600 text-xs md:text-sm leading-relaxed italic mb-4 font-light">
                  "{rev.comment}"
                </p>

              </div>

              {/* User Bio */}
              <div className="flex items-center justify-between pt-4 border-t border-stone-100 mt-4">
                <div>
                  <h4 className="font-serif text-sm font-bold text-teal-950">
                    {rev.name}
                  </h4>
                  <span className="text-[10px] text-slate-400">
                    {rev.location} • {rev.date}
                  </span>
                </div>

                {/* Skin Profile Tag (Excellent trust signals) */}
                <div className="text-right">
                  <span className="block text-[9px] font-bold uppercase tracking-wider text-teal-950/60">Skin Type</span>
                  <span className="text-[10px] text-emerald-800 font-bold bg-emerald-50/60 px-2 py-0.5 rounded">
                    {rev.skinType}
                  </span>
                </div>
              </div>

            </div>
          ))}
        </div>
      </section>

      {/* 14. BANGLADESH BRAND TRUST BADGES DETAIL */}
      <section className="bg-[#FAF6F0] py-16 px-4 md:px-8 border-y border-stone-200/50">
        <div className="max-w-7xl mx-auto text-center">
          
          <h2 className="font-serif text-2xl md:text-3xl font-extrabold text-teal-950 mb-12">
            Why Dermatologists & Customers Trust PureGlow
          </h2>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            
            <div className="space-y-3">
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto shadow-md border border-stone-200">
                <ShieldCheck className="w-8 h-8 text-emerald-700" />
              </div>
              <h4 className="font-serif text-sm font-bold text-teal-950">
                100% Official Imports
              </h4>
              <p className="text-slate-500 text-xs leading-normal max-w-[200px] mx-auto font-light">
                Direct sourcing from brands in the UK, USA, and South Korea. Absolutely no local counterfeits.
              </p>
            </div>

            <div className="space-y-3">
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto shadow-md border border-stone-200">
                <Barcode className="w-8 h-8 text-emerald-700" />
              </div>
              <h4 className="font-serif text-sm font-bold text-teal-950">
                Holographic Seal Security
              </h4>
              <p className="text-slate-500 text-xs leading-normal max-w-[200px] mx-auto font-light">
                Every bottle features an untampered security code to lock in original product integrity.
              </p>
            </div>

            <div className="space-y-3">
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto shadow-md border border-stone-200">
                <RotateCcw className="w-8 h-8 text-emerald-700" />
              </div>
              <h4 className="font-serif text-sm font-bold text-teal-950">
                Spot Return Guarantee
              </h4>
              <p className="text-slate-500 text-xs leading-normal max-w-[200px] mx-auto font-light">
                Verify package contents while the courier rider waits. Instant reject if you see any issue.
              </p>
            </div>

            <div className="space-y-3">
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto shadow-md border border-stone-200">
                <Sparkles className="w-8 h-8 text-emerald-700" />
              </div>
              <h4 className="font-serif text-sm font-bold text-teal-950">
                Humidity Adjusted Texture
              </h4>
              <p className="text-slate-500 text-xs leading-normal max-w-[200px] mx-auto font-light">
                Formulated to dry matte within seconds under 90% humidity of Bangladesh.
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* 15. DYNAMIC FAQ ACCORDION SECTION */}
      <section id="faq-section" className="py-16 md:py-20 px-4 md:px-8 max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <span className="font-mono text-xs uppercase tracking-wider text-emerald-800 font-bold block mb-2">
            Got Questions?
          </span>
          <h2 className="font-serif text-2xl md:text-3xl font-extrabold text-teal-950">
            Frequently Asked Questions (জিজ্ঞাসিত প্রশ্নাবলী)
          </h2>
          <p className="text-slate-500 text-xs md:text-sm mt-3 font-light">
            We provide absolute clarity on all our shipment policies, authenticity checkmarks, and product usage terms.
          </p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq) => {
            const isExpanded = expandedFaqId === faq.id;
            return (
              <div 
                key={faq.id}
                className="bg-white rounded-xl border border-stone-200 overflow-hidden transition-all duration-200"
              >
                <button
                  onClick={() => setExpandedFaqId(isExpanded ? null : faq.id)}
                  className="w-full py-4.5 px-6 text-left flex justify-between items-center gap-4 text-slate-800 hover:text-teal-950 transition-colors"
                >
                  <span className="font-serif text-sm md:text-base font-bold text-teal-950">
                    {faq.question}
                  </span>
                  <div className="p-1 rounded-full bg-stone-50 text-slate-500 shrink-0">
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </div>
                </button>

                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className="px-6 pb-5 pt-1 text-xs md:text-sm text-slate-600 leading-relaxed font-light border-t border-stone-100">
                        {faq.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>

      {/* 16. LUXURIOUS EDITORIAL FOOTER */}
      <footer className="bg-teal-950 text-slate-300 py-16 px-4 md:px-8 border-t border-teal-900">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12 text-xs font-light">
          
          {/* Col 1: Brand Info */}
          <div className="space-y-4">
            <h3 className="font-serif text-xl font-extrabold text-white tracking-tight leading-none">
              PURE<span className="text-emerald-400">GLOW</span>
            </h3>
            <p className="text-slate-400 leading-relaxed max-w-xs">
              We are Bangladesh's premium online hub specialized in authenticating clinical formulas. We serve direct official formulas adjusted perfectly to stand strong against BD weather conditions.
            </p>
            <div className="flex items-center gap-3 text-slate-400 pt-2">
              <a href="tel:01700000000" className="hover:text-white transition-colors" title="Call Helpline">
                <Phone className="w-4.5 h-4.5" />
              </a>
              <span className="text-[10px] tracking-wider uppercase">Hotline: 017-0000-0000</span>
            </div>
          </div>

          {/* Col 2: Formulation Ranges */}
          <div className="space-y-4">
            <h4 className="font-serif text-sm font-bold text-white tracking-wide uppercase">
              Formulation Ranges
            </h4>
            <ul className="space-y-2 text-slate-400">
              <li><button onClick={() => { setActiveFilterType("category"); setActiveFilterValue("Active Serum"); }} className="hover:text-white transition-colors text-left">Active Clarifying Serums</button></li>
              <li><button onClick={() => { setActiveFilterType("category"); setActiveFilterValue("Sunscreen"); }} className="hover:text-white transition-colors text-left">Broad-Spectrum Gel SPF</button></li>
              <li><button onClick={() => { setActiveFilterType("category"); setActiveFilterValue("Night Cream"); }} className="hover:text-white transition-colors text-left">Ceramide Repair Creams</button></li>
              <li><button onClick={() => { setActiveFilterType("activeIngredient"); setActiveFilterValue("Niacinamide (Brightening)"); }} className="hover:text-white transition-colors text-left">Pure Niacinamide Solutions</button></li>
            </ul>
          </div>

          {/* Col 3: Safe Ordering */}
          <div className="space-y-4">
            <h4 className="font-serif text-sm font-bold text-white tracking-wide uppercase">
              Trust & Safe Shopping
            </h4>
            <ul className="space-y-2 text-slate-400">
              <li><a href="#trust-reversal-banner" className="hover:text-white transition-colors">How to Verify Hologram</a></li>
              <li><a href="#risk-reversal-banner" className="hover:text-white transition-colors">No-Advance Payments Policy</a></li>
              <li><a href="#faq-section" className="hover:text-white transition-colors">Refund & Spot Return terms</a></li>
              <li><a href="#reviews-section" className="hover:text-white transition-colors">Dermatologist Clinical Logs</a></li>
            </ul>
          </div>

          {/* Col 4: Corporate Info */}
          <div className="space-y-4">
            <h4 className="font-serif text-sm font-bold text-white tracking-wide uppercase font-sans">
              PureGlow Clinical Bangladesh
            </h4>
            <p className="text-slate-400 leading-relaxed">
              📍 Registered Office: Level 4, Shadhinota Tower, Gulshan-2, Dhaka 1212. <br />
              📧 Email support: care@pureglow.com.bd
            </p>
            <p className="text-[10px] text-emerald-400 font-semibold uppercase tracking-wider">
              ✓ Trade License: TR/DNCC/08249-2026
            </p>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="max-w-7xl mx-auto pt-12 mt-12 border-t border-teal-900/60 flex flex-col md:flex-row justify-between items-center text-[10px] text-slate-500 space-y-4 md:space-y-0">
          <div>
            © 2026 PureGlow Bangladesh. All Rights Reserved. Co-developed under clinical dermatologist supervision.
          </div>
          <div className="flex gap-6 uppercase tracking-wider">
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-white transition-colors">Barcode verification terms</a>
          </div>
        </div>
      </footer>

      {/* MOBILE STICKY BAR FOR QUICK CONVERSIONS (PULSING CTA) */}
      {cart.length > 0 && (
        <div id="mobile-sticky-checkout" className="fixed bottom-0 inset-x-0 bg-white border-t border-stone-200 py-3.5 px-4 z-40 flex items-center justify-between shadow-[0_-8px_20px_rgba(0,0,0,0.06)] md:hidden">
          <div className="flex flex-col">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider leading-none mb-1">
              Basket Total ({totalCartItems} items)
            </span>
            <span className="font-mono text-base font-extrabold text-teal-950">
              ৳{cartTotal.toLocaleString("en-IN")}
            </span>
          </div>
          
          <button
            onClick={() => {
              setIsCheckoutOpen(true);
              setCheckoutStep("form");
            }}
            className="bg-emerald-900 active:bg-emerald-950 text-white font-bold text-xs py-3.5 px-6 rounded-xl shadow-md flex items-center gap-1.5 animate-pulse"
          >
            <Lock className="w-4 h-4 text-emerald-300" />
            <span>Order Now COD</span>
          </button>
        </div>
      )}

    </div>
  );
}

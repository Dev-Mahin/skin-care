export interface Product {
  id: string;
  name: string;
  brand: string;
  category: "Sunscreen" | "Active Serum" | "Night Cream";
  skinTypes: ("Oily/Acne-Prone Skin" | "Dry/Dehydrated Skin" | "Dull/Pigmented Skin")[];
  activeIngredients: ("Niacinamide (Brightening)" | "Salicylic Acid (Acne Control)" | "Hyaluronic Acid (Hydration)" | "Vitamin C")[];
  price: number;
  originalPrice: number;
  badge: string;
  humidityNote: string;
  image: string;
  rating: number;
  reviewsCount: number;
  description: string;
  benefits: string[];
  howToUse: string;
  fullIngredients: string;
}

export interface Review {
  id: string;
  name: string;
  location: string;
  rating: number;
  date: string;
  skinType: string;
  concern: string;
  comment: string;
  verified: boolean;
}

export interface FAQ {
  id: string;
  question: string;
  answer: string;
}

export const products: Product[] = [
  {
    id: "prod-1",
    name: "Kormesic 10% Niacinamide Clarifying Serum",
    brand: "Kormesic UK",
    category: "Active Serum",
    skinTypes: ["Oily/Acne-Prone Skin", "Dull/Pigmented Skin"],
    activeIngredients: ["Niacinamide (Brightening)"],
    price: 1450,
    originalPrice: 1800,
    badge: "Best Seller",
    humidityNote: "Sebum-regulating watery drop, absorbs in 5 seconds (Perfect for BD Humidity)",
    image: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?q=80&w=600&auto=format&fit=crop",
    rating: 4.9,
    reviewsCount: 248,
    description: "Our core clarifying serum featuring high-concentration medical grade Niacinamide paired with Zinc PCA. Specially adjusted for high humidity, it instantly refines pore appearance, fades stubborn post-acne dark spots, and regulates excess sebum production.",
    benefits: [
      "Visibly fades hyperpigmentation and dark spots in 2 weeks",
      "Controls excess forehead and nose shine throughout the day",
      "Calms redness and minimizes the appearance of stretched pores",
      "Strengthens skin barrier protection against urban pollution"
    ],
    howToUse: "Apply 2-3 drops to clean, dry skin in the morning and evening. Gently tap until fully absorbed. Always follow up with SPF during the daytime.",
    fullIngredients: "Water, Niacinamide (10%), Zinc PCA (1%), Pentylene Glycol, Centella Asiatica Extract, Sodium Hyaluronate, Phenoxyethanol, Ethylhexylglycerin, Xanthan Gum."
  },
  {
    id: "prod-2",
    name: "Aura Matte Hybrid Gel Sunscreen SPF 50+",
    brand: "Aura Labs",
    category: "Sunscreen",
    skinTypes: ["Oily/Acne-Prone Skin", "Dry/Dehydrated Skin"],
    activeIngredients: ["Hyaluronic Acid (Hydration)"],
    price: 1190,
    originalPrice: 1500,
    badge: "Top Rated",
    humidityNote: "Zero white cast, non-sticky gel base (Perfect for BD Humidity)",
    image: "https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?q=80&w=600&auto=format&fit=crop",
    rating: 4.8,
    reviewsCount: 312,
    description: "An advanced, broad-spectrum hybrid physical & chemical gel sunscreen designed specifically to withstand Dhaka's intense heat and high humidity. It delivers high-level protection without causing sweating, stinging eyes, or greasy shine.",
    benefits: [
      "SPF 50+ / PA++++ defense against skin-aging UVA and burning UVB",
      "Featherlight gel-cream texture with an elegant soft matte finish",
      "Absolutely zero chalky white cast or gray undertone on Bangladeshi skin tones",
      "Sweat-resistant and non-comedogenic (won't trigger acne breakouts)"
    ],
    howToUse: "Apply generously as the final step of your morning skincare routine, at least 15 minutes before sun exposure. Reapply every 3-4 hours if sweating heavily.",
    fullIngredients: "Water, Ethylhexyl Methoxycinnamate, Zinc Oxide, Butylene Glycol, Cyclopentasiloxane, Titanium Dioxide, Glycerin, Sodium Hyaluronate, Silica, Aloe Barbadensis Leaf Extract."
  },
  {
    id: "prod-3",
    name: "CeraMoist Barrier Repair Night Gel-Cream",
    brand: "CeraMoist",
    category: "Night Cream",
    skinTypes: ["Dry/Dehydrated Skin", "Dull/Pigmented Skin"],
    activeIngredients: ["Hyaluronic Acid (Hydration)"],
    price: 1650,
    originalPrice: 2100,
    badge: "Highly Recommended",
    humidityNote: "Gel-based / Non-comedogenic hydration (Perfect for BD Humidity)",
    image: "https://images.unsplash.com/photo-1601612620952-284347db7400?q=80&w=600&auto=format&fit=crop",
    rating: 4.9,
    reviewsCount: 194,
    description: "A restorative overnight gel-cream that locks in rich moisture without clogging pores. Combining essential ceramides, fatty acids, and micro-hyaluronic acid, it rescues dry, flaky skin overnight, restoring a healthy, plump look.",
    benefits: [
      "Repairs dry patches, flakiness, and air-conditioning dehydration",
      "Locks in deep moisture for up to 72 hours with a fresh bouncy finish",
      "Fortifies damaged skin barriers caused by harsh scrubs or peeling",
      "Soothes irritation and tight skin sensations instantly"
    ],
    howToUse: "Scoop a nickel-sized amount and gently massage over your face and neck before bedtime. Excellent as the final nourishing seal in your PM routine.",
    fullIngredients: "Water, Glycerin, Caprylic/Capric Triglyceride, Ceramide NP, Ceramide AP, Ceramide EOP, Phytosphingosine, Cholesterol, Hyaluronic Acid, Squalane, Carbomer."
  },
  {
    id: "prod-4",
    name: "BlemishClear 2% Salicylic Acid Acne Control Serum",
    brand: "BlemishClear UK",
    category: "Active Serum",
    skinTypes: ["Oily/Acne-Prone Skin"],
    activeIngredients: ["Salicylic Acid (Acne Control)"],
    price: 1290,
    originalPrice: 1650,
    badge: "Acne Specialist",
    humidityNote: "Rapidly absorbed oil-free watery serum (Perfect for BD Humidity)",
    image: "https://images.unsplash.com/photo-1617897903246-719242758050?q=80&w=600&auto=format&fit=crop",
    rating: 4.7,
    reviewsCount: 173,
    description: "Dermatologist-formulated with active 2% Salicylic Acid (BHA) and calming Centella Asiatica. It penetrates deep inside greasy pores to clear out trapped sebum, dirt, and dead cells, actively drying existing pimples while preventing future outbreaks.",
    benefits: [
      "Clears active blackheads and stubborn whiteheads from the first week",
      "Dries out active pimples overnight without causing surrounding skin peel",
      "Deeply exfoliates pore linings to prevent painful cystic acne bumps",
      "Infused with Centella (Cica) to prevent burning, tingling, or irritation"
    ],
    howToUse: "Apply 2 drops directly to target areas or across the entire face after cleansing. Use 3-4 times a week at night. Do not use on broken or peeling skin.",
    fullIngredients: "Water, Propylene Glycol, Salicylic Acid (2%), Centella Asiatica Extract, Green Tea Extract, Allantoin, Panthenol, Sodium Hydroxide, Disodium EDTA."
  },
  {
    id: "prod-5",
    name: "Glow-Up 15% Pure Vitamin C Brightening Serum",
    brand: "Glow-Up Labs",
    category: "Active Serum",
    skinTypes: ["Dull/Pigmented Skin", "Dry/Dehydrated Skin"],
    activeIngredients: ["Vitamin C"],
    price: 1550,
    originalPrice: 1950,
    badge: "Trending",
    humidityNote: "Non-greasy, fast absorption with zero sticky residue (Perfect for BD Humidity)",
    image: "https://images.unsplash.com/photo-1620917670397-dc71186a1074?q=80&w=600&auto=format&fit=crop",
    rating: 4.8,
    reviewsCount: 205,
    description: "A gold-standard antioxidant serum packing 15% active L-Ascorbic Acid stabilized with Ferulic Acid and Vitamin E. Perfect for revitalizing dull, tired Bangladeshi skin struggling with daily dust, smog, and UV damage.",
    benefits: [
      "Fades stubborn acne hyperpigmentation, sunspots, and melasma",
      "Ignites a healthy, glowy radiance and evens out patchy skin tones",
      "Boosts collagen synthesis to keep skin looking firm and youthful",
      "Safeguards skin cells from premature environmental aging damage"
    ],
    howToUse: "Apply 3 drops onto dry, cleansed face in your AM routine. Gently pat into the skin. Layer with a broad-spectrum sunscreen for optimal sun protection.",
    fullIngredients: "Water, L-Ascorbic Acid (15%), Ferulic Acid (0.5%), Tocopherol (Vitamin E), Hyaluronic Acid, Panthenol, Phenoxyethanol, Triethanolamine."
  },
  {
    id: "prod-6",
    name: "HydraPlump Multi-Hyaluronic Acid Hydration Gel Cream",
    brand: "HydraPlump",
    category: "Night Cream",
    skinTypes: ["Dry/Dehydrated Skin", "Oily/Acne-Prone Skin"],
    activeIngredients: ["Hyaluronic Acid (Hydration)"],
    price: 1380,
    originalPrice: 1750,
    badge: "Skin Quencher",
    humidityNote: "Weightless aquatic jelly, non-greasy water lock (Perfect for BD Humidity)",
    image: "https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?q=80&w=600&auto=format&fit=crop",
    rating: 4.9,
    reviewsCount: 167,
    description: "A luxurious oil-free, water-based gel cream that delivers intense 72-hour deep moisture lock. Utilizing five distinct molecular weights of Hyaluronic Acid, it plumps up fine dry lines instantly while keeping the skin beautifully dewy and fresh.",
    benefits: [
      "Replenishes deep hydration layers without adding heavy heavy oils",
      "Cooling, watery jelly texture that calms sun-irritated, hot skin instantly",
      "Minimizes dehydration lines and dry, flaky patches around lips and nose",
      "Hypoallergenic formula suitable for even the most sensitive skin types"
    ],
    howToUse: "Apply evenly to clean face and neck. Can be used in both morning and night. Pro-tip: Apply on damp skin for maximum hydration-plumping effect.",
    fullIngredients: "Water, Sodium Hyaluronate, Hydrolyzed Hyaluronic Acid, Sodium Acetylated Hyaluronate, Glycerin, Squalane, Aloe Juice, Carbomer, Phenoxyethanol."
  }
];

export const reviews: Review[] = [
  {
    id: "rev-1",
    name: "Anika Tasnim",
    location: "Dhanmondi, Dhaka",
    rating: 5,
    date: "June 15, 2026",
    skinType: "Oily & Acne-Prone Skin",
    concern: "Excess oil & pimples",
    comment: "Dhakar real gorome sunscreen use kora ekta big challenge chilo. Aura Gel Sunscreen ta is literally a lifesaver! Shottirei kono white cast dei na r heavy feel hoy na. Skin e sweat hoy na use korar por. Highly recommended!",
    verified: true
  },
  {
    id: "rev-2",
    name: "Zeeshan Rahman",
    location: "Gulshan, Dhaka",
    rating: 5,
    date: "May 28, 2026",
    skinType: "Dull & Pigmented Skin",
    concern: "Dark spots & tan",
    comment: "Kormesic 10% Niacinamide use korchi 3 week dore. Dark spots gulo significantly fade hoyeche, forehead er oiliness o control thake track-e. Delivery man er samne open kore barcode verify kore nibo option ta best chilo! 100% authentic.",
    verified: true
  },
  {
    id: "rev-3",
    name: "Sadia Sultana",
    location: "Chittagong",
    rating: 5,
    date: "June 22, 2026",
    skinType: "Dry & Dehydrated Skin",
    concern: "Dry patches & damage",
    comment: "Amar skin khub dry chilo, CeraMoist night cream ta use korar por face shokale ekdom fresh and hydrated lage. AC room e thakle dehydration onek hoto, oita ekhon full clear. return system ta safe feel koray.",
    verified: true
  },
  {
    id: "rev-4",
    name: "Nusrat Jahan",
    location: "Uttara, Dhaka",
    rating: 4.8,
    date: "June 05, 2026",
    skinType: "Sensitive Acne Skin",
    concern: "Active Breakouts",
    comment: "BlemishClear BHA use korar por active acne gulo shotti druto dry up hoye jay. First 2 din ektu light tingling feel hoisilo but standard. Acne nite khub helpful product, must-buy for BD summer.",
    verified: true
  }
];

export const faqs: FAQ[] = [
  {
    id: "faq-1",
    question: "How do I know these products are 100% authentic?",
    answer: "Every single product shipped by PureGlow carries a verified holographic security seal and an official product barcode. You are fully authorized and encouraged to inspect the package and scan the barcode using any QR/Barcode scanning app directly in front of the delivery agent before paying."
  },
  {
    id: "faq-2",
    question: "What is your return policy if I find issues with authenticity or damage?",
    answer: "We offer an industry-first 'Zero-Friction Spot Return' guarantee. When the courier delivery rider arrives, you can open the package outer layer, verify the product, and if you are not 100% satisfied or suspect any mismatch, simply return it back immediately to the courier box with absolutely no questions asked and zero return charge."
  },
  {
    id: "faq-3",
    question: "How much does delivery cost and how long does it take?",
    answer: "We deliver nationwide across Bangladesh. Delivery fees are ৳60 Inside Dhaka (delivered in 24-48 hours) and ৳120 Outside Dhaka (delivered in 3-4 days via premium couriers). All orders are shipped with Cash on Delivery (COD)."
  },
  {
    id: "faq-4",
    question: "Are these formulations safe for hot, humid Bangladeshi summer weather?",
    answer: "Yes! Unlike heavy, oil-based Western skincare that clogs pores and triggers sweating in our high-humidity environment, all our products are selected for their weightless, gel-based, or fast-absorbing watery textures that absorb fully within seconds without blocking pores."
  },
  {
    id: "faq-5",
    question: "Do I need to pay any advance amount or pre-payment?",
    answer: "Absolutely not. We never request bKash/Nagad advance payments. You pay 100% Cash on Delivery (COD) only after physically touching, inspecting, and confirming the product is exactly what you ordered."
  }
];

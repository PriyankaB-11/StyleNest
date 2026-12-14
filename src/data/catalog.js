const EDITORIAL_IMAGES = {
  hero: "/src/assets/images/atelier_hero_banner_1795928630778.jpg",
  mensTailoring: "/src/assets/images/double_breasted_charcoal_blazer_1795929013156.jpg",
  cashmereKnitwear: "/src/assets/images/cashmere_knitwear_edit_1795928633237.jpg",
  signatureOuterwear: "/src/assets/images/camel_wool_wrap_coat_1795929013583.jpg",
  cashmereBeltedCoat: "/src/assets/images/cashmere_belted_coat_1795928631291.jpg",
  sandTailoredBlazer: "/src/assets/images/mens_tailored_blazer_1795928633093.jpg",
  ivorySilkDress: "/src/assets/images/ivory_silk_dress_1795928633223.jpg",
  calfskinTote: "/src/assets/images/atelier_calfskin_tote_1795928631948.jpg",
  cashmereCapsuleBanner: "/src/assets/images/merino_charcoal_crewneck_1795929013585.jpg",
  mensModernTailoring: "/src/assets/images/gabardine_trench_coat_1795929013198.jpg",
  womensFluidSilhouettes: "/src/assets/images/wide_leg_ivory_silk_tailoring_1795929015357.jpg",
  fineMerinoCrewneck: "/src/assets/images/merino_charcoal_crewneck_1795929013585.jpg",
  pleatedWoolTrousers: "/src/assets/images/pleated_wool_trousers_men_1795929014223.jpg",
  suedeOvershirt: "/src/assets/images/suede_atelier_overshirt_1795930595093.jpg",
  ivoryCardigan: "/src/assets/images/ivory_cable_cardigan_1795930595937.jpg",
  pleatedSilkSkirt: "/src/assets/images/pleated_silk_midi_skirt_1795930595289.jpg",
  obsidianBoots: "/src/assets/images/obsidian_leather_boots_1795930596772.jpg",
  champagneBlouse: "/src/assets/images/champagne_silk_blouse_1795930597222.jpg",
  stoneKnitPolo: "/src/assets/images/stone_knit_polo_1795930598289.jpg",
  charcoalOvercoat: "/src/assets/images/charcoal_wool_overcoat_1795931592646.jpg",
  midnightSilkDress: "/src/assets/images/midnight_silk_slip_dress_1795931593000.jpg",
  saddleCrossbody: "/src/assets/images/saddle_leather_crossbody_1795931593422.jpg"
};
const PRODUCTS = [
  {
    id: "cashmere-belted-coat",
    name: "Cashmere Belted Coat",
    subtitle: "Warm Oatmeal",
    department: "women",
    category: "outerwear",
    categoryLabel: "Outerwear",
    price: 680,
    isNewArrival: true,
    isFeatured: true,
    collectionKicker: "Autumn / Winter Atelier",
    description: "Tailored from double-faced Grade-A cashmere with hand-finished seams, a wide shawl collar, and a detachable tonal waist tie for an effortless, draped silhouette.",
    composition: "100% Traceable Cashmere. Specialist dry clean only.",
    origin: "Crafted in Milan, Italy.",
    image: EDITORIAL_IMAGES.cashmereBeltedCoat,
    gallery: [
      EDITORIAL_IMAGES.cashmereBeltedCoat,
      EDITORIAL_IMAGES.signatureOuterwear
    ],
    colors: [
      { name: "Warm Oatmeal", swatchClass: "bg-surface-variant" },
      { name: "Charcoal Black", swatchClass: "bg-primary" }
    ],
    sizes: [
      { label: "XS", available: true },
      { label: "S", available: true },
      { label: "M", available: true },
      { label: "L", available: true },
      { label: "XL", available: false }
    ],
    defaultSize: "S"
  },
  {
    id: "sand-tailored-blazer",
    name: "Sand Tailored Blazer",
    subtitle: "Muted Beige",
    department: "men",
    category: "tailoring",
    categoryLabel: "Tailoring",
    price: 495,
    isNewArrival: true,
    isFeatured: true,
    collectionKicker: "Menswear Atelier",
    description: "Unstructured single-breasted blazer cut from brushed Italian virgin wool with horn buttons, clean notched lapels, and breathable cupro half-lining.",
    composition: "100% Italian Virgin Wool; 100% Cupro sleeve lining.",
    origin: "Tailored in Biella, Italy.",
    image: EDITORIAL_IMAGES.sandTailoredBlazer,
    gallery: [
      EDITORIAL_IMAGES.sandTailoredBlazer,
      EDITORIAL_IMAGES.mensTailoring
    ],
    colors: [
      { name: "Muted Beige", swatchClass: "bg-surface-variant" },
      { name: "Charcoal Black", swatchClass: "bg-primary" }
    ],
    sizes: [
      { label: "XS", available: true },
      { label: "S", available: true },
      { label: "M", available: true },
      { label: "L", available: true },
      { label: "XL", available: true }
    ],
    defaultSize: "M"
  },
  {
    id: "ivory-bias-silk-dress",
    name: "Ivory Bias Silk Dress",
    subtitle: "Champagne Ivory",
    department: "women",
    category: "dresses",
    categoryLabel: "Dresses & Silk",
    price: 390,
    isNewArrival: true,
    isFeatured: true,
    collectionKicker: "Womenswear Evening",
    description: "Cut on the true bias from heavy 30-momme mulberry silk charmeuse, featuring a fluid cowl neckline and clean French seams that drape naturally along the body.",
    composition: "100% Mulberry Silk Charmeuse. Dry clean only.",
    origin: "Finished in Como, Italy.",
    image: EDITORIAL_IMAGES.ivorySilkDress,
    gallery: [
      EDITORIAL_IMAGES.ivorySilkDress,
      EDITORIAL_IMAGES.womensFluidSilhouettes
    ],
    colors: [
      { name: "Champagne Ivory", swatchClass: "bg-surface-container-low" },
      { name: "Espresso Brown", swatchClass: "bg-secondary" }
    ],
    sizes: [
      { label: "XS", available: true },
      { label: "S", available: true },
      { label: "M", available: true },
      { label: "L", available: true },
      { label: "XL", available: false }
    ],
    defaultSize: "S"
  },
  {
    id: "atelier-calfskin-tote",
    name: "Atelier Calfskin Tote",
    subtitle: "Warm Taupe",
    department: "women",
    category: "accessories",
    categoryLabel: "Leather Goods",
    price: 540,
    isNewArrival: true,
    isFeatured: true,
    collectionKicker: "Leather Goods",
    description: "Architectural everyday tote sculpted from vegetable-tanned full-grain calfskin with hand-painted edges, suede interior lining, and concealed magnetic closure.",
    composition: "100% Full-Grain Italian Calfskin; Suede lining.",
    origin: "Handcrafted in Florence, Italy.",
    image: EDITORIAL_IMAGES.calfskinTote,
    gallery: [
      EDITORIAL_IMAGES.calfskinTote,
      EDITORIAL_IMAGES.signatureOuterwear
    ],
    colors: [
      { name: "Warm Taupe", swatchClass: "bg-tertiary" },
      { name: "Obsidian Black", swatchClass: "bg-primary" }
    ],
    sizes: [
      { label: "OS", available: true }
    ],
    defaultSize: "OS"
  },
  {
    id: "espresso-suede-overshirt",
    name: "Espresso Suede Overshirt",
    subtitle: "Deep Espresso",
    department: "men",
    category: "outerwear",
    categoryLabel: "Outerwear",
    price: 590,
    isNewArrival: true,
    isFeatured: true,
    collectionKicker: "Menswear Atelier",
    description: "Supple Italian calf-suede overshirt cut with a clean point collar, concealed horn buttons, and architectural patch chest pockets.",
    composition: "100% Full-Grain Italian Suede; Cupro yoke lining.",
    origin: "Crafted in Florence, Italy.",
    image: EDITORIAL_IMAGES.suedeOvershirt,
    gallery: [
      EDITORIAL_IMAGES.suedeOvershirt,
      EDITORIAL_IMAGES.mensTailoring
    ],
    colors: [
      { name: "Deep Espresso", swatchClass: "bg-secondary" },
      { name: "Muted Sand", swatchClass: "bg-surface-variant" }
    ],
    sizes: [
      { label: "S", available: true },
      { label: "M", available: true },
      { label: "L", available: true },
      { label: "XL", available: true }
    ],
    defaultSize: "M"
  },
  {
    id: "ivory-cashmere-cardigan",
    name: "Ivory Cashmere Cardigan",
    subtitle: "Chalk Ivory",
    department: "women",
    category: "knitwear",
    categoryLabel: "Knitwear",
    price: 465,
    isNewArrival: true,
    isFeatured: true,
    collectionKicker: "The Cashmere Edit",
    description: "Relaxed ribbed cardigan knitted in heavy-gauge Mongolian cashmere with mother-of-pearl buttons and sculpted raglan sleeves.",
    composition: "100% Grade-A Mongolian Cashmere.",
    origin: "Knitted in Biella, Italy.",
    image: EDITORIAL_IMAGES.ivoryCardigan,
    gallery: [
      EDITORIAL_IMAGES.ivoryCardigan,
      EDITORIAL_IMAGES.cashmereKnitwear
    ],
    colors: [
      { name: "Chalk Ivory", swatchClass: "bg-surface-container-low" },
      { name: "Warm Oatmeal", swatchClass: "bg-surface-variant" }
    ],
    sizes: [
      { label: "XS", available: true },
      { label: "S", available: true },
      { label: "M", available: true },
      { label: "L", available: true }
    ],
    defaultSize: "S"
  },
  {
    id: "pleated-silk-midi-skirt",
    name: "Pleated Silk Midi Skirt",
    subtitle: "Warm Taupe",
    department: "women",
    category: "dresses",
    categoryLabel: "Dresses & Silk",
    price: 360,
    isNewArrival: true,
    isFeatured: false,
    collectionKicker: "Fluid Silhouettes",
    description: "Knife-pleated midi skirt tailored in matte silk crepe de chine with an elasticated silk-wrapped waistband and fluid sweeping hem.",
    composition: "100% Mulberry Silk Crepe de Chine.",
    origin: "Finished in Como, Italy.",
    image: EDITORIAL_IMAGES.pleatedSilkSkirt,
    gallery: [
      EDITORIAL_IMAGES.pleatedSilkSkirt,
      EDITORIAL_IMAGES.ivorySilkDress
    ],
    colors: [
      { name: "Warm Taupe", swatchClass: "bg-tertiary" },
      { name: "Obsidian Black", swatchClass: "bg-primary" }
    ],
    sizes: [
      { label: "XS", available: true },
      { label: "S", available: true },
      { label: "M", available: true },
      { label: "L", available: true }
    ],
    defaultSize: "S"
  },
  {
    id: "obsidian-chelsea-boots",
    name: "Obsidian Chelsea Boots",
    subtitle: "Polished Black",
    department: "men",
    category: "accessories",
    categoryLabel: "Leather Goods",
    price: 520,
    isNewArrival: true,
    isFeatured: false,
    collectionKicker: "Atelier Footwear",
    description: "Whole-cut Blake-stitched Chelsea boots formed from brushed French box calfskin with tonal elastic gussets and stacked leather soles.",
    composition: "100% French Box Calfskin; Leather & Vibram outsole.",
    origin: "Hand-lasted in Marche, Italy.",
    image: EDITORIAL_IMAGES.obsidianBoots,
    gallery: [
      EDITORIAL_IMAGES.obsidianBoots,
      EDITORIAL_IMAGES.pleatedWoolTrousers
    ],
    colors: [
      { name: "Polished Black", swatchClass: "bg-primary" },
      { name: "Deep Espresso", swatchClass: "bg-secondary" }
    ],
    sizes: [
      { label: "S", available: true },
      { label: "M", available: true },
      { label: "L", available: true },
      { label: "XL", available: true }
    ],
    defaultSize: "M"
  },
  {
    id: "midnight-silk-evening-dress",
    name: "Midnight Silk Evening Dress",
    subtitle: "Espresso Obsidian",
    department: "women",
    category: "dresses",
    categoryLabel: "Dresses & Silk",
    price: 440,
    isNewArrival: true,
    isFeatured: true,
    collectionKicker: "Womenswear Evening",
    description: "Bias-cut midi evening dress draped from luminous 30-momme mulberry silk charmeuse with delicate rouleau straps and a fluid cowl neckline.",
    composition: "100% Mulberry Silk Charmeuse. Specialist dry clean.",
    origin: "Finished in Como, Italy.",
    image: EDITORIAL_IMAGES.midnightSilkDress,
    gallery: [
      EDITORIAL_IMAGES.midnightSilkDress,
      EDITORIAL_IMAGES.ivorySilkDress
    ],
    colors: [
      { name: "Espresso Obsidian", swatchClass: "bg-primary" },
      { name: "Champagne Ivory", swatchClass: "bg-surface-container-low" }
    ],
    sizes: [
      { label: "XS", available: true },
      { label: "S", available: true },
      { label: "M", available: true },
      { label: "L", available: true }
    ],
    defaultSize: "S"
  },
  {
    id: "saddle-leather-crossbody",
    name: "Saddle Leather Crossbody",
    subtitle: "Burnished Saddle",
    department: "women",
    category: "accessories",
    categoryLabel: "Leather Goods",
    price: 490,
    isNewArrival: true,
    isFeatured: false,
    collectionKicker: "Leather Goods",
    description: "Structured everyday crossbody crafted from vegetable-tanned saddle calfskin with brushed brass clasp hardware and suede-lined interior gussets.",
    composition: "100% Full-Grain Italian Calfskin; Suede lining.",
    origin: "Handcrafted in Florence, Italy.",
    image: EDITORIAL_IMAGES.saddleCrossbody,
    gallery: [
      EDITORIAL_IMAGES.saddleCrossbody,
      EDITORIAL_IMAGES.calfskinTote
    ],
    colors: [
      { name: "Burnished Saddle", swatchClass: "bg-secondary" },
      { name: "Obsidian Black", swatchClass: "bg-primary" }
    ],
    sizes: [{ label: "OS", available: true }],
    defaultSize: "OS"
  },
  {
    id: "double-breasted-wool-blazer",
    name: "Double-Breasted Wool Blazer",
    subtitle: "Charcoal Black",
    department: "men",
    category: "tailoring",
    categoryLabel: "Tailoring",
    price: 740,
    isFeatured: true,
    collectionKicker: "Menswear Tailoring",
    description: "Sharp peak-lapel double-breasted jacket built on a floating horsehair canvas for structured drape through the shoulders and an elongated waist.",
    composition: "100% Super 130s Virgin Wool. Dry clean only.",
    origin: "Tailored in Milan, Italy.",
    image: EDITORIAL_IMAGES.mensTailoring,
    gallery: [
      EDITORIAL_IMAGES.mensTailoring,
      EDITORIAL_IMAGES.sandTailoredBlazer
    ],
    colors: [
      { name: "Charcoal Black", swatchClass: "bg-primary" },
      { name: "Warm Sand", swatchClass: "bg-surface-variant" }
    ],
    sizes: [
      { label: "XS", available: false },
      { label: "S", available: true },
      { label: "M", available: true },
      { label: "L", available: true },
      { label: "XL", available: true }
    ],
    defaultSize: "M"
  },
  {
    id: "gabardine-atelier-trench",
    name: "Gabardine Atelier Trench",
    subtitle: "Muted Sand",
    department: "men",
    category: "outerwear",
    categoryLabel: "Outerwear",
    price: 820,
    isNewArrival: false,
    collectionKicker: "Menswear Outerwear",
    description: "Water-repellent organic cotton gabardine trench with raglan sleeves, storm welt pockets, and a removable wool-blend warmer lining.",
    composition: "100% High-Density Organic Cotton Gabardine.",
    origin: "Crafted in Northern Italy.",
    image: EDITORIAL_IMAGES.mensModernTailoring,
    gallery: [
      EDITORIAL_IMAGES.mensModernTailoring,
      EDITORIAL_IMAGES.hero
    ],
    colors: [
      { name: "Muted Sand", swatchClass: "bg-surface-variant" },
      { name: "Charcoal Black", swatchClass: "bg-primary" }
    ],
    sizes: [
      { label: "XS", available: true },
      { label: "S", available: true },
      { label: "M", available: true },
      { label: "L", available: true },
      { label: "XL", available: false }
    ],
    defaultSize: "M"
  },
  {
    id: "fine-merino-crewneck",
    name: "Fine Merino Crewneck",
    subtitle: "Charcoal Slate",
    department: "men",
    category: "knitwear",
    categoryLabel: "Knitwear",
    price: 260,
    collectionKicker: "Menswear Knitwear",
    description: "14-gauge seamless crewneck knitted from extra-fine Zegna Baruffa merino wool with ribbed cuffs and subtle saddle-shoulder detailing.",
    composition: "100% Extra-Fine Merino Wool (Cashmere-touch finish).",
    origin: "Spun & knitted in Piedmont, Italy.",
    image: EDITORIAL_IMAGES.fineMerinoCrewneck,
    gallery: [
      EDITORIAL_IMAGES.fineMerinoCrewneck,
      EDITORIAL_IMAGES.cashmereKnitwear
    ],
    colors: [
      { name: "Charcoal Slate", swatchClass: "bg-primary-container" },
      { name: "Warm Oatmeal", swatchClass: "bg-surface-variant" }
    ],
    sizes: [
      { label: "XS", available: true },
      { label: "S", available: true },
      { label: "M", available: true },
      { label: "L", available: true },
      { label: "XL", available: true }
    ],
    defaultSize: "M"
  },
  {
    id: "pleated-virgin-wool-trousers",
    name: "Pleated Virgin Wool Trousers",
    subtitle: "Deep Charcoal",
    department: "men",
    category: "tailoring",
    categoryLabel: "Tailoring",
    price: 320,
    collectionKicker: "Menswear Tailoring",
    description: "Relaxed full-leg trousers with deep double front pleats, side-tab waist adjusters, and crisp pressed creases for fluid movement.",
    composition: "100% Virgin Wool Flannel.",
    origin: "Tailored in Milan, Italy.",
    image: EDITORIAL_IMAGES.pleatedWoolTrousers,
    gallery: [
      EDITORIAL_IMAGES.pleatedWoolTrousers,
      EDITORIAL_IMAGES.mensTailoring
    ],
    colors: [
      { name: "Deep Charcoal", swatchClass: "bg-primary" },
      { name: "Muted Sand", swatchClass: "bg-surface-variant" }
    ],
    sizes: [
      { label: "XS", available: true },
      { label: "S", available: true },
      { label: "M", available: true },
      { label: "L", available: true },
      { label: "XL", available: false }
    ],
    defaultSize: "M"
  },
  {
    id: "oatmeal-cashmere-pullover",
    name: "Oatmeal Cashmere Pullover",
    subtitle: "Soft Ivory",
    department: "women",
    category: "knitwear",
    categoryLabel: "Knitwear",
    price: 420,
    isNewArrival: false,
    collectionKicker: "The Cashmere Edit",
    description: "Relaxed dropped-shoulder pullover spun from two-ply Inner Mongolian cashmere for weightless warmth and a softly brushed handfeel.",
    composition: "100% Grade-A Mongolian Cashmere.",
    origin: "Knitted in Northern Italy.",
    image: EDITORIAL_IMAGES.cashmereKnitwear,
    gallery: [
      EDITORIAL_IMAGES.cashmereKnitwear,
      EDITORIAL_IMAGES.cashmereCapsuleBanner
    ],
    colors: [
      { name: "Soft Ivory", swatchClass: "bg-surface-container-low" },
      { name: "Warm Camel", swatchClass: "bg-tertiary" }
    ],
    sizes: [
      { label: "XS", available: true },
      { label: "S", available: true },
      { label: "M", available: true },
      { label: "L", available: true },
      { label: "XL", available: false }
    ],
    defaultSize: "S"
  },
  {
    id: "camel-wool-wrap-coat",
    name: "Camel Wool Wrap Coat",
    subtitle: "Muted Camel",
    department: "women",
    category: "outerwear",
    categoryLabel: "Outerwear",
    price: 790,
    collectionKicker: "Atelier Icons",
    description: "Longline wrap coat crafted in double-faced virgin wool and cashmere with hand-pick-stitched lapels and a sweeping midi hem.",
    composition: "80% Virgin Wool, 20% Cashmere.",
    origin: "Crafted in Milan, Italy.",
    image: EDITORIAL_IMAGES.signatureOuterwear,
    gallery: [
      EDITORIAL_IMAGES.signatureOuterwear,
      EDITORIAL_IMAGES.cashmereBeltedCoat
    ],
    colors: [
      { name: "Muted Camel", swatchClass: "bg-tertiary" },
      { name: "Warm Oatmeal", swatchClass: "bg-surface-variant" }
    ],
    sizes: [
      { label: "XS", available: true },
      { label: "S", available: true },
      { label: "M", available: true },
      { label: "L", available: true },
      { label: "XL", available: false }
    ],
    defaultSize: "S"
  },
  {
    id: "wide-leg-tailored-trousers",
    name: "Wide-Leg Tailored Trousers",
    subtitle: "Charcoal Wool",
    department: "women",
    category: "dresses",
    categoryLabel: "Tailoring & Silk",
    price: 340,
    collectionKicker: "Fluid Silhouettes",
    description: "High-waisted wide-leg trousers in fluid tropical-weight wool crepe, finished with clean concealed hook-and-bar fastening.",
    composition: "100% Virgin Wool Crepe.",
    origin: "Tailored in Milan, Italy.",
    image: EDITORIAL_IMAGES.womensFluidSilhouettes,
    gallery: [
      EDITORIAL_IMAGES.womensFluidSilhouettes,
      EDITORIAL_IMAGES.ivorySilkDress
    ],
    colors: [
      { name: "Charcoal Wool", swatchClass: "bg-primary" },
      { name: "Champagne Ivory", swatchClass: "bg-surface-container-low" }
    ],
    sizes: [
      { label: "XS", available: true },
      { label: "S", available: true },
      { label: "M", available: true },
      { label: "L", available: true },
      { label: "XL", available: false }
    ],
    defaultSize: "S"
  },
  {
    id: "champagne-silk-blouse",
    name: "Champagne Silk Blouse",
    subtitle: "Champagne Cream",
    department: "women",
    category: "dresses",
    categoryLabel: "Dresses & Silk",
    price: 310,
    isNewArrival: false,
    collectionKicker: "Womenswear Silk",
    description: "Fluid long-sleeve blouse tailored from 22-momme mulberry silk satin with concealed placket, elongated cuffs, and delicate French seams.",
    composition: "100% Mulberry Silk Satin. Dry clean only.",
    origin: "Crafted in Como, Italy.",
    image: EDITORIAL_IMAGES.champagneBlouse,
    gallery: [
      EDITORIAL_IMAGES.champagneBlouse,
      EDITORIAL_IMAGES.ivorySilkDress
    ],
    colors: [
      { name: "Champagne Cream", swatchClass: "bg-surface-container-low" },
      { name: "Espresso Brown", swatchClass: "bg-secondary" }
    ],
    sizes: [
      { label: "XS", available: true },
      { label: "S", available: true },
      { label: "M", available: true },
      { label: "L", available: true }
    ],
    defaultSize: "S"
  },
  {
    id: "stone-silk-knit-polo",
    name: "Stone Silk-Merino Polo",
    subtitle: "Warm Stone",
    department: "men",
    category: "knitwear",
    categoryLabel: "Knitwear",
    price: 295,
    isNewArrival: false,
    collectionKicker: "Menswear Knitwear",
    description: "Open-placket long-sleeve knit polo spun from a luminous blend of extra-fine merino and mulberry silk with fine tubular rib trims.",
    composition: "70% Extra-Fine Merino Wool, 30% Mulberry Silk.",
    origin: "Knitted in Piedmont, Italy.",
    image: EDITORIAL_IMAGES.stoneKnitPolo,
    gallery: [
      EDITORIAL_IMAGES.stoneKnitPolo,
      EDITORIAL_IMAGES.fineMerinoCrewneck
    ],
    colors: [
      { name: "Warm Stone", swatchClass: "bg-surface-variant" },
      { name: "Charcoal Black", swatchClass: "bg-primary" }
    ],
    sizes: [
      { label: "S", available: true },
      { label: "M", available: true },
      { label: "L", available: true },
      { label: "XL", available: true }
    ],
    defaultSize: "M"
  },
  {
    id: "charcoal-virgin-wool-overcoat",
    name: "Charcoal Virgin Wool Overcoat",
    subtitle: "Deep Charcoal",
    department: "men",
    category: "outerwear",
    categoryLabel: "Outerwear",
    price: 760,
    isNewArrival: false,
    isFeatured: true,
    collectionKicker: "Menswear Atelier",
    description: "Tailored single-breasted longline overcoat cut from double-faced virgin wool melton with crisp notched lapels and horn button closure.",
    composition: "100% Double-Faced Virgin Wool; Cupro lining.",
    origin: "Tailored in Milan, Italy.",
    image: EDITORIAL_IMAGES.charcoalOvercoat,
    gallery: [
      EDITORIAL_IMAGES.charcoalOvercoat,
      EDITORIAL_IMAGES.mensTailoring
    ],
    colors: [
      { name: "Deep Charcoal", swatchClass: "bg-primary" },
      { name: "Muted Sand", swatchClass: "bg-surface-variant" }
    ],
    sizes: [
      { label: "S", available: true },
      { label: "M", available: true },
      { label: "L", available: true },
      { label: "XL", available: true }
    ],
    defaultSize: "M"
  }
];
const INITIAL_CART_ITEMS = [
  {
    productId: "cashmere-belted-coat",
    name: "Cashmere Belted Coat",
    color: "Warm Oatmeal",
    size: "S",
    price: 680,
    quantity: 1,
    image: EDITORIAL_IMAGES.cashmereBeltedCoat
  },
  {
    productId: "sand-tailored-blazer",
    name: "Sand Tailored Blazer",
    color: "Muted Beige",
    size: "M",
    price: 495,
    quantity: 1,
    image: EDITORIAL_IMAGES.sandTailoredBlazer
  }
];
const TRENDING_EDITS = [
  {
    id: "mens-tailoring-edit",
    kicker: "Menswear Edit",
    title: "Architectural Tailoring",
    description: "Structured charcoal blazers and relaxed wool trousers.",
    image: EDITORIAL_IMAGES.mensTailoring,
    targetRoute: "men"
  },
  {
    id: "womens-cashmere-edit",
    kicker: "Womenswear Edit",
    title: "Pure Cashmere Knitwear",
    description: "Weightless oatmeal knits spun in northern Italy.",
    image: EDITORIAL_IMAGES.cashmereKnitwear,
    targetRoute: "women"
  },
  {
    id: "signature-outerwear-edit",
    kicker: "Atelier Icons",
    title: "Signature Outerwear",
    description: "Timeless belted trenches and double-faced wool coats.",
    image: EDITORIAL_IMAGES.signatureOuterwear,
    targetRoute: "women"
  }
];
const formatCurrency = (amount) => "$" + amount.toLocaleString("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});
export {
  EDITORIAL_IMAGES,
  INITIAL_CART_ITEMS,
  PRODUCTS,
  TRENDING_EDITS,
  formatCurrency
};

const SEED_PRODUCTS = [
  {
    id: "cashmere-belted-coat",
    name: "Cashmere Belted Coat",
    subtitle: "Warm Oatmeal",
    department: "women",
    category: "outerwear",
    categoryLabel: "Outerwear",
    price: 680,
    stock: 14,
    isNewArrival: true,
    isFeatured: true,
    collectionKicker: "Autumn / Winter Atelier",
    description: "Tailored from double-faced Grade-A cashmere with hand-finished seams, a wide shawl collar, and a detachable tonal waist tie for an effortless, draped silhouette.",
    composition: "100% Traceable Cashmere. Specialist dry clean only.",
    origin: "Crafted in Milan, Italy.",
    image: "/src/assets/images/cashmere_belted_coat_1795928631291.jpg",
    gallery: [
      "/src/assets/images/cashmere_belted_coat_1795928631291.jpg",
      "/src/assets/images/atelier_hero_banner_1795928630778.jpg"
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
    defaultSize: "S",
    createdAt: "2026-11-01T10:00:00.000Z"
  },
  {
    id: "sand-tailored-blazer",
    name: "Sand Tailored Blazer",
    subtitle: "Muted Beige",
    department: "men",
    category: "tailoring",
    categoryLabel: "Tailoring",
    price: 495,
    stock: 19,
    isNewArrival: true,
    isFeatured: true,
    collectionKicker: "Menswear Atelier",
    description: "Unstructured single-breasted blazer cut from brushed Italian virgin wool with horn buttons, clean notched lapels, and breathable cupro half-lining.",
    composition: "100% Italian Virgin Wool; 100% Cupro sleeve lining.",
    origin: "Tailored in Biella, Italy.",
    image: "/src/assets/images/mens_tailored_blazer_1795928633093.jpg",
    gallery: [
      "/src/assets/images/mens_tailored_blazer_1795928633093.jpg",
      "/src/assets/images/atelier_hero_banner_1795928630778.jpg"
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
    defaultSize: "M",
    createdAt: "2026-11-02T10:00:00.000Z"
  },
  {
    id: "ivory-bias-silk-dress",
    name: "Ivory Bias Silk Dress",
    subtitle: "Champagne Ivory",
    department: "women",
    category: "dresses",
    categoryLabel: "Dresses & Silk",
    price: 390,
    stock: 11,
    isNewArrival: true,
    isFeatured: true,
    collectionKicker: "Womenswear Evening",
    description: "Cut on the true bias from heavy 30-momme mulberry silk charmeuse, featuring a fluid cowl neckline and clean French seams that drape naturally along the body.",
    composition: "100% Mulberry Silk Charmeuse. Dry clean only.",
    origin: "Finished in Como, Italy.",
    image: "/src/assets/images/ivory_silk_dress_1795928633223.jpg",
    gallery: [
      "/src/assets/images/ivory_silk_dress_1795928633223.jpg",
      "/src/assets/images/atelier_hero_banner_1795928630778.jpg"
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
    defaultSize: "S",
    createdAt: "2026-11-03T10:00:00.000Z"
  },
  {
    id: "atelier-calfskin-tote",
    name: "Atelier Calfskin Tote",
    subtitle: "Warm Taupe",
    department: "women",
    category: "accessories",
    categoryLabel: "Leather Goods",
    price: 540,
    stock: 9,
    isNewArrival: true,
    isFeatured: true,
    collectionKicker: "Leather Goods",
    description: "Architectural everyday tote sculpted from vegetable-tanned full-grain calfskin with hand-painted edges, suede interior lining, and concealed magnetic closure.",
    composition: "100% Full-Grain Italian Calfskin; Suede lining.",
    origin: "Handcrafted in Florence, Italy.",
    image: "/src/assets/images/atelier_calfskin_tote_1795928631948.jpg",
    gallery: [
      "/src/assets/images/atelier_calfskin_tote_1795928631948.jpg",
      "/src/assets/images/cashmere_belted_coat_1795928631291.jpg"
    ],
    colors: [
      { name: "Warm Taupe", swatchClass: "bg-tertiary" },
      { name: "Obsidian Black", swatchClass: "bg-primary" }
    ],
    sizes: [{ label: "OS", available: true }],
    defaultSize: "OS",
    createdAt: "2026-11-04T10:00:00.000Z"
  },
  {
    id: "espresso-suede-overshirt",
    name: "Espresso Suede Overshirt",
    subtitle: "Deep Espresso",
    department: "men",
    category: "outerwear",
    categoryLabel: "Outerwear",
    price: 590,
    stock: 13,
    isNewArrival: true,
    isFeatured: true,
    collectionKicker: "Menswear Atelier",
    description: "Supple Italian calf-suede overshirt cut with a clean point collar, concealed horn buttons, and architectural patch chest pockets.",
    composition: "100% Full-Grain Italian Suede; Cupro yoke lining.",
    origin: "Crafted in Florence, Italy.",
    image: "/src/assets/images/suede_atelier_overshirt_1795930595093.jpg",
    gallery: [
      "/src/assets/images/suede_atelier_overshirt_1795930595093.jpg",
      "/src/assets/images/double_breasted_charcoal_blazer_1795929013156.jpg"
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
    defaultSize: "M",
    createdAt: "2026-11-05T10:00:00.000Z"
  },
  {
    id: "ivory-cashmere-cardigan",
    name: "Ivory Cashmere Cardigan",
    subtitle: "Chalk Ivory",
    department: "women",
    category: "knitwear",
    categoryLabel: "Knitwear",
    price: 465,
    stock: 15,
    isNewArrival: true,
    isFeatured: true,
    collectionKicker: "The Cashmere Edit",
    description: "Relaxed ribbed cardigan knitted in heavy-gauge Mongolian cashmere with mother-of-pearl buttons and sculpted raglan sleeves.",
    composition: "100% Grade-A Mongolian Cashmere.",
    origin: "Knitted in Biella, Italy.",
    image: "/src/assets/images/ivory_cable_cardigan_1795930595937.jpg",
    gallery: [
      "/src/assets/images/ivory_cable_cardigan_1795930595937.jpg",
      "/src/assets/images/cashmere_knitwear_edit_1795928633237.jpg"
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
    defaultSize: "S",
    createdAt: "2026-11-06T10:00:00.000Z"
  },
  {
    id: "pleated-silk-midi-skirt",
    name: "Pleated Silk Midi Skirt",
    subtitle: "Warm Taupe",
    department: "women",
    category: "dresses",
    categoryLabel: "Dresses & Silk",
    price: 360,
    stock: 12,
    isNewArrival: true,
    isFeatured: false,
    collectionKicker: "Fluid Silhouettes",
    description: "Knife-pleated midi skirt tailored in matte silk crepe de chine with an elasticated silk-wrapped waistband and fluid sweeping hem.",
    composition: "100% Mulberry Silk Crepe de Chine.",
    origin: "Finished in Como, Italy.",
    image: "/src/assets/images/pleated_silk_midi_skirt_1795930595289.jpg",
    gallery: [
      "/src/assets/images/pleated_silk_midi_skirt_1795930595289.jpg",
      "/src/assets/images/ivory_silk_dress_1795928633223.jpg"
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
    defaultSize: "S",
    createdAt: "2026-11-07T10:00:00.000Z"
  },
  {
    id: "obsidian-chelsea-boots",
    name: "Obsidian Chelsea Boots",
    subtitle: "Polished Black",
    department: "men",
    category: "accessories",
    categoryLabel: "Leather Goods",
    price: 520,
    stock: 10,
    isNewArrival: true,
    isFeatured: false,
    collectionKicker: "Atelier Footwear",
    description: "Whole-cut Blake-stitched Chelsea boots formed from brushed French box calfskin with tonal elastic gussets and stacked leather soles.",
    composition: "100% French Box Calfskin; Leather & Vibram outsole.",
    origin: "Hand-lasted in Marche, Italy.",
    image: "/src/assets/images/obsidian_leather_boots_1795930596772.jpg",
    gallery: [
      "/src/assets/images/obsidian_leather_boots_1795930596772.jpg",
      "/src/assets/images/pleated_wool_trousers_men_1795929014223.jpg"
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
    defaultSize: "M",
    createdAt: "2026-11-08T10:00:00.000Z"
  },
  {
    id: "midnight-silk-evening-dress",
    name: "Midnight Silk Evening Dress",
    subtitle: "Espresso Obsidian",
    department: "women",
    category: "dresses",
    categoryLabel: "Dresses & Silk",
    price: 440,
    stock: 11,
    isNewArrival: true,
    isFeatured: true,
    collectionKicker: "Womenswear Evening",
    description: "Bias-cut midi evening dress draped from luminous 30-momme mulberry silk charmeuse with delicate rouleau straps and a fluid cowl neckline.",
    composition: "100% Mulberry Silk Charmeuse. Specialist dry clean.",
    origin: "Finished in Como, Italy.",
    image: "/src/assets/images/midnight_silk_slip_dress_1795931593000.jpg",
    gallery: [
      "/src/assets/images/midnight_silk_slip_dress_1795931593000.jpg",
      "/src/assets/images/ivory_silk_dress_1795928633223.jpg"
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
    defaultSize: "S",
    createdAt: "2026-11-09T10:00:00.000Z"
  },
  {
    id: "saddle-leather-crossbody",
    name: "Saddle Leather Crossbody",
    subtitle: "Burnished Saddle",
    department: "women",
    category: "accessories",
    categoryLabel: "Leather Goods",
    price: 490,
    stock: 14,
    isNewArrival: true,
    isFeatured: false,
    collectionKicker: "Leather Goods",
    description: "Structured everyday crossbody crafted from vegetable-tanned saddle calfskin with brushed brass clasp hardware and suede-lined interior gussets.",
    composition: "100% Full-Grain Italian Calfskin; Suede lining.",
    origin: "Handcrafted in Florence, Italy.",
    image: "/src/assets/images/saddle_leather_crossbody_1795931593422.jpg",
    gallery: [
      "/src/assets/images/saddle_leather_crossbody_1795931593422.jpg",
      "/src/assets/images/atelier_calfskin_tote_1795928631948.jpg"
    ],
    colors: [
      { name: "Burnished Saddle", swatchClass: "bg-secondary" },
      { name: "Obsidian Black", swatchClass: "bg-primary" }
    ],
    sizes: [{ label: "OS", available: true }],
    defaultSize: "OS",
    createdAt: "2026-11-10T10:00:00.000Z"
  },
  {
    id: "double-breasted-wool-blazer",
    name: "Double-Breasted Wool Blazer",
    subtitle: "Charcoal Black",
    department: "men",
    category: "tailoring",
    categoryLabel: "Tailoring",
    price: 740,
    stock: 8,
    isNewArrival: false,
    isFeatured: true,
    collectionKicker: "Menswear Tailoring",
    description: "Sharp peak-lapel double-breasted jacket built on a floating horsehair canvas for structured drape through the shoulders and an elongated waist.",
    composition: "100% Super 130s Virgin Wool. Dry clean only.",
    origin: "Tailored in Milan, Italy.",
    image: "/src/assets/images/double_breasted_charcoal_blazer_1795929013156.jpg",
    gallery: [
      "/src/assets/images/double_breasted_charcoal_blazer_1795929013156.jpg",
      "/src/assets/images/atelier_hero_banner_1795928630778.jpg"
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
    defaultSize: "M",
    createdAt: "2026-10-28T10:00:00.000Z"
  },
  {
    id: "gabardine-atelier-trench",
    name: "Gabardine Atelier Trench",
    subtitle: "Muted Sand",
    department: "men",
    category: "outerwear",
    categoryLabel: "Outerwear",
    price: 820,
    stock: 7,
    isNewArrival: false,
    isFeatured: false,
    collectionKicker: "Menswear Outerwear",
    description: "Water-repellent organic cotton gabardine trench with raglan sleeves, storm welt pockets, and a removable wool-blend warmer lining.",
    composition: "100% High-Density Organic Cotton Gabardine.",
    origin: "Crafted in Northern Italy.",
    image: "/src/assets/images/gabardine_trench_coat_1795929013198.jpg",
    gallery: [
      "/src/assets/images/gabardine_trench_coat_1795929013198.jpg",
      "/src/assets/images/atelier_hero_banner_1795928630778.jpg"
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
    defaultSize: "M",
    createdAt: "2026-10-27T10:00:00.000Z"
  },
  {
    id: "fine-merino-crewneck",
    name: "Fine Merino Crewneck",
    subtitle: "Charcoal Slate",
    department: "men",
    category: "knitwear",
    categoryLabel: "Knitwear",
    price: 260,
    stock: 24,
    isNewArrival: false,
    isFeatured: false,
    collectionKicker: "Menswear Knitwear",
    description: "14-gauge seamless crewneck knitted from extra-fine Zegna Baruffa merino wool with ribbed cuffs and subtle saddle-shoulder detailing.",
    composition: "100% Extra-Fine Merino Wool (Cashmere-touch finish).",
    origin: "Spun & knitted in Piedmont, Italy.",
    image: "/src/assets/images/merino_charcoal_crewneck_1795929013585.jpg",
    gallery: [
      "/src/assets/images/merino_charcoal_crewneck_1795929013585.jpg",
      "/src/assets/images/mens_tailored_blazer_1795928633093.jpg"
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
    defaultSize: "M",
    createdAt: "2026-10-25T10:00:00.000Z"
  },
  {
    id: "pleated-virgin-wool-trousers",
    name: "Pleated Virgin Wool Trousers",
    subtitle: "Deep Charcoal",
    department: "men",
    category: "tailoring",
    categoryLabel: "Tailoring",
    price: 320,
    stock: 16,
    isNewArrival: false,
    isFeatured: false,
    collectionKicker: "Menswear Tailoring",
    description: "Relaxed full-leg trousers with deep double front pleats, side-tab waist adjusters, and crisp pressed creases for fluid movement.",
    composition: "100% Virgin Wool Flannel.",
    origin: "Tailored in Milan, Italy.",
    image: "/src/assets/images/pleated_wool_trousers_men_1795929014223.jpg",
    gallery: [
      "/src/assets/images/pleated_wool_trousers_men_1795929014223.jpg",
      "/src/assets/images/double_breasted_charcoal_blazer_1795929013156.jpg"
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
    defaultSize: "M",
    createdAt: "2026-10-22T10:00:00.000Z"
  },
  {
    id: "oatmeal-cashmere-pullover",
    name: "Oatmeal Cashmere Pullover",
    subtitle: "Soft Ivory",
    department: "women",
    category: "knitwear",
    categoryLabel: "Knitwear",
    price: 420,
    stock: 18,
    isNewArrival: false,
    isFeatured: false,
    collectionKicker: "The Cashmere Edit",
    description: "Relaxed dropped-shoulder pullover spun from two-ply Inner Mongolian cashmere for weightless warmth and a softly brushed handfeel.",
    composition: "100% Grade-A Mongolian Cashmere.",
    origin: "Knitted in Northern Italy.",
    image: "/src/assets/images/cashmere_knitwear_edit_1795928633237.jpg",
    gallery: [
      "/src/assets/images/cashmere_knitwear_edit_1795928633237.jpg",
      "/src/assets/images/atelier_hero_banner_1795928630778.jpg"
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
    defaultSize: "S",
    createdAt: "2026-10-18T10:00:00.000Z"
  },
  {
    id: "camel-wool-wrap-coat",
    name: "Camel Wool Wrap Coat",
    subtitle: "Muted Camel",
    department: "women",
    category: "outerwear",
    categoryLabel: "Outerwear",
    price: 790,
    stock: 5,
    isNewArrival: false,
    isFeatured: false,
    collectionKicker: "Atelier Icons",
    description: "Longline wrap coat crafted in double-faced virgin wool and cashmere with hand-pick-stitched lapels and a sweeping midi hem.",
    composition: "80% Virgin Wool, 20% Cashmere.",
    origin: "Crafted in Milan, Italy.",
    image: "/src/assets/images/camel_wool_wrap_coat_1795929013583.jpg",
    gallery: [
      "/src/assets/images/camel_wool_wrap_coat_1795929013583.jpg",
      "/src/assets/images/atelier_hero_banner_1795928630778.jpg"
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
    defaultSize: "S",
    createdAt: "2026-10-15T10:00:00.000Z"
  },
  {
    id: "wide-leg-tailored-trousers",
    name: "Wide-Leg Tailored Trousers",
    subtitle: "Charcoal Wool",
    department: "women",
    category: "dresses",
    categoryLabel: "Tailoring & Silk",
    price: 340,
    stock: 21,
    isNewArrival: false,
    isFeatured: false,
    collectionKicker: "Fluid Silhouettes",
    description: "High-waisted wide-leg trousers in fluid tropical-weight wool crepe, finished with clean concealed hook-and-bar fastening.",
    composition: "100% Virgin Wool Crepe.",
    origin: "Tailored in Milan, Italy.",
    image: "/src/assets/images/wide_leg_ivory_silk_tailoring_1795929015357.jpg",
    gallery: [
      "/src/assets/images/wide_leg_ivory_silk_tailoring_1795929015357.jpg",
      "/src/assets/images/cashmere_knitwear_edit_1795928633237.jpg"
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
    defaultSize: "S",
    createdAt: "2026-10-12T10:00:00.000Z"
  },
  {
    id: "champagne-silk-blouse",
    name: "Champagne Silk Blouse",
    subtitle: "Champagne Cream",
    department: "women",
    category: "dresses",
    categoryLabel: "Dresses & Silk",
    price: 310,
    stock: 17,
    isNewArrival: false,
    isFeatured: false,
    collectionKicker: "Womenswear Silk",
    description: "Fluid long-sleeve blouse tailored from 22-momme mulberry silk satin with concealed placket, elongated cuffs, and delicate French seams.",
    composition: "100% Mulberry Silk Satin. Dry clean only.",
    origin: "Crafted in Como, Italy.",
    image: "/src/assets/images/champagne_silk_blouse_1795930597222.jpg",
    gallery: [
      "/src/assets/images/champagne_silk_blouse_1795930597222.jpg",
      "/src/assets/images/ivory_silk_dress_1795928633223.jpg"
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
    defaultSize: "S",
    createdAt: "2026-10-11T10:00:00.000Z"
  },
  {
    id: "stone-silk-knit-polo",
    name: "Stone Silk-Merino Polo",
    subtitle: "Warm Stone",
    department: "men",
    category: "knitwear",
    categoryLabel: "Knitwear",
    price: 295,
    stock: 22,
    isNewArrival: false,
    isFeatured: false,
    collectionKicker: "Menswear Knitwear",
    description: "Open-placket long-sleeve knit polo spun from a luminous blend of extra-fine merino and mulberry silk with fine tubular rib trims.",
    composition: "70% Extra-Fine Merino Wool, 30% Mulberry Silk.",
    origin: "Knitted in Piedmont, Italy.",
    image: "/src/assets/images/stone_knit_polo_1795930598289.jpg",
    gallery: [
      "/src/assets/images/stone_knit_polo_1795930598289.jpg",
      "/src/assets/images/merino_charcoal_crewneck_1795929013585.jpg"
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
    defaultSize: "M",
    createdAt: "2026-10-10T10:00:00.000Z"
  },
  {
    id: "charcoal-virgin-wool-overcoat",
    name: "Charcoal Virgin Wool Overcoat",
    subtitle: "Deep Charcoal",
    department: "men",
    category: "outerwear",
    categoryLabel: "Outerwear",
    price: 760,
    stock: 12,
    isNewArrival: false,
    isFeatured: true,
    collectionKicker: "Menswear Atelier",
    description: "Tailored single-breasted longline overcoat cut from double-faced virgin wool melton with crisp notched lapels and horn button closure.",
    composition: "100% Double-Faced Virgin Wool; Cupro lining.",
    origin: "Tailored in Milan, Italy.",
    image: "/src/assets/images/charcoal_wool_overcoat_1795931592646.jpg",
    gallery: [
      "/src/assets/images/charcoal_wool_overcoat_1795931592646.jpg",
      "/src/assets/images/double_breasted_charcoal_blazer_1795929013156.jpg"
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
    defaultSize: "M",
    createdAt: "2026-10-09T10:00:00.000Z"
  }
];
const SEED_ORDERS = [
  {
    id: "ord-8492",
    orderNumber: "#SN-2026-8492",
    userId: null,
    customerEmail: "claire.dubois@atelier.com",
    customerName: "Claire Dubois",
    shippingAddress: {
      email: "claire.dubois@atelier.com",
      firstName: "Claire",
      lastName: "Dubois",
      street: "418 Broome Street, Apt 4B",
      city: "New York",
      state: "NY",
      postalCode: "10013"
    },
    items: [
      {
        productId: "cashmere-belted-coat",
        name: "Cashmere Belted Coat",
        color: "Warm Oatmeal",
        size: "S",
        price: 680,
        quantity: 1,
        image: SEED_PRODUCTS[0].image
      },
      {
        productId: "sand-tailored-blazer",
        name: "Sand Tailored Blazer",
        color: "Muted Beige",
        size: "M",
        price: 495,
        quantity: 1,
        image: SEED_PRODUCTS[1].image
      }
    ],
    subtotal: 1175,
    shippingFee: 0,
    total: 1175,
    status: "confirmed",
    estimatedDelivery: "November 27 \u2013 November 28, 2026",
    createdAt: "2026-11-24T14:20:00.000Z"
  },
  {
    id: "ord-8491",
    orderNumber: "#SN-2026-8491",
    userId: null,
    customerEmail: "julian.mercer@studio.co",
    customerName: "Julian Mercer",
    shippingAddress: {
      email: "julian.mercer@studio.co",
      firstName: "Julian",
      lastName: "Mercer",
      street: "72 Mercer Street, Suite 3A",
      city: "New York",
      state: "NY",
      postalCode: "10012"
    },
    items: [
      {
        productId: "gabardine-atelier-trench",
        name: "Gabardine Atelier Trench",
        color: "Muted Sand",
        size: "M",
        price: 820,
        quantity: 1,
        image: "/src/assets/images/gabardine_trench_coat_1795929013198.jpg"
      }
    ],
    subtotal: 820,
    shippingFee: 0,
    total: 820,
    status: "shipped",
    estimatedDelivery: "November 26 \u2013 November 27, 2026",
    createdAt: "2026-11-22T11:05:00.000Z"
  },
  {
    id: "ord-8489",
    orderNumber: "#SN-2026-8489",
    userId: null,
    customerEmail: "elena.rossi@milano.it",
    customerName: "Elena Rossi",
    shippingAddress: {
      email: "elena.rossi@milano.it",
      firstName: "Elena",
      lastName: "Rossi",
      street: "19 Crosby Street",
      city: "New York",
      state: "NY",
      postalCode: "10013"
    },
    items: [
      {
        productId: "ivory-bias-silk-dress",
        name: "Ivory Bias Silk Dress",
        color: "Champagne Ivory",
        size: "S",
        price: 390,
        quantity: 1,
        image: SEED_PRODUCTS[2].image
      },
      {
        productId: "atelier-calfskin-tote",
        name: "Atelier Calfskin Tote",
        color: "Warm Taupe",
        size: "OS",
        price: 540,
        quantity: 1,
        image: SEED_PRODUCTS[3].image
      }
    ],
    subtotal: 930,
    shippingFee: 0,
    total: 930,
    status: "delivered",
    estimatedDelivery: "November 21, 2026",
    createdAt: "2026-11-18T16:40:00.000Z"
  }
];
const SEED_SUBSCRIBERS = [
  {
    id: "sub-1",
    email: "claire.dubois@atelier.com",
    createdAt: "2026-11-20T09:15:00.000Z"
  },
  {
    id: "sub-2",
    email: "julian.mercer@studio.co",
    createdAt: "2026-11-22T11:00:00.000Z"
  },
  {
    id: "sub-3",
    email: "elena.rossi@milano.it",
    createdAt: "2026-11-23T18:30:00.000Z"
  }
];
export {
  SEED_ORDERS,
  SEED_PRODUCTS,
  SEED_SUBSCRIBERS
};

/* ==========================================================================
   Tala Tech — Product catalogue (sample data)
   All brands and products are fictional, created for this prototype.
   Photos: Unsplash (hotlinked). A local SVG fallback is used when offline.
   ========================================================================== */
(function () {
  'use strict';

  const img = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&h=900&q=75`;
  // Focal-point crop of the same photo, used as a "detail" view in the gallery
  const zoom = (id, x, y, z) =>
    `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&h=900&q=75&crop=focalpoint&fp-x=${x}&fp-y=${y}&fp-z=${z}`;

  const categories = [
    { id: 'audio', name: 'Audio', icon: 'headphones', blurb: 'Headphones, earbuds & mics' },
    { id: 'wearables', name: 'Wearables', icon: 'watch', blurb: 'Smartwatches & trackers' },
    { id: 'mobile', name: 'Mobile', icon: 'smartphone', blurb: 'Phones & tablets' },
    { id: 'computing', name: 'Computing', icon: 'laptop', blurb: 'Laptops, monitors & peripherals' },
    { id: 'cameras', name: 'Cameras & Drones', icon: 'camera', blurb: 'Capture every moment' },
    { id: 'gaming', name: 'Gaming & VR', icon: 'gamepad', blurb: 'Controllers & headsets' }
  ];

  const products = [
    {
      id: 'aurora-anc-headphones', name: 'Aurora ANC Wireless Headphones', brand: 'Tala Audio', category: 'audio',
      price: 7499, oldPrice: 8990, rating: 4.8, reviewCount: 412, stock: 24, added: '2026-11-20', featured: true,
      tags: ['wireless', 'noise-cancelling', 'bluetooth', 'travel', 'over-ear', 'premium'],
      colors: [{ name: 'Midnight', hex: '#1d1f24' }, { name: 'Sand', hex: '#d8cbb5' }],
      images: [img('1618366712010-f4ae9c647dcb'), zoom('1618366712010-f4ae9c647dcb', 0.35, 0.5, 1.8)],
      short: 'Adaptive noise cancelling with 40-hour battery life.',
      description: 'Shut out the jeepney horns and the office chatter. Aurora uses four beam-forming microphones and adaptive noise cancelling that tunes itself to your surroundings every second. Plush memory-foam cushions keep long commutes comfortable, while a fast-charge mode gives you five hours of playback from a 10-minute top-up.',
      specs: { 'Driver': '40 mm dynamic', 'Noise cancelling': 'Adaptive hybrid ANC', 'Battery life': 'Up to 40 hours (ANC off)', 'Charging': 'USB-C, 10 min = 5 hrs', 'Connectivity': 'Bluetooth 5.3, multipoint', 'Weight': '254 g', 'Warranty': '1 year Tala Care' }
    },
    {
      id: 'sunburst-on-ear', name: 'Sunburst On-Ear Headphones', brand: 'Tala Audio', category: 'audio',
      price: 3299, oldPrice: null, rating: 4.5, reviewCount: 186, stock: 40, added: '2026-08-02', featured: false,
      tags: ['wireless', 'bluetooth', 'on-ear', 'lightweight', 'student'],
      colors: [{ name: 'Onyx', hex: '#202124' }],
      images: [img('1505740420928-5e560c06d30e'), zoom('1505740420928-5e560c06d30e', 0.5, 0.45, 1.7)],
      short: 'Foldable, lightweight on-ears with punchy bass.',
      description: 'Sunburst folds flat into any school bag and weighs barely 180 grams. Tuned for punchy, energetic bass, it pairs instantly with your phone and lasts a full week of classes on a single charge. The built-in mic is clear enough for online classes and calls.',
      specs: { 'Driver': '32 mm dynamic', 'Battery life': 'Up to 30 hours', 'Charging': 'USB-C', 'Connectivity': 'Bluetooth 5.2', 'Foldable': 'Yes', 'Weight': '182 g', 'Warranty': '1 year Tala Care' }
    },
    {
      id: 'pulse-pods-pro', name: 'Pulse Pods Pro', brand: 'Tala Audio', category: 'audio',
      price: 4990, oldPrice: 5790, rating: 4.7, reviewCount: 538, stock: 6, added: '2026-12-01', featured: true,
      tags: ['wireless', 'earbuds', 'noise-cancelling', 'bluetooth', 'workout', 'premium'],
      colors: [{ name: 'Pearl White', hex: '#f1f1ee' }],
      images: [img('1572569511254-d8f925fe2cbb'), zoom('1572569511254-d8f925fe2cbb', 0.5, 0.5, 1.8)],
      short: 'True-wireless earbuds with ANC and IPX4 sweat resistance.',
      description: 'Pulse Pods Pro pack active noise cancelling, transparency mode and spatial audio into a pocketable charging case. Three ear-tip sizes and an IPX4 rating make them ready for the gym or a rainy-season commute. Touch controls let you skip tracks and take calls without reaching for your phone.',
      specs: { 'Noise cancelling': 'Active ANC + transparency', 'Battery life': '7 hrs buds / 28 hrs with case', 'Water resistance': 'IPX4', 'Charging': 'USB-C & wireless Qi', 'Connectivity': 'Bluetooth 5.3', 'Warranty': '1 year Tala Care' }
    },
    {
      id: 'breeze-buds-lite', name: 'Breeze Buds Lite', brand: 'Tala Audio', category: 'audio',
      price: 1899, oldPrice: 2290, rating: 4.3, reviewCount: 921, stock: 75, added: '2026-06-14', featured: false,
      tags: ['wireless', 'earbuds', 'bluetooth', 'budget', 'student', 'lightweight'],
      colors: [{ name: 'Graphite', hex: '#3a3b3f' }, { name: 'Cloud', hex: '#e9e7e3' }],
      images: [img('1590658268037-6bf12165a8df'), zoom('1590658268037-6bf12165a8df', 0.5, 0.5, 1.6)],
      short: 'Everyday earbuds with 24-hour total battery.',
      description: 'Great sound does not have to be expensive. Breeze Buds Lite deliver balanced audio, a stable Bluetooth 5.3 connection and a compact case that slips into any pocket. Low-latency mode keeps video and mobile games in sync.',
      specs: { 'Battery life': '6 hrs buds / 24 hrs with case', 'Water resistance': 'IPX4', 'Charging': 'USB-C', 'Connectivity': 'Bluetooth 5.3', 'Latency mode': '60 ms gaming mode', 'Warranty': '6 months Tala Care' }
    },
    {
      id: 'studiocast-usb-mic', name: 'StudioCast USB Microphone', brand: 'Tala Pro', category: 'audio',
      price: 5490, oldPrice: null, rating: 4.6, reviewCount: 143, stock: 18, added: '2026-09-28', featured: false,
      tags: ['microphone', 'streaming', 'podcast', 'usb', 'creator', 'work-from-home'],
      colors: [{ name: 'Matte Black', hex: '#18181b' }],
      images: [img('1590602847861-f357a9332bbc'), zoom('1590602847861-f357a9332bbc', 0.5, 0.4, 1.7)],
      short: 'Broadcast-quality cardioid mic for streamers and podcasters.',
      description: 'StudioCast captures warm, studio-quality vocals with a cardioid pattern that ignores keyboard clicks and room noise. Plug it in via USB-C and start recording — no drivers needed. A built-in headphone jack with zero-latency monitoring lets you hear yourself exactly as your audience does.',
      specs: { 'Capsule': '16 mm condenser', 'Polar pattern': 'Cardioid', 'Sample rate': '24-bit / 96 kHz', 'Connection': 'USB-C (plug & play)', 'Monitoring': '3.5 mm zero-latency', 'Warranty': '1 year Tala Care' }
    },
    {
      id: 'retro-chrome-headphones', name: 'Retro Chrome Studio Headphones', brand: 'Tala Audio', category: 'audio',
      price: 2750, oldPrice: 3200, rating: 4.4, reviewCount: 77, stock: 0, added: '2026-03-11', featured: false,
      tags: ['wired', 'over-ear', 'studio', 'creator', 'retro'],
      colors: [{ name: 'Chrome', hex: '#c9ccd1' }],
      images: [img('1484704849700-f032a568e944'), zoom('1484704849700-f032a568e944', 0.45, 0.5, 1.6)],
      short: 'Wired studio monitors with a polished retro finish.',
      description: 'Flat, accurate sound for mixing, editing and focused listening. The detachable braided cable and swivelling ear cups make these a durable companion for home studios. Currently restocking — add it to your saved items to keep an eye on it.',
      specs: { 'Driver': '45 mm neodymium', 'Frequency response': '15 Hz – 28 kHz', 'Impedance': '38 Ω', 'Cable': '3 m detachable braided', 'Weight': '290 g', 'Warranty': '1 year Tala Care' }
    },
    {
      id: 'tala-watch-s2', name: 'Tala Watch S2', brand: 'Tala Wear', category: 'wearables',
      price: 9990, oldPrice: 11990, rating: 4.7, reviewCount: 367, stock: 15, added: '2026-11-05', featured: true,
      tags: ['smartwatch', 'fitness', 'health', 'gps', 'bluetooth', 'premium'],
      colors: [{ name: 'Midnight', hex: '#1f2228' }, { name: 'Silver', hex: '#d5d7da' }],
      images: [img('1546868871-7041f2a55e12'), zoom('1546868871-7041f2a55e12', 0.5, 0.45, 1.6)],
      short: 'AMOLED smartwatch with GPS, heart-rate and SpO₂ tracking.',
      description: 'Tala Watch S2 is your health coach, wallet reminder and notification hub in one. Track runs with built-in GPS, monitor heart rate, sleep and blood oxygen around the clock, and reply to messages from your wrist. The 1.9" always-on AMOLED stays readable even under the midday sun.',
      specs: { 'Display': '1.9" AMOLED, always-on', 'Sensors': 'Heart rate, SpO₂, accelerometer, GPS', 'Battery life': 'Up to 7 days', 'Water resistance': '5 ATM', 'Compatibility': 'Android 9+ / iOS 15+', 'Warranty': '1 year Tala Care' }
    },
    {
      id: 'tala-watch-sport', name: 'Tala Watch Sport', brand: 'Tala Wear', category: 'wearables',
      price: 6490, oldPrice: null, rating: 4.5, reviewCount: 208, stock: 32, added: '2026-07-19', featured: false,
      tags: ['smartwatch', 'fitness', 'workout', 'bluetooth', 'lightweight'],
      colors: [{ name: 'Ocean Blue', hex: '#2f6fb5' }, { name: 'Black', hex: '#1d1d1f' }],
      images: [img('1631281956016-3cdc1b2fe5fb'), zoom('1631281956016-3cdc1b2fe5fb', 0.55, 0.45, 1.6)],
      short: 'Light, durable fitness watch with 100+ workout modes.',
      description: 'Built for basketball courts, morning jogs and zumba sessions. Tala Watch Sport auto-detects workouts, tracks steps and calories, and nudges you to move after long study sessions. The soft sport band is sweat-proof and quick to swap.',
      specs: { 'Display': '1.75" AMOLED', 'Workout modes': '100+', 'Battery life': 'Up to 10 days', 'Water resistance': '5 ATM', 'Weight': '32 g (without band)', 'Warranty': '1 year Tala Care' }
    },
    {
      id: 'classic-hybrid-watch', name: 'Classic Hybrid Watch', brand: 'Tala Wear', category: 'wearables',
      price: 4290, oldPrice: 4990, rating: 4.2, reviewCount: 64, stock: 9, added: '2026-05-08', featured: false,
      tags: ['smartwatch', 'hybrid', 'minimal', 'fitness', 'lightweight'],
      colors: [{ name: 'Chalk', hex: '#ecebe7' }],
      images: [img('1523275335684-37898b6baf30'), zoom('1523275335684-37898b6baf30', 0.5, 0.5, 1.8)],
      short: 'Analog looks with step, sleep and notification tracking.',
      description: 'Real watch hands with smart features hidden inside. The Classic Hybrid counts steps, tracks sleep and gently vibrates for calls and messages, all while lasting up to six months on a coin-cell battery. A clean, minimalist face goes with office wear and weekend outfits alike.',
      specs: { 'Movement': 'Analog with smart sensors', 'Tracking': 'Steps, sleep, notifications', 'Battery life': 'Up to 6 months', 'Water resistance': '3 ATM', 'Case': '40 mm stainless steel', 'Warranty': '1 year Tala Care' }
    },
    {
      id: 'tala-phone-x1', name: 'Tala Phone X1', brand: 'Tala Mobile', category: 'mobile',
      price: 18990, oldPrice: 21990, rating: 4.6, reviewCount: 289, stock: 12, added: '2026-11-28', featured: true,
      tags: ['smartphone', '5g', 'camera', 'premium', 'android'],
      colors: [{ name: 'Starlight Blue', hex: '#8fb6d9' }, { name: 'Obsidian', hex: '#202226' }],
      images: [img('1511707171634-5f897ff02aa9'), zoom('1511707171634-5f897ff02aa9', 0.5, 0.5, 1.5)],
      short: '6.5" 120 Hz display, 50 MP camera and 5G.',
      description: 'The X1 is our flagship for everyday power users. A 120 Hz display keeps scrolling silky, the 50 MP main camera handles low light at night markets, and a 5,000 mAh battery comfortably lasts a full day. Includes 2 years of OS updates and a free clear case in the box.',
      specs: { 'Display': '6.5" OLED, 120 Hz', 'Processor': 'Octa-core 4 nm', 'Memory': '8 GB RAM / 256 GB storage', 'Camera': '50 MP main + 12 MP ultra-wide', 'Battery': '5,000 mAh, 45 W charging', 'Network': '5G, dual SIM', 'Warranty': '1 year Tala Care' }
    },
    {
      id: 'tala-phone-lite', name: 'Tala Phone Lite', brand: 'Tala Mobile', category: 'mobile',
      price: 9490, oldPrice: null, rating: 4.3, reviewCount: 455, stock: 48, added: '2026-04-22', featured: false,
      tags: ['smartphone', 'budget', 'student', 'android', 'camera'],
      colors: [{ name: 'Graphite', hex: '#3b3d42' }, { name: 'Mint', hex: '#bfe0cf' }],
      images: [img('1598327105666-5b89351aff97'), zoom('1598327105666-5b89351aff97', 0.5, 0.45, 1.5)],
      short: 'Reliable everyday phone with a 2-day battery.',
      description: 'Everything you need for school, work and staying in touch. Tala Phone Lite offers a bright 6.6" screen, a dependable 48 MP camera and a 6,000 mAh battery that easily lasts two days. Expandable storage means space for all your photos and offline videos.',
      specs: { 'Display': '6.6" LCD, 90 Hz', 'Memory': '6 GB RAM / 128 GB storage', 'Camera': '48 MP main', 'Battery': '6,000 mAh, 18 W charging', 'Storage expansion': 'microSD up to 1 TB', 'Warranty': '1 year Tala Care' }
    },
    {
      id: 'slate-11-tablet', name: 'Slate 11 Tablet', brand: 'Tala Mobile', category: 'mobile',
      price: 15990, oldPrice: 17490, rating: 4.5, reviewCount: 132, stock: 20, added: '2026-10-09', featured: false,
      tags: ['tablet', 'student', 'work-from-home', 'android', 'creator'],
      colors: [{ name: 'Space Gray', hex: '#5b5e63' }],
      images: [img('1544244015-0df4b3ffc6b0'), zoom('1544244015-0df4b3ffc6b0', 0.5, 0.5, 1.5)],
      short: '11" 2K tablet for notes, classes and streaming.',
      description: 'A big, sharp 11-inch 2K display makes online classes, e-books and streaming a joy. Quad speakers fill the room, and stylus support (sold separately) turns Slate 11 into a digital notebook. Split-screen lets you watch a lecture and take notes at the same time.',
      specs: { 'Display': '11" 2K IPS, 90 Hz', 'Memory': '8 GB RAM / 128 GB storage', 'Speakers': 'Quad stereo', 'Battery': '8,000 mAh', 'Stylus': 'Supported (sold separately)', 'Warranty': '1 year Tala Care' }
    },
    {
      id: 'aerobook-14', name: 'AeroBook 14 Laptop', brand: 'Tala Compute', category: 'computing',
      price: 42990, oldPrice: 47990, rating: 4.7, reviewCount: 198, stock: 7, added: '2026-11-15', featured: true,
      tags: ['laptop', 'work-from-home', 'student', 'creator', 'premium', 'lightweight'],
      colors: [{ name: 'Silver', hex: '#cfd2d6' }],
      images: [img('1496181133206-80ce9b88a853'), zoom('1496181133206-80ce9b88a853', 0.5, 0.45, 1.5)],
      short: 'Thin 1.2 kg laptop with all-day battery.',
      description: 'AeroBook 14 is built for thesis season and long workdays. An efficient processor and 16 GB of RAM keep dozens of browser tabs and design apps running smoothly, while the aluminium body weighs only 1.2 kg. The 2.8K display is colour-accurate for photo editing and presentations.',
      specs: { 'Display': '14" 2.8K IPS, 100% sRGB', 'Processor': '10-core mobile processor', 'Memory': '16 GB RAM / 512 GB SSD', 'Battery': 'Up to 14 hours', 'Ports': '2× USB-C, USB-A, HDMI, 3.5 mm', 'Weight': '1.2 kg', 'Warranty': '2 years Tala Care' }
    },
    {
      id: 'vista-24-monitor', name: 'Vista 24" 4K Monitor', brand: 'Tala Compute', category: 'computing',
      price: 16490, oldPrice: null, rating: 4.6, reviewCount: 96, stock: 14, added: '2026-09-03', featured: false,
      tags: ['monitor', 'work-from-home', 'creator', 'usb-c', 'desk-setup'],
      colors: [{ name: 'White', hex: '#f2f2f0' }],
      images: [img('1527443224154-c4a3942d3acf'), zoom('1527443224154-c4a3942d3acf', 0.5, 0.4, 1.5)],
      short: '4K USB-C monitor with 65 W laptop charging.',
      description: 'One cable does it all: Vista connects to your laptop over USB-C, carries display, data and 65 W of charging power. The 4K panel is sharp enough for spreadsheets and photo editing, and the height-adjustable stand keeps your posture healthy.',
      specs: { 'Panel': '24" 4K IPS, 60 Hz', 'Colour': '99% sRGB', 'Connectivity': 'USB-C (65 W), HDMI, DisplayPort', 'Stand': 'Height, tilt & swivel', 'VESA': '100 × 100', 'Warranty': '2 years Tala Care' }
    },
    {
      id: 'whisper-keyboard', name: 'Whisper Low-Profile Keyboard', brand: 'Tala Compute', category: 'computing',
      price: 2490, oldPrice: 2990, rating: 4.5, reviewCount: 233, stock: 36, added: '2026-10-21', featured: false,
      tags: ['keyboard', 'wireless', 'bluetooth', 'work-from-home', 'desk-setup', 'minimal'],
      colors: [{ name: 'Snow', hex: '#f3f3f1' }],
      images: [img('1587829741301-dc798b83add3'), zoom('1587829741301-dc798b83add3', 0.5, 0.5, 1.7)],
      short: 'Quiet, slim wireless keyboard for up to 3 devices.',
      description: 'Type all night without waking your roommates. Whisper\'s low-profile scissor keys are near-silent and comfortable, and you can switch between laptop, tablet and phone with a single key. One charge lasts up to three months.',
      specs: { 'Layout': 'Full-size, 104 keys', 'Switch type': 'Low-profile scissor', 'Connectivity': 'Bluetooth (3 devices) + 2.4 GHz', 'Battery': 'Up to 3 months', 'Charging': 'USB-C', 'Warranty': '1 year Tala Care' }
    },
    {
      id: 'silent-glide-mouse', name: 'Silent Glide Wireless Mouse', brand: 'Tala Compute', category: 'computing',
      price: 899, oldPrice: 1190, rating: 4.4, reviewCount: 612, stock: 120, added: '2026-02-17', featured: false,
      tags: ['mouse', 'wireless', 'budget', 'student', 'desk-setup', 'minimal'],
      colors: [{ name: 'Charcoal', hex: '#3a3b3e' }, { name: 'Snow', hex: '#f3f3f1' }],
      images: [img('1527864550417-7fd91fc51a46'), zoom('1527864550417-7fd91fc51a46', 0.5, 0.5, 1.6)],
      short: 'Silent-click ergonomic mouse with 18-month battery.',
      description: 'A comfortable, contoured mouse with silent clicks that keeps libraries and late-night study sessions peaceful. The 2.4 GHz receiver tucks inside the mouse for travel, and one AA battery lasts up to 18 months.',
      specs: { 'Sensor': 'Optical, up to 2400 DPI', 'Buttons': '3 (silent click)', 'Connectivity': '2.4 GHz USB receiver', 'Battery': '1× AA, up to 18 months', 'Weight': '78 g', 'Warranty': '6 months Tala Care' }
    },
    {
      id: 'commuter-tech-backpack', name: 'Commuter Tech Backpack', brand: 'Tala Gear', category: 'computing',
      price: 2190, oldPrice: null, rating: 4.6, reviewCount: 174, stock: 3, added: '2026-12-05', featured: false,
      tags: ['backpack', 'travel', 'student', 'water-resistant', 'laptop-accessory'],
      colors: [{ name: 'Navy', hex: '#1f2a44' }],
      images: [img('1553062407-98eeb64c6a62'), zoom('1553062407-98eeb64c6a62', 0.5, 0.45, 1.5)],
      short: 'Water-resistant backpack with padded 15.6" laptop sleeve.',
      description: 'Rainy season ready. The Commuter backpack is made from water-resistant recycled fabric, with a suspended laptop sleeve, a quick-access pocket for your phone and IDs, and a hidden anti-theft compartment on the back panel. Fits laptops up to 15.6".',
      specs: { 'Capacity': '22 L', 'Laptop sleeve': 'Up to 15.6", padded', 'Material': 'Water-resistant recycled polyester', 'Features': 'Anti-theft pocket, luggage strap', 'Weight': '0.85 kg', 'Warranty': '1 year Tala Care' }
    },
    {
      id: 'snap-instant-camera', name: 'Snap Instant Camera', brand: 'Tala Capture', category: 'cameras',
      price: 4690, oldPrice: 5290, rating: 4.5, reviewCount: 158, stock: 22, added: '2026-08-30', featured: true,
      tags: ['camera', 'instant', 'retro', 'gift', 'creator'],
      colors: [{ name: 'Classic White', hex: '#efeee9' }],
      images: [img('1526170375885-4d8ecf77b99f'), zoom('1526170375885-4d8ecf77b99f', 0.5, 0.5, 1.6)],
      short: 'Print-in-seconds instant camera with auto exposure.',
      description: 'Turn birthdays, debuts and barkada trips into keepsakes you can hold. Snap prints credit-card-sized photos in seconds, with automatic exposure and a built-in flash for indoor parties. A selfie mirror helps you frame the perfect group shot.',
      specs: { 'Print size': '54 × 86 mm', 'Exposure': 'Automatic', 'Flash': 'Built-in, always-on', 'Power': '2× AA batteries', 'Extras': 'Selfie mirror, close-up lens', 'Warranty': '1 year Tala Care' }
    },
    {
      id: 'skylark-4k-drone', name: 'SkyLark 4K Drone', brand: 'Tala Capture', category: 'cameras',
      price: 24990, oldPrice: 27990, rating: 4.8, reviewCount: 88, stock: 5, added: '2026-10-30', featured: true,
      tags: ['drone', 'camera', '4k', 'travel', 'creator', 'premium', 'gps'],
      colors: [{ name: 'Arctic White', hex: '#f4f4f2' }],
      images: [img('1473968512647-3e447244af8f'), zoom('1473968512647-3e447244af8f', 0.5, 0.45, 2)],
      short: 'Foldable 4K drone with 3-axis gimbal and 30-min flights.',
      description: 'Capture island hopping and mountain sunrises from above. SkyLark records stabilised 4K/60fps video on a 3-axis gimbal, flies for up to 30 minutes, and returns home automatically when the battery runs low. Obstacle sensors make it beginner-friendly.',
      specs: { 'Video': '4K/60fps, HDR', 'Gimbal': '3-axis mechanical', 'Flight time': 'Up to 30 minutes', 'Range': '6 km video transmission', 'Safety': 'GPS return-to-home, obstacle sensing', 'Weight': '249 g', 'Warranty': '1 year Tala Care' }
    },
    {
      id: 'pro-wireless-controller', name: 'Pro Wireless Controller', brand: 'Tala Play', category: 'gaming',
      price: 3490, oldPrice: null, rating: 4.6, reviewCount: 301, stock: 28, added: '2026-09-15', featured: false,
      tags: ['controller', 'gaming', 'wireless', 'bluetooth', 'pc'],
      colors: [{ name: 'White', hex: '#f2f2f2' }, { name: 'Black', hex: '#1b1b1d' }],
      images: [img('1606144042614-b2417e99c4e3'), zoom('1606144042614-b2417e99c4e3', 0.45, 0.4, 1.8)],
      short: 'Low-latency controller for PC, Android and TV.',
      description: 'Hall-effect sticks that never drift, programmable back buttons and rumble you can feel. The Pro Wireless Controller connects to PC, Android phones and smart TVs over Bluetooth or the included 2.4 GHz dongle, with up to 30 hours of play per charge.',
      specs: { 'Sticks': 'Hall-effect (anti-drift)', 'Connectivity': 'Bluetooth 5.0, 2.4 GHz, USB-C', 'Compatibility': 'PC, Android, smart TV', 'Battery': 'Up to 30 hours', 'Extras': '2 programmable back buttons', 'Warranty': '1 year Tala Care' }
    },
    {
      id: 'horizon-vr-headset', name: 'Horizon VR Headset', brand: 'Tala Play', category: 'gaming',
      price: 21990, oldPrice: 24990, rating: 4.7, reviewCount: 112, stock: 11, added: '2026-12-08', featured: true,
      tags: ['vr', 'gaming', 'wireless', 'premium', 'fitness'],
      colors: [{ name: 'Glacier', hex: '#e9ecf0' }],
      images: [img('1622979135225-d2ba269cf1ac'), zoom('1622979135225-d2ba269cf1ac', 0.5, 0.5, 1.6)],
      short: 'Standalone VR with 4K+ display and hand tracking.',
      description: 'Step into games, fitness apps and virtual concerts — no PC or cables required. Horizon delivers a crisp 4K+ combined resolution, inside-out tracking and controller-free hand tracking. Passthrough mode lets you see your room in colour when you need to.',
      specs: { 'Display': '4K+ combined, 120 Hz', 'Tracking': '6DoF inside-out + hand tracking', 'Storage': '256 GB', 'Battery': '2–3 hours', 'Audio': 'Integrated spatial speakers', 'Warranty': '1 year Tala Care' }
    },
    {
      id: 'tala-phone-mini', name: 'Tala Phone Mini', brand: 'Tala Mobile', category: 'mobile',
      price: 13490, oldPrice: 14990, rating: 4.4, reviewCount: 167, stock: 26, added: '2026-12-03', featured: false,
      tags: ['smartphone', 'compact', 'camera', 'android', 'lightweight', '5g'],
      colors: [{ name: 'Forest Green', hex: '#2f5d50' }, { name: 'Obsidian', hex: '#202226' }],
      images: [img('1609091839311-d5365f9ff1c5'), zoom('1609091839311-d5365f9ff1c5', 0.5, 0.5, 1.5)],
      short: 'One-hand 5.9" phone with flagship-grade camera.',
      description: 'Big performance in a size that fits any pocket. Tala Phone Mini has a 5.9" OLED screen you can use comfortably with one hand, a 50 MP stabilised camera and 5G connectivity. Its matte glass back resists fingerprints and feels great to hold.',
      specs: { 'Display': '5.9" OLED, 120 Hz', 'Memory': '8 GB RAM / 128 GB storage', 'Camera': '50 MP OIS + 8 MP ultra-wide', 'Battery': '4,200 mAh, 33 W charging', 'Network': '5G, dual SIM', 'Weight': '168 g', 'Warranty': '1 year Tala Care' }
    }
  ];

  /* ---- Generated reviews (deterministic, so they never change between visits) ---- */
  const reviewers = ['Andrea M.', 'Paolo R.', 'Kristine D.', 'Miguel S.', 'Jessa L.', 'Carlo B.', 'Bea T.', 'Nico V.', 'Lara G.', 'Jun P.', 'Trisha A.', 'Marco C.'];
  const cities = ['Butuan City', 'Cebu City', 'Davao City', 'Quezon City', 'Cagayan de Oro', 'Iloilo City', 'Surigao City', 'Makati'];
  const pools = {
    audio: [
      ['Worth every peso', 'Sound is clear and the bass is just right. Battery easily lasts my whole week of commuting.'],
      ['Great for online classes', 'My classmates say my voice is much clearer now. Very comfortable even after hours of use.'],
      ['Solid build', 'Feels premium. Pairing was instant with my phone and laptop. Delivery to Mindanao took only 3 days.']
    ],
    wearables: [
      ['My daily fitness buddy', 'Step and sleep tracking are accurate. The screen is still readable under direct sunlight.'],
      ['Battery is impressive', 'I only charge it once a week. Notifications come in instantly.'],
      ['Looks elegant', 'Wore it to the office and got compliments. The strap is comfortable in humid weather.']
    ],
    mobile: [
      ['Fast and smooth', 'No lag even with many apps open. Camera is great at night markets.'],
      ['Battery lasts all day', 'Survived a full day of GPS, social media and calls with charge to spare.'],
      ['Excellent value', 'Packaging was secure and the unit was sealed. Tala Care warranty gives peace of mind.']
    ],
    computing: [
      ['Perfect for thesis season', 'Handles everything I throw at it. Quiet and comfortable for long sessions.'],
      ['Upgraded my desk setup', 'Looks clean and minimal. Setup took less than five minutes.'],
      ['Reliable and well-made', 'Exactly as described. Customer support answered my questions quickly.']
    ],
    cameras: [
      ['Stunning results', 'Footage and photos came out sharp and vibrant. Easy enough for a beginner.'],
      ['Fun for the barkada', 'Brought it on our beach trip and everyone loved it.'],
      ['Arrived well-packed', 'Fragile item but packaging was excellent. Works perfectly.']
    ],
    gaming: [
      ['Super responsive', 'Zero noticeable input lag. Comfortable grip for long gaming sessions.'],
      ['Immersive experience', 'The whole family enjoyed it. Setup was straightforward.'],
      ['Great quality', 'Feels durable and premium. Connected to my PC without extra drivers.']
    ]
  };
  products.forEach((p, i) => {
    const pool = pools[p.category];
    p.reviews = pool.map((r, j) => ({
      name: reviewers[(i * 3 + j) % reviewers.length],
      location: cities[(i + j * 2) % cities.length],
      rating: j === 2 && p.rating < 4.5 ? 4 : (j === 1 && p.rating < 4.4 ? 4 : 5),
      title: r[0],
      text: r[1],
      date: `2026-${String(((i + j) % 11) + 1).padStart(2, '0')}-${String(((i * 7 + j * 5) % 27) + 1).padStart(2, '0')}`,
      verified: true
    }));
  });

  window.TALA_DATA = Object.freeze({ categories, products });
})();

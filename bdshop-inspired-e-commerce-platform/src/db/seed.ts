import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { siteSettings, categories, products, banners, adminUsers, customCodes } from "./schema";
import * as bcryptjs from "bcryptjs";

async function seed() {
  const pool = new Pool({ connectionString: "postgresql://postgres:postgres@127.0.0.1:5432/app_db" });
  const db = drizzle(pool);

  console.log("🌱 Seeding database...");

  // Admin user
  const hashedPassword = await bcryptjs.hash("admin123", 10);
  await db.insert(adminUsers).values({
    email: "admin@techmart.com",
    password: hashedPassword,
    name: "Admin",
  }).onConflictDoNothing();

  // Site Settings
  const settings = [
    { key: "site_name", value: "TechMart" },
    { key: "site_tagline", value: "Your Trusted Gadget Shop" },
    { key: "logo_url", value: "/logo.svg" },
    { key: "primary_color", value: "#E53238" },
    { key: "hotline", value: "+880 1700-000000" },
    { key: "email", value: "support@techmart.com" },
    { key: "address", value: "123 Tech Street, Dhaka 1205, Bangladesh" },
    { key: "facebook_url", value: "https://facebook.com/techmart" },
    { key: "twitter_url", value: "https://twitter.com/techmart" },
    { key: "instagram_url", value: "https://instagram.com/techmart" },
    { key: "youtube_url", value: "https://youtube.com/techmart" },
    { key: "top_bar_text", value: "🔥 Free shipping on orders over ৳5,000! Use code: FREESHIP" },
    { key: "shipping_cost", value: "60" },
    { key: "free_shipping_min", value: "5000" },
    { key: "payment_instructions", value: "Cash on Delivery (COD) is available across Bangladesh. You may also pay via bKash/Nagad to 01700000000." },
    { key: "privacy_policy", value: "We respect your privacy and protect your personal information." },
    { key: "return_policy", value: "7-day return policy on all products. Products must be in original packaging." },
    { key: "terms_conditions", value: "By using TechMart, you agree to our terms and conditions." },
  ];
  for (const s of settings) {
    await db.insert(siteSettings).values(s).onConflictDoNothing();
  }

  // Categories
  const cats = [
    { name: "Smartphones", slug: "smartphones", image: "📱", sortOrder: 1 },
    { name: "Laptops", slug: "laptops", image: "💻", sortOrder: 2 },
    { name: "Tablets", slug: "tablets", image: "📲", sortOrder: 3 },
    { name: "Headphones", slug: "headphones", image: "🎧", sortOrder: 4 },
    { name: "Smartwatches", slug: "smartwatches", image: "⌚", sortOrder: 5 },
    { name: "Cameras", slug: "cameras", image: "📷", sortOrder: 6 },
    { name: "Accessories", slug: "accessories", image: "🔌", sortOrder: 7 },
    { name: "Gaming", slug: "gaming", image: "🎮", sortOrder: 8 },
    { name: "Speakers", slug: "speakers", image: "🔊", sortOrder: 9 },
    { name: "Power Banks", slug: "power-banks", image: "🔋", sortOrder: 10 },
  ];
  const insertedCats = await db.insert(categories).values(cats).onConflictDoNothing().returning();

  const catMap: Record<string, number> = {};
  for (const c of insertedCats) {
    catMap[c.slug] = c.id;
  }

  // Products
  const productList = [
    {
      title: "Samsung Galaxy S24 Ultra 256GB",
      slug: "samsung-galaxy-s24-ultra-256gb",
      description: "The Samsung Galaxy S24 Ultra features a stunning 6.8-inch Dynamic AMOLED display, Snapdragon 8 Gen 3 processor, and a 200MP quad camera system. Built-in S Pen for productivity.",
      originalPrice: "159999",
      salePrice: "149999",
      stock: 25,
      categoryId: catMap["smartphones"],
      images: ["https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=600"],
      specifications: { "Display": "6.8\" QHD+ Dynamic AMOLED 2X", "Processor": "Snapdragon 8 Gen 3", "RAM": "12GB", "Storage": "256GB", "Camera": "200MP + 12MP + 50MP + 10MP", "Battery": "5000mAh", "OS": "Android 14, One UI 6.1" },
      tags: ["samsung", "flagship", "5g"],
      variants: [{ name: "Color", options: ["Titanium Black", "Titanium Gray", "Titanium Violet"] }],
      featured: true,
      flashSale: true,
      flashSaleEnd: new Date(Date.now() + 72 * 60 * 60 * 1000),
    },
    {
      title: "iPhone 15 Pro Max 256GB",
      slug: "iphone-15-pro-max-256gb",
      description: "iPhone 15 Pro Max with A17 Pro chip, titanium design, 48MP camera system with 5x optical zoom, and USB-C. The most powerful iPhone ever.",
      originalPrice: "179999",
      salePrice: "174999",
      stock: 18,
      categoryId: catMap["smartphones"],
      images: ["https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=600"],
      specifications: { "Display": "6.7\" Super Retina XDR OLED", "Chip": "A17 Pro", "RAM": "8GB", "Storage": "256GB", "Camera": "48MP + 12MP + 12MP", "Battery": "4441mAh", "OS": "iOS 17" },
      tags: ["apple", "iphone", "flagship"],
      variants: [{ name: "Color", options: ["Natural Titanium", "Blue Titanium", "White Titanium", "Black Titanium"] }],
      featured: true,
      flashSale: true,
      flashSaleEnd: new Date(Date.now() + 48 * 60 * 60 * 1000),
    },
    {
      title: "MacBook Air M3 13-inch 8GB/256GB",
      slug: "macbook-air-m3-13-inch",
      description: "The MacBook Air with M3 chip delivers incredible performance in an impossibly thin design. Up to 18 hours of battery life, Liquid Retina display, and fanless design.",
      originalPrice: "149999",
      salePrice: "142999",
      stock: 12,
      categoryId: catMap["laptops"],
      images: ["https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600"],
      specifications: { "Display": "13.6\" Liquid Retina", "Chip": "Apple M3", "RAM": "8GB", "Storage": "256GB SSD", "Battery": "Up to 18 hours", "Weight": "1.24 kg", "Ports": "2x Thunderbolt/USB 4, MagSafe 3" },
      tags: ["apple", "macbook", "laptop"],
      variants: [{ name: "Color", options: ["Midnight", "Starlight", "Space Gray", "Silver"] }],
      featured: true,
    },
    {
      title: "Sony WH-1000XM5 Wireless Headphones",
      slug: "sony-wh-1000xm5",
      description: "Industry-leading noise cancellation with Auto NC Optimizer. Crystal clear hands-free calling with 4 beamforming microphones. Up to 30 hours battery life.",
      originalPrice: "39999",
      salePrice: "34999",
      stock: 30,
      categoryId: catMap["headphones"],
      images: ["https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=600"],
      specifications: { "Type": "Over-ear", "Driver": "30mm", "Noise Cancellation": "Yes, Adaptive", "Battery": "30 hours", "Connectivity": "Bluetooth 5.2, 3.5mm", "Weight": "250g" },
      tags: ["sony", "headphones", "anc", "wireless"],
      variants: [{ name: "Color", options: ["Black", "Silver", "Midnight Blue"] }],
      featured: true,
      flashSale: true,
      flashSaleEnd: new Date(Date.now() + 96 * 60 * 60 * 1000),
    },
    {
      title: "Apple Watch Series 9 GPS 45mm",
      slug: "apple-watch-series-9-gps-45mm",
      description: "The most powerful Apple Watch yet. S9 SiP with custom Apple Neural Engine. Double tap gesture. Bright always-on Retina display.",
      originalPrice: "59999",
      salePrice: "54999",
      stock: 20,
      categoryId: catMap["smartwatches"],
      images: ["https://images.unsplash.com/photo-1434493789847-2f02dc6ca35d?w=600"],
      specifications: { "Display": "45mm Always-On Retina LTPO OLED", "Chip": "S9 SiP", "Storage": "64GB", "Water Resistance": "50m", "Battery": "Up to 18 hours", "Connectivity": "Wi-Fi, Bluetooth 5.3" },
      tags: ["apple", "smartwatch", "wearable"],
      variants: [{ name: "Band", options: ["Sport Band", "Sport Loop", "Braided Solo Loop"] }],
      featured: true,
    },
    {
      title: "iPad Air M2 11-inch 128GB",
      slug: "ipad-air-m2-11-inch",
      description: "iPad Air with M2 chip. Stunning 11-inch Liquid Retina display with P3 wide color. Works with Apple Pencil Pro and Magic Keyboard.",
      originalPrice: "89999",
      salePrice: "84999",
      stock: 15,
      categoryId: catMap["tablets"],
      images: ["https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=600"],
      specifications: { "Display": "11\" Liquid Retina", "Chip": "Apple M2", "RAM": "8GB", "Storage": "128GB", "Camera": "12MP Wide", "Battery": "Up to 10 hours", "Connectivity": "Wi-Fi 6E" },
      tags: ["apple", "ipad", "tablet"],
      variants: [{ name: "Color", options: ["Space Gray", "Starlight", "Purple", "Blue"] }],
      featured: true,
    },
    {
      title: "JBL Charge 5 Portable Bluetooth Speaker",
      slug: "jbl-charge-5-portable-speaker",
      description: "JBL Charge 5 delivers bold sound with its optimized long excursion driver and separate tweeter. IP67 waterproof and dustproof with 20 hours playtime.",
      originalPrice: "17999",
      salePrice: "14999",
      stock: 40,
      categoryId: catMap["speakers"],
      images: ["https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600"],
      specifications: { "Driver": "1x woofer, 1x tweeter", "Power": "30W RMS", "Battery": "20 hours", "Water Resistance": "IP67", "Bluetooth": "5.1", "Weight": "960g" },
      tags: ["jbl", "speaker", "portable", "bluetooth"],
      variants: [{ name: "Color", options: ["Black", "Blue", "Red", "Teal"] }],
      flashSale: true,
      flashSaleEnd: new Date(Date.now() + 60 * 60 * 60 * 1000),
    },
    {
      title: "Anker 737 PowerCore 24K Power Bank",
      slug: "anker-737-powercore-24k",
      description: "24,000mAh capacity with 140W max output. Charge a MacBook Pro, iPad, and iPhone simultaneously. Smart digital display shows power metrics.",
      originalPrice: "12999",
      salePrice: "10999",
      stock: 50,
      categoryId: catMap["power-banks"],
      images: ["https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=600"],
      specifications: { "Capacity": "24,000mAh", "Max Output": "140W", "Ports": "2x USB-C, 1x USB-A", "Input": "140W USB-C", "Display": "Smart Digital Display", "Weight": "640g" },
      tags: ["anker", "powerbank", "charger"],
      variants: [],
    },
    {
      title: "Sony PlayStation 5 Slim Digital Edition",
      slug: "playstation-5-slim-digital",
      description: "PS5 Slim Digital Edition with 1TB SSD. Ray tracing, 4K gaming, haptic feedback. Slimmer and lighter design with more storage.",
      originalPrice: "52999",
      salePrice: "49999",
      stock: 8,
      categoryId: catMap["gaming"],
      images: ["https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?w=600"],
      specifications: { "CPU": "AMD Zen 2, 8 cores, 3.5GHz", "GPU": "AMD RDNA 2, 10.28 TFLOPS", "RAM": "16GB GDDR6", "Storage": "1TB SSD", "Output": "4K 120Hz, 8K", "Connectivity": "Wi-Fi 6, Bluetooth 5.1" },
      tags: ["sony", "playstation", "gaming", "console"],
      variants: [],
      featured: true,
    },
    {
      title: "Canon EOS R6 Mark II Body",
      slug: "canon-eos-r6-mark-ii",
      description: "Full-frame mirrorless camera with 24.2MP sensor, up to 40fps continuous shooting, and 4K 60p video recording. Advanced subject detection AF.",
      originalPrice: "269999",
      salePrice: "249999",
      stock: 5,
      categoryId: catMap["cameras"],
      images: ["https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600"],
      specifications: { "Sensor": "24.2MP Full-Frame CMOS", "ISO": "100-102400", "AF Points": "1053", "Video": "4K 60p, Full HD 180p", "Stabilization": "In-body 5-axis IS", "Screen": "3\" Vari-angle LCD" },
      tags: ["canon", "camera", "mirrorless"],
      variants: [],
    },
    {
      title: "Samsung Galaxy Buds3 Pro",
      slug: "samsung-galaxy-buds3-pro",
      description: "Premium wireless earbuds with Intelligent ANC, 360 Audio, and Hi-Fi sound quality. IPX7 water resistant with up to 30 hours total battery.",
      originalPrice: "24999",
      salePrice: "21999",
      stock: 35,
      categoryId: catMap["headphones"],
      images: ["https://images.unsplash.com/photo-1590658268037-6bf12f032f55?w=600"],
      specifications: { "Type": "In-ear TWS", "Driver": "10.5mm + 6.1mm", "ANC": "Intelligent Active Noise Cancellation", "Battery": "6h (buds) + 24h (case)", "Connectivity": "Bluetooth 5.4", "Water Resistance": "IPX7" },
      tags: ["samsung", "earbuds", "tws", "anc"],
      variants: [{ name: "Color", options: ["Silver", "White"] }],
      flashSale: true,
      flashSaleEnd: new Date(Date.now() + 36 * 60 * 60 * 1000),
    },
    {
      title: "ASUS ROG Strix G16 Gaming Laptop",
      slug: "asus-rog-strix-g16-gaming",
      description: "16-inch gaming laptop with Intel Core i9-14900HX, NVIDIA RTX 4070, 16GB DDR5 RAM, and 1TB SSD. 240Hz QHD+ display for competitive gaming.",
      originalPrice: "219999",
      salePrice: "199999",
      stock: 7,
      categoryId: catMap["laptops"],
      images: ["https://images.unsplash.com/photo-1593642702821-c8da6771f0c6?w=600"],
      specifications: { "Display": "16\" QHD+ 240Hz", "CPU": "Intel Core i9-14900HX", "GPU": "NVIDIA RTX 4070 8GB", "RAM": "16GB DDR5", "Storage": "1TB NVMe SSD", "Battery": "90Wh", "OS": "Windows 11 Home" },
      tags: ["asus", "rog", "gaming", "laptop"],
      variants: [],
      featured: true,
    },
    {
      title: "Baseus 65W GaN Charger",
      slug: "baseus-65w-gan-charger",
      description: "Ultra-compact 65W GaN charger with 3 ports (2x USB-C + 1x USB-A). Fast charge your laptop, phone, and tablet simultaneously.",
      originalPrice: "3499",
      salePrice: "2799",
      stock: 100,
      categoryId: catMap["accessories"],
      images: ["https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=600"],
      specifications: { "Max Power": "65W", "Ports": "2x USB-C + 1x USB-A", "Technology": "GaN III", "Input": "100-240V AC", "Protection": "Over-current, Over-voltage, Over-temp", "Weight": "120g" },
      tags: ["charger", "gan", "usb-c", "fast-charging"],
      variants: [],
    },
    {
      title: "Google Pixel 8 Pro 128GB",
      slug: "google-pixel-8-pro-128gb",
      description: "Google Pixel 8 Pro with Tensor G3 chip, 50MP main camera with advanced AI photography, 6.7-inch Super Actua display, and 7 years of OS updates.",
      originalPrice: "119999",
      salePrice: "109999",
      stock: 14,
      categoryId: catMap["smartphones"],
      images: ["https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=600"],
      specifications: { "Display": "6.7\" QHD+ LTPO OLED, 120Hz", "Chip": "Google Tensor G3", "RAM": "12GB", "Storage": "128GB", "Camera": "50MP + 48MP + 48MP", "Battery": "5050mAh", "OS": "Android 14" },
      tags: ["google", "pixel", "android"],
      variants: [{ name: "Color", options: ["Obsidian", "Porcelain", "Bay"] }],
    },
    {
      title: "Xiaomi 14 Ultra 512GB",
      slug: "xiaomi-14-ultra-512gb",
      description: "Xiaomi 14 Ultra with Leica Summilux lens system, Snapdragon 8 Gen 3, and 1-inch main sensor. Professional-grade photography in your pocket.",
      originalPrice: "139999",
      salePrice: "129999",
      stock: 10,
      categoryId: catMap["smartphones"],
      images: ["https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600"],
      specifications: { "Display": "6.73\" 2K LTPO AMOLED, 120Hz", "Processor": "Snapdragon 8 Gen 3", "RAM": "16GB", "Storage": "512GB", "Camera": "50MP Leica Summilux quad", "Battery": "5300mAh", "OS": "Android 14, HyperOS" },
      tags: ["xiaomi", "leica", "flagship"],
      variants: [{ name: "Color", options: ["Black", "White"] }],
      flashSale: true,
      flashSaleEnd: new Date(Date.now() + 84 * 60 * 60 * 1000),
    },
    {
      title: "Logitech MX Master 3S Wireless Mouse",
      slug: "logitech-mx-master-3s",
      description: "Advanced wireless mouse with 8K DPI sensor, quiet clicks, MagSpeed scroll, and USB-C charging. Works on any surface including glass.",
      originalPrice: "11999",
      salePrice: "9999",
      stock: 45,
      categoryId: catMap["accessories"],
      images: ["https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=600"],
      specifications: { "Sensor": "8000 DPI", "Buttons": "7", "Battery": "70 days (full charge)", "Connectivity": "Bluetooth, USB receiver", "Charging": "USB-C", "Weight": "141g" },
      tags: ["logitech", "mouse", "wireless", "productivity"],
      variants: [{ name: "Color", options: ["Graphite", "Pale Gray"] }],
    },
  ];

  for (const p of productList) {
    await db.insert(products).values({
      ...p,
      specifications: p.specifications as unknown as Record<string, string>,
    }).onConflictDoNothing();
  }

  // Banners
  const bannerList = [
    { title: "Samsung Galaxy S24 Ultra", subtitle: "Experience the pinnacle of mobile innovation. AI-powered features, 200MP camera.", image: "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=1200&h=400&fit=crop", link: "/products/samsung-galaxy-s24-ultra-256gb", position: "hero", sortOrder: 1 },
    { title: "MacBook Air M3", subtitle: "Impossibly thin. Incredibly powerful. Up to 18 hours of battery life.", image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=1200&h=400&fit=crop", link: "/products/macbook-air-m3-13-inch", position: "hero", sortOrder: 2 },
    { title: "Gaming Paradise", subtitle: "Level up your gaming setup. Consoles, accessories, and more.", image: "https://images.unsplash.com/photo-1593642702821-c8da6771f0c6?w=1200&h=400&fit=crop", link: "/category/gaming", position: "hero", sortOrder: 3 },
    { title: "Headphones Sale", subtitle: "Premium sound, premium comfort. Up to 25% off.", image: "https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=600&h=400&fit=crop", link: "/category/headphones", position: "sidebar", sortOrder: 1 },
    { title: "Accessories Hub", subtitle: "Everything you need for your devices.", image: "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=600&h=400&fit=crop", link: "/category/accessories", position: "sidebar", sortOrder: 2 },
  ];

  for (const b of bannerList) {
    await db.insert(banners).values(b).onConflictDoNothing();
  }

  console.log("✅ Database seeded successfully!");
  await pool.end();
}

seed().catch(console.error);

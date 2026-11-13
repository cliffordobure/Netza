/**
 * Replace test catalog products with the access-point price list.
 * Prices are current Kenya retail listings (November 2026), not the draft sheet.
 *
 * Run: node src/scripts/import-access-points.js
 */
require("dotenv").config();
const { connectDb, disconnectDb } = require("../lib/db");
const { Product, Category, Brand, Cart, Review, FlashDrop } = require("../models");

const photo = (id) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=80`;

const CEILING = photo("photo-1606904825846-647eb07f5be2");
const OUTDOOR = photo("photo-1558494949-ef010cbdcc31");
const BRIDGE = photo("photo-1558002038-1055907df827");

const PRODUCTS = [
  {
    sku: "TPL-EAP110",
    name: "TP-Link EAP110 300Mbps Ceiling Access Point",
    brand: "TP-Link",
    modelNumber: "EAP110",
    subCategory: "Ceiling",
    priceKes: 4500,
    priceNote: "Zemaro Tech Store, KSh 4,500",
    image: CEILING,
    shortDescription: "300Mbps ceiling-mount access point for small offices and shops.",
    description:
      "TP-Link Omada EAP110 is a 300Mbps Wireless N ceiling access point. It supports passive PoE, multiple SSIDs, and Omada controller management for homes, cafes, and small offices.",
    specs: [
      { name: "Wi-Fi", value: "802.11n, 300 Mbps" },
      { name: "Band", value: "2.4 GHz" },
      { name: "Mount", value: "Ceiling / wall" },
      { name: "Power", value: "Passive PoE" },
    ],
  },
  {
    sku: "TPL-EAP115",
    name: "TP-Link EAP115 300Mbps Ceiling Access Point",
    brand: "TP-Link",
    modelNumber: "EAP115",
    subCategory: "Ceiling",
    priceKes: 5500,
    priceNote: "Zemaro Tech Store, KSh 5,500",
    image: CEILING,
    shortDescription: "300Mbps ceiling access point with captive portal support.",
    description:
      "TP-Link Omada EAP115 is a 300Mbps ceiling-mount access point with passive PoE, guest network, and captive portal. Suited to hotels, clinics, and small businesses.",
    specs: [
      { name: "Wi-Fi", value: "802.11n, 300 Mbps" },
      { name: "Band", value: "2.4 GHz" },
      { name: "Mount", value: "Ceiling / wall" },
      { name: "Power", value: "Passive PoE" },
    ],
  },
  {
    sku: "TPL-EAP225",
    name: "TP-Link EAP225 AC1350 Ceiling Access Point",
    brand: "TP-Link",
    modelNumber: "EAP225",
    subCategory: "Ceiling",
    priceKes: 11000,
    priceNote: "Zemaro Tech Store, KSh 11,000",
    image: CEILING,
    shortDescription: "Dual-band AC1350 gigabit ceiling access point.",
    description:
      "TP-Link Omada EAP225 is an AC1350 dual-band gigabit ceiling access point with MU-MIMO. It covers offices and hospitality sites and can be managed from the Omada app or controller.",
    specs: [
      { name: "Wi-Fi", value: "802.11ac, AC1350" },
      { name: "Bands", value: "2.4 GHz + 5 GHz" },
      { name: "Port", value: "Gigabit Ethernet" },
      { name: "Power", value: "802.3af PoE or passive PoE" },
    ],
  },
  {
    sku: "TPL-EAP650",
    name: "TP-Link EAP650 AX3000 Wi-Fi 6 Ceiling Access Point",
    brand: "TP-Link",
    modelNumber: "EAP650",
    subCategory: "Ceiling",
    priceKes: 12500,
    priceNote: "Zemaro Tech Store and NetGuard, KSh 12,500",
    image: CEILING,
    isTrending: true,
    shortDescription: "AX3000 Wi-Fi 6 ceiling access point for busy offices.",
    description:
      "TP-Link Omada EAP650 is an AX3000 Wi-Fi 6 ceiling access point with OFDMA and MU-MIMO. Combined wireless speed is up to 2.9 Gbps, with PoE power and Omada cloud management.",
    specs: [
      { name: "Wi-Fi", value: "Wi-Fi 6, AX3000" },
      { name: "Speed", value: "574 Mbps + 2402 Mbps" },
      { name: "Port", value: "Gigabit Ethernet" },
      { name: "Power", value: "802.3at PoE+" },
    ],
  },
  {
    sku: "TPL-EAP772",
    name: "TP-Link EAP772 BE9300 Wi-Fi 7 Access Point",
    brand: "TP-Link",
    modelNumber: "EAP772",
    subCategory: "Ceiling",
    priceKes: 27000,
    priceNote: "Network Options, KSh 27,000",
    image: CEILING,
    isNewArrival: true,
    shortDescription: "Tri-band Wi-Fi 7 Omada access point.",
    description:
      "TP-Link Omada EAP772 is a BE9300 tri-band Wi-Fi 7 access point for high-density sites. It supports Omada SDN management, multi-gigabit backhaul, and WPA3.",
    specs: [
      { name: "Wi-Fi", value: "Wi-Fi 7, BE9300" },
      { name: "Bands", value: "2.4 GHz + 5 GHz + 6 GHz" },
      { name: "Management", value: "Omada SDN" },
      { name: "Security", value: "WPA3" },
    ],
  },
  {
    sku: "TPL-EAP603",
    name: "TP-Link EAP603 AX1800 Indoor/Outdoor Access Point",
    brand: "TP-Link",
    modelNumber: "EAP603",
    subCategory: "Outdoor",
    priceKes: 12500,
    priceNote: "Zemaro Tech Store, EAP603-Outdoor KSh 12,500",
    image: OUTDOOR,
    shortDescription: "AX1800 Wi-Fi 6 access point for indoor or outdoor use.",
    description:
      "TP-Link Omada EAP603 is an AX1800 Wi-Fi 6 indoor/outdoor access point with a weather-resistant housing, gigabit Ethernet, and Omada mesh roaming.",
    specs: [
      { name: "Wi-Fi", value: "Wi-Fi 6, AX1800" },
      { name: "Speed", value: "574 Mbps + 1201 Mbps" },
      { name: "Use", value: "Indoor / outdoor" },
      { name: "Power", value: "PoE" },
    ],
  },
  {
    sku: "UBQ-U6-PLUS",
    name: "Ubiquiti UniFi U6+ Wi-Fi 6 Access Point",
    brand: "Ubiquiti",
    modelNumber: "U6+",
    subCategory: "Ceiling",
    priceKes: 16000,
    priceNote: "Wavetech and Liryzen, KSh 16,000",
    image: CEILING,
    shortDescription: "Compact UniFi Wi-Fi 6 access point.",
    description:
      "Ubiquiti UniFi U6+ is a dual-band Wi-Fi 6 access point for homes and small offices. It is powered by PoE and managed from the UniFi Network application.",
    specs: [
      { name: "Wi-Fi", value: "Wi-Fi 6" },
      { name: "MIMO", value: "2x2" },
      { name: "Management", value: "UniFi Network" },
      { name: "Power", value: "PoE" },
    ],
  },
  {
    sku: "UBQ-U6-PRO",
    name: "Ubiquiti UniFi U6 Pro Wi-Fi 6 Access Point",
    brand: "Ubiquiti",
    modelNumber: "U6-Pro",
    subCategory: "Ceiling",
    priceKes: 25000,
    priceNote: "Wavetech, KSh 25,000",
    image: CEILING,
    isTrending: true,
    shortDescription: "Wi-Fi 6 Pro access point for larger rooms and offices.",
    description:
      "Ubiquiti UniFi U6 Pro is a dual-band Wi-Fi 6 access point with a 4x4 5 GHz radio. It is aimed at offices, schools, and hospitality sites that need UniFi management.",
    specs: [
      { name: "Wi-Fi", value: "Wi-Fi 6" },
      { name: "5 GHz", value: "4x4 MIMO" },
      { name: "Management", value: "UniFi Network" },
      { name: "Power", value: "PoE" },
    ],
  },
  {
    sku: "UBQ-U7-PRO",
    name: "Ubiquiti UniFi U7 Pro Wi-Fi 7 Access Point",
    brand: "Ubiquiti",
    modelNumber: "U7-Pro",
    subCategory: "Ceiling",
    priceKes: 30000,
    priceNote: "Wavetech, KSh 30,000",
    image: CEILING,
    isNewArrival: true,
    shortDescription: "Wi-Fi 7 UniFi access point with 6 GHz.",
    description:
      "Ubiquiti UniFi U7 Pro is a tri-band Wi-Fi 7 access point with 6 GHz support. It fits dense offices that already run UniFi Network.",
    specs: [
      { name: "Wi-Fi", value: "Wi-Fi 7" },
      { name: "Bands", value: "2.4 GHz + 5 GHz + 6 GHz" },
      { name: "Management", value: "UniFi Network" },
      { name: "Power", value: "PoE+" },
    ],
  },
  {
    sku: "UBQ-LBE-M5",
    name: "Ubiquiti LiteBeam M5 Outdoor CPE",
    brand: "Ubiquiti",
    modelNumber: "LBE-M5-23",
    subCategory: "Point to point",
    priceKes: 7500,
    priceNote: "Wavetech, KSh 7,500",
    image: BRIDGE,
    shortDescription: "5 GHz outdoor CPE for point-to-point links.",
    description:
      "Ubiquiti LiteBeam M5 is a 5 GHz airMAX outdoor CPE with a high-gain directional antenna. It is used for building-to-building and last-mile wireless links.",
    specs: [
      { name: "Band", value: "5 GHz" },
      { name: "Antenna", value: "23 dBi" },
      { name: "Use", value: "Point to point" },
      { name: "Platform", value: "airMAX" },
    ],
  },
  {
    sku: "UBQ-LOCO-M5",
    name: "Ubiquiti NanoStation Loco M5",
    brand: "Ubiquiti",
    modelNumber: "Loco M5",
    subCategory: "Point to point",
    priceKes: 10000,
    priceNote: "Iken Computers, KSh 10,000",
    image: BRIDGE,
    shortDescription: "Compact 5 GHz NanoStation for short wireless bridges.",
    description:
      "Ubiquiti NanoStation Loco M5 is a compact 5 GHz airMAX CPE. It is used for short point-to-point links and as a client station.",
    specs: [
      { name: "Band", value: "5 GHz" },
      { name: "Form", value: "Compact CPE" },
      { name: "Platform", value: "airMAX" },
      { name: "Use", value: "Point to point" },
    ],
  },
  {
    sku: "UBQ-NS-M5",
    name: "Ubiquiti NanoStation M5",
    brand: "Ubiquiti",
    modelNumber: "NSM5",
    subCategory: "Point to point",
    priceKes: 12000,
    priceNote: "Giltech, KSh 12,000",
    image: BRIDGE,
    shortDescription: "5 GHz NanoStation for longer outdoor links.",
    description:
      "Ubiquiti NanoStation M5 is a 5 GHz airMAX outdoor radio with an integrated antenna and a secondary Ethernet port. It is a common choice for point-to-point and CPE links.",
    specs: [
      { name: "Band", value: "5 GHz" },
      { name: "Model", value: "NSM5" },
      { name: "Platform", value: "airMAX" },
      { name: "Ports", value: "Dual Ethernet" },
    ],
  },
  {
    sku: "UBQ-LOCO-M2",
    name: "Ubiquiti NanoStation Loco M2",
    brand: "Ubiquiti",
    modelNumber: "Loco M2",
    subCategory: "Point to point",
    priceKes: 7000,
    priceNote: "Wavetech and Iken Computers, KSh 7,000",
    image: BRIDGE,
    shortDescription: "Compact 2.4 GHz NanoStation CPE.",
    description:
      "Ubiquiti NanoStation Loco M2 is a compact 2.4 GHz airMAX CPE for short outdoor links where 5 GHz is not suitable.",
    specs: [
      { name: "Band", value: "2.4 GHz" },
      { name: "Form", value: "Compact CPE" },
      { name: "Platform", value: "airMAX" },
      { name: "Use", value: "Point to point" },
    ],
  },
  {
    sku: "UBQ-NS-M2",
    name: "Ubiquiti NanoStation M2",
    brand: "Ubiquiti",
    modelNumber: "NSM2",
    subCategory: "Point to point",
    priceKes: 12500,
    priceNote: "Iken Computers, KSh 12,500",
    image: BRIDGE,
    shortDescription: "2.4 GHz NanoStation for outdoor client and bridge links.",
    description:
      "Ubiquiti NanoStation M2 is a 2.4 GHz airMAX outdoor station with an integrated antenna. It is used as a CPE or for short building links.",
    specs: [
      { name: "Band", value: "2.4 GHz" },
      { name: "Model", value: "NSM2" },
      { name: "Platform", value: "airMAX" },
      { name: "Use", value: "Point to point" },
    ],
  },
  {
    sku: "TND-OAP1200",
    name: "Tenda OAP1200 AC1200 Outdoor Access Point",
    brand: "Tenda",
    modelNumber: "OAP1200",
    subCategory: "Outdoor",
    priceKes: 5300,
    priceNote: "Robitronics, KSh 5,300",
    image: OUTDOOR,
    shortDescription: "AC1200 outdoor access point with IP65 housing.",
    description:
      "Tenda OAP1200 is an AC1200 dual-band outdoor access point with an IP65 housing, gigabit Ethernet, and PoE. It suits compounds, courtyards, and small campuses.",
    specs: [
      { name: "Wi-Fi", value: "AC1200" },
      { name: "Speed", value: "300 Mbps + 867 Mbps" },
      { name: "Rating", value: "IP65" },
      { name: "Power", value: "802.3af or passive PoE" },
    ],
  },
  {
    sku: "TND-OAP3000",
    name: "Tenda OAP3000 AX3000 Outdoor Access Point",
    brand: "Tenda",
    modelNumber: "OAP3000",
    subCategory: "Outdoor",
    priceKes: 6500,
    priceNote: "Robitronics, KSh 6,500",
    image: OUTDOOR,
    shortDescription: "AX3000 Wi-Fi 6 indoor/outdoor access point.",
    description:
      "Tenda OAP3000 is an AX3000 Wi-Fi 6 access point with an IP65 housing for indoor or outdoor use. It supports 160 MHz channels and 802.3at PoE.",
    specs: [
      { name: "Wi-Fi", value: "Wi-Fi 6, AX3000" },
      { name: "Speed", value: "574 Mbps + 2402 Mbps" },
      { name: "Rating", value: "IP65" },
      { name: "Power", value: "802.3at PoE" },
    ],
  },
  {
    sku: "TND-I27",
    name: "Tenda i27 AX3000 Wi-Fi 6 Ceiling Access Point",
    brand: "Tenda",
    modelNumber: "i27",
    subCategory: "Ceiling",
    priceKes: 9500,
    priceNote: "Informed Systems, KSh 9,500 excl. VAT",
    image: CEILING,
    shortDescription: "AX3000 ceiling access point for offices and hotels.",
    description:
      "Tenda i27 is an AX3000 Wi-Fi 6 ceiling access point with OFDMA, MU-MIMO, and CloudFi management. Coverage is rated up to about 400 square metres.",
    specs: [
      { name: "Wi-Fi", value: "Wi-Fi 6, AX3000" },
      { name: "Speed", value: "574 Mbps + 2402 Mbps" },
      { name: "Port", value: "Gigabit Ethernet" },
      { name: "Power", value: "802.3at PoE" },
    ],
  },
  {
    sku: "TND-I26",
    name: "Tenda i26 AX1500 Wi-Fi 6 Ceiling Access Point",
    brand: "Tenda",
    modelNumber: "i26",
    subCategory: "Ceiling",
    priceKes: 7000,
    priceNote: "Edymax, KSh 7,000",
    image: CEILING,
    shortDescription: "AX1500 Wi-Fi 6 ceiling access point.",
    description:
      "Tenda i26 is an AX1500 Wi-Fi 6 ceiling access point for small offices and shops. It has a gigabit PoE port and Tenda Cloud or standalone management.",
    specs: [
      { name: "Wi-Fi", value: "Wi-Fi 6, AX1500" },
      { name: "Speed", value: "300 Mbps + 1201 Mbps" },
      { name: "Port", value: "Gigabit Ethernet" },
      { name: "Power", value: "802.3af PoE" },
    ],
  },
  {
    sku: "RUI-RAP6262",
    name: "Ruijie Reyee RG-RAP6262 Wi-Fi 6 Outdoor Access Point",
    brand: "Ruijie",
    modelNumber: "RG-RAP6262(G)",
    subCategory: "Outdoor",
    priceKes: 20500,
    priceNote: "Glantix, KSh 20,500 excl. VAT",
    image: OUTDOOR,
    shortDescription: "AX1800 dual-band outdoor Wi-Fi 6 access point.",
    description:
      "Ruijie Reyee RG-RAP6262(G) is an AX1800 dual-band outdoor Wi-Fi 6 access point with cloud management. It is used for compounds, campuses, and outdoor coverage.",
    specs: [
      { name: "Wi-Fi", value: "Wi-Fi 6, AX1800" },
      { name: "Use", value: "Outdoor" },
      { name: "Management", value: "Ruijie Cloud" },
      { name: "Power", value: "PoE" },
    ],
  },
  {
    sku: "RUI-RAP62-OD",
    name: "Ruijie Reyee RG-RAP62-OD AX3000 Outdoor Access Point",
    brand: "Ruijie",
    modelNumber: "RG-RAP62-OD",
    subCategory: "Outdoor",
    priceKes: 14500,
    priceNote: "Glantix, KSh 14,500 excl. VAT",
    image: OUTDOOR,
    shortDescription: "AX3000 indoor/outdoor Wi-Fi 6 access point.",
    description:
      "Ruijie Reyee RG-RAP62-OD is an AX3000 Wi-Fi 6 access point that can be installed indoors or outdoors. It is cloud-managed through Ruijie Cloud.",
    specs: [
      { name: "Wi-Fi", value: "Wi-Fi 6, AX3000" },
      { name: "Use", value: "Indoor / outdoor" },
      { name: "Management", value: "Ruijie Cloud" },
      { name: "Power", value: "PoE" },
    ],
  },
  {
    sku: "RUI-RAP6202",
    name: "Ruijie Reyee RG-RAP6202 AC1300 Outdoor Access Point",
    brand: "Ruijie",
    modelNumber: "RG-RAP6202(G)",
    subCategory: "Outdoor",
    priceKes: 18000,
    priceNote: "Liryzen Enterprise, KSh 18,000",
    image: OUTDOOR,
    shortDescription: "AC1300 omnidirectional outdoor access point.",
    description:
      "Ruijie Reyee RG-RAP6202(G) is an AC1300 dual-band outdoor access point with an omnidirectional pattern and Ruijie Cloud management.",
    specs: [
      { name: "Wi-Fi", value: "802.11ac, AC1300" },
      { name: "Pattern", value: "Omnidirectional" },
      { name: "Use", value: "Outdoor" },
      { name: "Management", value: "Ruijie Cloud" },
    ],
  },
  {
    sku: "RUI-RAP52-OD",
    name: "Ruijie Reyee RG-RAP52-OD AC1300 Outdoor Access Point",
    brand: "Ruijie",
    modelNumber: "RG-RAP52-OD",
    subCategory: "Outdoor",
    priceKes: 9000,
    priceNote: "Glantix, KSh 9,000 excl. VAT",
    image: OUTDOOR,
    shortDescription: "AC1300 dual-band outdoor mesh access point.",
    description:
      "Ruijie Reyee RG-RAP52-OD is an AC1300 dual-band outdoor access point with mesh support and Ruijie Cloud management.",
    specs: [
      { name: "Wi-Fi", value: "802.11ac, AC1300" },
      { name: "Use", value: "Outdoor" },
      { name: "Mesh", value: "Yes" },
      { name: "Management", value: "Ruijie Cloud" },
    ],
  },
  {
    sku: "WAV-AX3000",
    name: "Wavlink AX3000 Outdoor Wi-Fi 6 Access Point",
    brand: "Wavlink",
    modelNumber: "WL-WN573HX3",
    subCategory: "Outdoor",
    priceKes: 26000,
    priceNote: "Uptech Computer Store, KSh 26,000 excl. VAT. Sheet listed Wavlink without a model; this is the AX3000 outdoor unit nearest that price.",
    image: OUTDOOR,
    shortDescription: "AX3000 outdoor Wi-Fi 6 access point and repeater.",
    description:
      "Wavlink WL-WN573HX3 is an AX3000 outdoor Wi-Fi 6 access point with an IP67 housing, PoE, and AP, router, and repeater modes. The price list named Wavlink without a model, so this is the AX3000 outdoor unit sold in Kenya near that price.",
    specs: [
      { name: "Wi-Fi", value: "Wi-Fi 6, AX3000" },
      { name: "Model", value: "WL-WN573HX3" },
      { name: "Rating", value: "IP67" },
      { name: "Modes", value: "AP, router, repeater, mesh" },
    ],
  },
];

const BRANDS = [
  { name: "TP-Link", slug: "tp-link", description: "Omada business Wi-Fi." },
  { name: "Ubiquiti", slug: "ubiquiti", description: "UniFi access points and airMAX radios." },
  { name: "Tenda", slug: "tenda", description: "Ceiling and outdoor access points." },
  { name: "Ruijie", slug: "ruijie", description: "Reyee cloud-managed access points." },
  { name: "Wavlink", slug: "wavlink", description: "Outdoor Wi-Fi access points." },
];

function slugify(value) {
  return String(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

async function main() {
  if (process.env.REPLACE_CATALOG !== "yes") {
    console.log("This script deletes the whole catalog. It is locked.");
    console.log("Categories and photos are applied by: node src/scripts/assign-catalog-media.js");
    process.exit(0);
  }
  await connectDb();

  const existing = await Product.find({}, "name sku").lean();
  const ids = existing.map((p) => p._id);
  console.log(`Removing ${existing.length} existing products:`);
  for (const p of existing) console.log(`  - ${p.sku || "no-sku"} ${p.name}`);

  if (ids.length) {
    await Cart.updateMany({}, { $pull: { items: { product: { $in: ids } } } });
    const reviews = await Review.deleteMany({ product: { $in: ids } });
    await FlashDrop.updateMany({}, { $pull: { products: { product: { $in: ids } } } });
    await Product.deleteMany({ _id: { $in: ids } });
    console.log(`Removed reviews: ${reviews.deletedCount}`);
  }

  let category = await Category.findOne({ name: /^access points$/i });
  if (!category) {
    category = await Category.create({
      name: "Access Points",
      slug: "access-points",
      description: "Indoor, outdoor, and point-to-point wireless access points.",
      sortOrder: 1,
      isActive: true,
    });
    console.log("Created category Access Points");
  } else {
    console.log(`Using category ${category.name}`);
  }

  const brands = {};
  for (const b of BRANDS) {
    let doc = await Brand.findOne({
      $or: [{ slug: b.slug }, { name: new RegExp(`^${b.name}$`, "i") }],
    });
    if (!doc) {
      doc = await Brand.create({ ...b, isActive: true });
      console.log(`Created brand ${b.name}`);
    }
    brands[b.name] = doc;
  }

  for (const p of PRODUCTS) {
    await Product.create({
      name: p.name,
      slug: slugify(p.sku),
      sku: p.sku,
      description: p.description,
      shortDescription: p.shortDescription,
      brand: brands[p.brand]._id,
      category: category._id,
      subCategory: p.subCategory,
      tags: ["access point", p.brand, p.subCategory],
      priceKes: p.priceKes,
      stock: 15,
      lowStockAt: 5,
      warranty: "12 months",
      deliveryInfo: "Nairobi 1-2 days • Nationwide 2-5 days",
      visibility: "all",
      isActive: true,
      isTrending: Boolean(p.isTrending),
      isNewArrival: Boolean(p.isNewArrival),
      modelNumber: p.modelNumber,
      unit: "Piece",
      productType: "Simple Product",
      notes: `Price source: ${p.priceNote}. Starting stock is 15 until a count is entered.`,
      specs: p.specs,
      images: [{ url: p.image, sortOrder: 0 }],
    });
    console.log(`Added ${p.sku}  KSh ${p.priceKes.toLocaleString("en-KE")}`);
  }

  const count = await Product.countDocuments();
  console.log(`Catalog now has ${count} products.`);
  await disconnectDb();
}

main().catch(async (err) => {
  console.error(err);
  try {
    await disconnectDb();
  } catch {
    /* already closed */
  }
  process.exit(1);
});

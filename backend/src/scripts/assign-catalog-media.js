/**
 * Give the access-point catalog real categories, descriptions, and product photos.
 * Photos are the manufacturers' own product images, stored on Cloudinary.
 *
 * Run: node src/scripts/assign-catalog-media.js
 */
require("dotenv").config();
const https = require("https");
const http = require("http");
const { connectDb, disconnectDb } = require("../lib/db");
const { Product, Category } = require("../models");
const { uploadBuffer } = require("../lib/cloudinary");

const CATEGORIES = [
  {
    key: "ceiling",
    name: "Ceiling Access Points",
    slug: "ceiling-access-points",
    sortOrder: 1,
    imageSku: "UBQ-U6-PLUS",
    description:
      "Indoor ceiling-mount Wi-Fi access points for offices, shops, hotels, schools, and homes. These units sit on the ceiling or wall, take power over Ethernet, and are managed from Omada, UniFi, Tenda Cloud, or a local controller.",
  },
  {
    key: "outdoor",
    name: "Outdoor Access Points",
    slug: "outdoor-access-points",
    sortOrder: 2,
    imageSku: "RUI-RAP6262",
    description:
      "Weatherproof access points for compounds, parking areas, campuses, courtyards, and warehouses. They mount on a wall or pole, run on PoE, and are built for rain, dust, and longer outdoor coverage.",
  },
  {
    key: "bridge",
    name: "Wireless Bridges",
    slug: "wireless-bridges",
    sortOrder: 3,
    imageSku: "UBQ-LBE-M5",
    description:
      "Point-to-point and client radios for linking two buildings or reaching a site where a cable is not practical. LiteBeam and NanoStation units aim a 2.4 GHz or 5 GHz link across a compound or between rooftops.",
  },
];

const PRODUCTS = [
  {
    sku: "TPL-EAP110",
    category: "ceiling",
    image: "https://static.tp-link.com/upload/image-line/EAP110_EU_4.20_overview_01_large_20260210055444c.jpg",
    shortDescription: "300 Mbps ceiling access point for small offices and shops.",
    description:
      "The TP-Link Omada EAP110 is a 300 Mbps Wireless N ceiling access point for cafes, clinics, and small offices. It mounts on the ceiling or wall, powers up with passive PoE, and can be managed on its own or from an Omada controller. Two internal antennas cover a single floor, and multiple SSIDs let you separate staff and guest Wi-Fi.",
  },
  {
    sku: "TPL-EAP115",
    category: "ceiling",
    image: "https://static.tp-link.com/upload/image-line/EAP115_EU_4.30_overview_01_large_20260327063021i.jpg",
    shortDescription: "300 Mbps ceiling access point with a captive portal.",
    description:
      "The TP-Link Omada EAP115 is a 300 Mbps ceiling access point with a captive portal for guest sign-in. It suits hotels, clinics, and small businesses that need a simple 2.4 GHz network. Power is passive PoE or a DC adapter, and Omada software can manage several units from one place.",
  },
  {
    sku: "TPL-EAP225",
    category: "ceiling",
    image: "https://static.tp-link.com/upload/image-line/EAP225_EU_4.20_overview_01_large_20260326093158h.jpg",
    shortDescription: "Dual-band AC1350 gigabit ceiling access point.",
    description:
      "The TP-Link Omada EAP225 is an AC1350 dual-band gigabit ceiling access point. It serves both 2.4 GHz and 5 GHz, so older phones and faster laptops can share the same room without crowding one band. A gigabit Ethernet port, PoE, and MU-MIMO make it a fit for offices and hospitality sites.",
  },
  {
    sku: "TPL-EAP650",
    category: "ceiling",
    image: "https://static.tp-link.com/upload/image-line/EAP650_EU_3.0_overview_01_large_20251203065719l.jpg",
    shortDescription: "AX3000 Wi-Fi 6 ceiling access point for busy rooms.",
    description:
      "The TP-Link Omada EAP650 is an AX3000 Wi-Fi 6 ceiling access point for offices that have many devices online at once. Combined speed is up to 574 Mbps on 2.4 GHz and 2402 Mbps on 5 GHz, with OFDMA and MU-MIMO. It uses 802.3at PoE+ and joins an Omada mesh network.",
  },
  {
    sku: "TPL-EAP772",
    category: "ceiling",
    image: "https://static.tp-link.com/upload/image-line/EAP770_UN_2.0_overview_01_large_20250428031950o.jpg",
    shortDescription: "BE9300 tri-band Wi-Fi 7 ceiling access point.",
    description:
      "The TP-Link Omada EAP772 is a BE9300 tri-band Wi-Fi 7 ceiling access point for dense offices and venues. It uses 2.4 GHz, 5 GHz, and 6 GHz so high-demand devices can stay off the crowded bands. Omada SDN handles setup, roaming, and WPA3 security from one controller.",
  },
  {
    sku: "TPL-EAP603",
    category: "outdoor",
    image: "https://static.tp-link.com/upload/image-line/01_large_20250902081824k.jpg",
    shortDescription: "AX1800 Wi-Fi 6 access point for indoor or outdoor mounting.",
    description:
      "The TP-Link Omada EAP603 is an AX1800 Wi-Fi 6 access point with a weather-resistant housing and two external antennas. Use it in a yard, warehouse, or large hall. A gigabit PoE port carries power and data, and Omada mesh keeps clients roaming as they move.",
  },
  {
    sku: "UBQ-U6-PLUS",
    category: "ceiling",
    image: "https://cdn.ecomm.ui.com/products/6d5c6141-e2e9-416a-b789-53e59416bb1a/853bc73b-f65b-4e59-a171-75c9a4a4615e.png",
    shortDescription: "Compact UniFi Wi-Fi 6 ceiling access point.",
    description:
      "The Ubiquiti UniFi U6+ is a compact dual-band Wi-Fi 6 access point for homes and small offices. It mounts on the ceiling, powers from PoE, and is managed in the UniFi Network application. The 2x2 radios cover a typical room or open office bay.",
  },
  {
    sku: "UBQ-U6-PRO",
    category: "ceiling",
    image: "https://cdn.ecomm.ui.com/products/8e88b222-7a55-4cf0-8677-ae9b6347fe84/e16aa122-b5e5-4ffb-9f1a-27ee14d9ab3d.png",
    shortDescription: "UniFi Wi-Fi 6 Pro access point for larger rooms.",
    description:
      "The Ubiquiti UniFi U6 Pro is a dual-band Wi-Fi 6 access point with a 4x4 radio on 5 GHz. It is aimed at offices, schools, and hotels that already run UniFi. PoE powers the unit, and UniFi Network handles firmware, SSIDs, and roaming.",
  },
  {
    sku: "UBQ-U7-PRO",
    category: "ceiling",
    image: "https://cdn.ecomm.ui.com/products/fa8dd4e4-36c8-4c79-a928-22c7bff2ce29/ab5bc8a4-6135-402e-a695-e3ea5e16d3e6.png",
    shortDescription: "UniFi Wi-Fi 7 access point with a 6 GHz band.",
    description:
      "The Ubiquiti UniFi U7 Pro is a tri-band Wi-Fi 7 access point with 6 GHz for newer laptops and phones. It fits dense offices on a UniFi network and powers from PoE+. UniFi Network manages the radios, VLANs, and guest access.",
  },
  {
    sku: "UBQ-LBE-M5",
    category: "bridge",
    image: "https://cdn.ecomm.ui.com/products/1f94b4f2-935d-402e-b4be-4b464f21fbbb/a0f3de3b-91e7-4df4-8df2-4bedbd45c91f.png",
    shortDescription: "5 GHz LiteBeam for building-to-building links.",
    description:
      "The Ubiquiti LiteBeam M5 is a 5 GHz airMAX outdoor CPE with a 23 dBi directional antenna. Point two of them at each other to link buildings, or use one as a client toward a tower. It mounts on a pole and is powered by passive PoE.",
  },
  {
    sku: "UBQ-LOCO-M5",
    category: "bridge",
    image: "https://cdn.ecomm.ui.com/products/4b6c80f5-5843-4ba8-8adf-f27586055332/00941f04-bcb1-4373-9525-eb244cd2e22c.png",
    shortDescription: "Compact 5 GHz NanoStation for short wireless bridges.",
    description:
      "The Ubiquiti NanoStation Loco M5 is a compact 5 GHz airMAX radio for short links across a compound. The integrated antenna and single Ethernet port keep the install small. It mounts on a pole and uses a 24 V PoE adapter.",
  },
  {
    sku: "UBQ-NS-M5",
    category: "bridge",
    image: "https://cdn.ecomm.ui.com/products/ecedd302-7e78-49d6-886b-f1326e96363f/588ef733-42b0-4199-84ac-f63beab6d9d8.png",
    shortDescription: "5 GHz NanoStation M5 for longer outdoor links.",
    description:
      "The Ubiquiti NanoStation M5 is a 5 GHz airMAX station with a larger integrated antenna than the Loco. It is used for point-to-point links and as a client radio. A second Ethernet port can feed a camera or another device at the far end.",
  },
  {
    sku: "UBQ-LOCO-M2",
    category: "bridge",
    image: "https://cdn.ecomm.ui.com/products/789a3201-c7c6-4c0f-adba-bd46fafbc8ab/85f0f0fc-5e73-436e-bae9-66fbb3799a2a.png",
    shortDescription: "Compact 2.4 GHz NanoStation for short outdoor links.",
    description:
      "The Ubiquiti NanoStation Loco M2 is a compact 2.4 GHz airMAX CPE. Choose it when a 5 GHz path is blocked or the link is short. It mounts on a pole, uses passive PoE, and works as a client or one end of a small bridge.",
  },
  {
    sku: "UBQ-NS-M2",
    category: "bridge",
    image: "https://cdn.ecomm.ui.com/products/2c14d4cd-376d-46e9-92ce-d5f3a130c54a/9bd828a1-45bf-4982-aee2-98c6f2b611c2.png",
    shortDescription: "2.4 GHz NanoStation M2 outdoor client and bridge.",
    description:
      "The Ubiquiti NanoStation M2 is a 2.4 GHz airMAX outdoor radio with an integrated antenna. It links nearby buildings or connects as a client where 5 GHz does not pass. Passive PoE powers it, and the enclosure is built for outdoor mounting.",
  },
  {
    sku: "TND-OAP1200",
    category: "outdoor",
    image: "https://static.tenda.com.cn/tdeweb/UserFiles/Info/image/20231229/20231229113228_1896.png",
    shortDescription: "AC1200 outdoor access point with an IP65 housing.",
    description:
      "The Tenda OAP1200 is an AC1200 dual-band outdoor access point for courtyards, compounds, and small campuses. The IP65 housing stands up to rain, and a gigabit port accepts 802.3af or passive PoE. Two external antennas extend coverage beyond a single room.",
  },
  {
    sku: "TND-OAP3000",
    category: "outdoor",
    image: "https://static.tenda.com.cn/img/2025/08/01/f86c216956724bf5ba76f35e63b7f7b2/6-6.png",
    shortDescription: "AX3000 Wi-Fi 6 access point for indoor or outdoor use.",
    description:
      "The Tenda OAP3000 is an AX3000 Wi-Fi 6 access point with an IP65 housing. It delivers up to 574 Mbps on 2.4 GHz and 2402 Mbps on 5 GHz, including 160 MHz channels. One 802.3at PoE cable supplies power and data for parks, schools, and estates.",
  },
  {
    sku: "TND-I27",
    category: "ceiling",
    image: "https://static.tenda.com.cn/tdeweb/UserFiles/Info/image/20221222/20221222152358_7701.jpg",
    shortDescription: "AX3000 Wi-Fi 6 ceiling access point for offices and hotels.",
    description:
      "The Tenda i27 is an AX3000 Wi-Fi 6 ceiling access point rated for coverage up to about 400 square metres. OFDMA and MU-MIMO keep many clients moving, and Tenda CloudFi manages several units together. It mounts on the ceiling and powers from 802.3at PoE.",
  },
  {
    sku: "TND-I26",
    category: "ceiling",
    image: "https://static.tenda.com.cn/tdcweb/products/i26/1000-11.png",
    shortDescription: "AX1500 Wi-Fi 6 ceiling access point for smaller rooms.",
    description:
      "The Tenda i26 is an AX1500 Wi-Fi 6 ceiling access point for shops, clinics, and small offices. Speed is up to 300 Mbps on 2.4 GHz and 1201 Mbps on 5 GHz. A gigabit 802.3af PoE port simplifies installation, with Tenda Cloud or a standalone web page for setup.",
  },
  {
    sku: "RUI-RAP6262",
    category: "outdoor",
    image: "https://eo-sgp-cos.ruijie.com/FU/Upload/Product/2022/8-17/202281731822386.jpg",
    shortDescription: "AX1800 outdoor Wi-Fi 6 access point with an IP68 housing.",
    description:
      "The Ruijie Reyee RG-RAP6262(G) is an AX1800 dual-band outdoor access point in a sealed UFO-style housing. It is built for pools, parking areas, and campuses, with IP68 protection and omnidirectional coverage. Ruijie Cloud and Reyee Mesh handle management and extra outdoor units.",
  },
  {
    sku: "RUI-RAP62-OD",
    category: "outdoor",
    image: "https://eo-sgp-cos.ruijie.com/background/other/2024-06-14/2e0cbd7b0d3f4199bb095fbe75532f1b.png",
    shortDescription: "AX3000 Wi-Fi 6 access point for indoor or outdoor walls.",
    description:
      "The Ruijie Reyee RG-RAP62-OD is an AX3000 Wi-Fi 6 access point for corridors, dining areas, and backyards. The IP65 housing mounts on a wall or pole, and built-in antennas keep the install tidy. Reyee Cloud adds mesh, a guest portal, and roaming.",
  },
  {
    sku: "RUI-RAP6202",
    category: "outdoor",
    image: "https://eo-sgp-cos.ruijie.com/FU/Upload/Product/2022/8-18/202281833511100.png",
    shortDescription: "AC1300 omnidirectional outdoor access point.",
    description:
      "The Ruijie Reyee RG-RAP6202(G) is an AC1300 outdoor access point with the same sealed round housing as the Wi-Fi 6 models. It covers pools, plazas, and warehouses with omnidirectional antennas and an IP68 rating. Power is PoE, and Ruijie Cloud manages the unit.",
  },
  {
    sku: "RUI-RAP52-OD",
    category: "outdoor",
    image: "https://eo-sgp-cos.ruijie.com/background/other/2023-11-07/643f51278859491b83f625a8a5f2d62a.png",
    shortDescription: "AC1300 outdoor access point with two external antennas.",
    description:
      "The Ruijie Reyee RG-RAP52-OD is an AC1300 dual-band outdoor access point with two external antennas and an IP65 housing. It mounts on a wall or pole for villas, shops, and open areas. A gigabit PoE port and Reyee Cloud keep installation and management simple.",
  },
  {
    sku: "WAV-AX3000",
    category: "outdoor",
    image: "https://files2.wavlink.com/images/1-EN-produtc/WN573HX3/VIVE1.jpg",
    shortDescription: "AX3000 outdoor Wi-Fi 6 access point with four antennas.",
    description:
      "The Wavlink WL-WN573HX3 is an AX3000 outdoor Wi-Fi 6 access point and repeater. Four external antennas and an IP67 housing suit farms, compounds, and CCTV yards. It can run as an access point, router, or repeater, and it accepts active or passive PoE.",
  },
];

function download(url, redirects = 0) {
  return new Promise((resolve, reject) => {
    const lib = url.startsWith("https") ? https : http;
    const req = lib.get(url, { headers: { "User-Agent": "Mozilla/5.0" } }, (res) => {
      if ([301, 302, 303, 307, 308].includes(res.statusCode) && res.headers.location && redirects < 4) {
        res.resume();
        return resolve(download(new URL(res.headers.location, url).href, redirects + 1));
      }
      const chunks = [];
      res.on("data", (chunk) => chunks.push(chunk));
      res.on("end", () =>
        resolve({
          status: res.statusCode,
          type: res.headers["content-type"] || "",
          buffer: Buffer.concat(chunks),
        })
      );
    });
    req.setTimeout(25000, () => req.destroy(new Error("timeout")));
    req.on("error", reject);
  });
}

function isImage(buffer) {
  if (!buffer || buffer.length < 1000) return false;
  const jpeg = buffer[0] === 0xff && buffer[1] === 0xd8;
  const png = buffer[0] === 0x89 && buffer[1] === 0x50;
  const webp = buffer.slice(0, 4).toString() === "RIFF";
  return jpeg || png || webp;
}

async function main() {
  await connectDb();
  const uploaded = {};

  for (const item of PRODUCTS) {
    const product = await Product.findOne({ sku: item.sku });
    if (!product) {
      console.log("Missing product", item.sku);
      continue;
    }
    const file = await download(item.image);
    if (file.status !== 200 || !isImage(file.buffer)) {
      throw new Error(`Bad image for ${item.sku}: HTTP ${file.status}, ${file.buffer.length} bytes`);
    }
    const saved = await uploadBuffer(file.buffer, {
      folder: "products",
      publicId: item.sku.toLowerCase(),
      mimeType: file.type,
      allowLocalFallback: false,
    });
    uploaded[item.sku] = saved.url;
    product.images = [{ url: saved.url, sortOrder: 0 }];
    product.shortDescription = item.shortDescription;
    product.description = item.description;
    product.seoTitle = product.name;
    product.seoDescription = item.shortDescription;
    await product.save();
    console.log("Photo", item.sku);
  }

  const categories = {};
  for (const cat of CATEGORIES) {
    let doc = await Category.findOne({ slug: cat.slug });
    const imageUrl = uploaded[cat.imageSku];
    if (!doc) {
      doc = await Category.create({
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        imageUrl,
        sortOrder: cat.sortOrder,
        isActive: true,
      });
    } else {
      doc.name = cat.name;
      doc.description = cat.description;
      doc.imageUrl = imageUrl;
      doc.sortOrder = cat.sortOrder;
      doc.isActive = true;
      await doc.save();
    }
    categories[cat.key] = doc;
    console.log("Category", cat.name);
  }

  for (const item of PRODUCTS) {
    await Product.updateOne({ sku: item.sku }, { $set: { category: categories[item.category]._id } });
  }

  const retired = await Category.findOne({ name: /^access points$/i });
  if (retired) {
    const left = await Product.countDocuments({ category: retired._id });
    if (left === 0) {
      retired.isActive = false;
      await retired.save();
      console.log("Hid empty category", retired.name);
    }
  }

  const summary = await Product.find({}, "sku name").populate("category", "name").lean();
  for (const row of summary) console.log(`${row.sku} -> ${row.category?.name || "none"}`);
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

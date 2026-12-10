/**
 * Remove the Hardware and Mikrotiks categories created for testing.
 * Run: node src/scripts/remove-test-categories.js
 */
require("dotenv").config();
const { connectDb, disconnectDb } = require("../lib/db");
const { Category, Product } = require("../models");

const NAMES = [/^networking$/i];

async function main() {
  await connectDb();
  const cats = await Category.find({ $or: NAMES.map((name) => ({ name })) });
  if (!cats.length) {
    console.log("No matching categories.");
    await disconnectDb();
    return;
  }

  for (const cat of cats) {
    const products = await Product.countDocuments({ category: cat._id });
    if (products > 0) {
      throw new Error(`${cat.name} still has ${products} products. Not deleted.`);
    }
    await Category.deleteOne({ _id: cat._id });
    console.log(`Removed ${cat.name}`);
  }

  const left = await Category.find({ isActive: true }, "name").sort({ sortOrder: 1, name: 1 }).lean();
  console.log("Active categories:", left.map((c) => c.name).join(", ") || "(none)");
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

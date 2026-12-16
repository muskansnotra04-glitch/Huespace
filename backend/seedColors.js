const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

require("dotenv").config();
require("dotenv").config();

const mongoose = require("mongoose");
const Color = require("./models/Color");

const colors = [
  { name: "Forest Green", hex: "#315B4C", category: "Nature" },
  { name: "Sage Green", hex: "#A3B18A", category: "Nature" },
  { name: "Olive Mist", hex: "#7B8060", category: "Nature" },
  { name: "Warm Cream", hex: "#F2E8D5", category: "Neutral" },
  { name: "Soft Beige", hex: "#D8C3A5", category: "Neutral" },
  { name: "Dusty Rose", hex: "#C58F91", category: "Pastel" },
  { name: "Sky Blue", hex: "#A7C7D9", category: "Pastel" },
  { name: "Terracotta", hex: "#C16B4B", category: "Earthy" },
];

async function seedColors() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    for (const color of colors) {
      await Color.findOneAndUpdate(
        { hex: color.hex },
        color,
        { upsert: true, new: true }
      );
    }

    console.log("8 starter colours added successfully!");
  } catch (error) {
    console.error("Error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

seedColors();

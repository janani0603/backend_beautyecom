const mongoose = require("mongoose");
const Product = require("./models/Product");
require("dotenv").config();

const sampleProducts = [
  {
    name: "Glow Serum",
    category: "Skincare",
    description: "Brightening serum for radiant skin",
    price: 1299,
    stock: 50,
    image: "/glow serum.jpg"
  },
  {
    name: "Hydrating Cream",
    category: "Skincare", 
    description: "Deep moisturizing cream for all skin types",
    price: 899,
    stock: 30,
    image: "/hydrating cream.jpg"
  },
  {
    name: "Revitalizing Mask",
    category: "Skincare",
    description: "Weekly treatment mask for skin renewal",
    price: 599,
    stock: 25,
    image: "/revitalizing mask.jpg"
  }
];

async function seedProducts() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");
    
    // Clear existing products
    await Product.deleteMany({});
    console.log("Cleared existing products");
    
    // Insert sample products
    await Product.insertMany(sampleProducts);
    console.log("Sample products added successfully!");
    
    process.exit(0);
  } catch (error) {
    console.error("Error seeding products:", error);
    process.exit(1);
  }
}

seedProducts();
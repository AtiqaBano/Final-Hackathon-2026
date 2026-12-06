require("dotenv").config();
const mongoose = require("mongoose");
const Service = require("./models/Service");

const services = [
  { serviceId: "home-cleaning", name: "Home Cleaning", category: "Home", minPrice: 1000, maxPrice: 5000 },
  { serviceId: "plumbing", name: "Plumbing", category: "Home", minPrice: 500, maxPrice: 4000 },
  { serviceId: "electrician", name: "Electrician", category: "Home", minPrice: 500, maxPrice: 3000 },
  { serviceId: "ac-repair", name: "AC Repair", category: "Home", minPrice: 1000, maxPrice: 6000 },
  { serviceId: "doctor", name: "Doctor Consultation", category: "Health", minPrice: 1000, maxPrice: 5000 }
];

async function seedServices() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    await Service.deleteMany({});
    await Service.insertMany(services);
    console.log("Services added successfully");
  } catch (error) {
    console.error(error.message);
  } finally {
    await mongoose.disconnect();
  }
}

seedServices();
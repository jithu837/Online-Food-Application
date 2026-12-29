const mongoose = require('mongoose');

const menuItemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  description: String,
  image: String,
  isVeg: { type: Boolean, default: true },
  available: { type: Boolean, default: true },
  category: { type: String, default: 'Recommended' }
});

const restaurantSchema = new mongoose.Schema({
  name: { type: String, required: true },
  cuisine: String,
  address: String,
  image: String,
  isOpen: { type: Boolean, default: true },
  rating: { type: Number, min: 0, max: 5 },
  deliveryMinutes: Number,
  costForTwo: Number,
  offerText: String,
  isPureVeg: { type: Boolean, default: false },
  menu: [menuItemSchema]
}, { timestamps: true });

module.exports = mongoose.model('Restaurant', restaurantSchema);
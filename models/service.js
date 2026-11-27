const mongoose = require('mongoose');

// Each document records one service performed on the car.
const serviceSchema = new mongoose.Schema({
  serviceType: { type: String, required: true, trim: true },
  serviceDate: { type: Date, required: true },
  mileageKm: { type: Number, required: true, min: 0 },
  notes: { type: String, trim: true }
});

module.exports = mongoose.model('Service', serviceSchema);
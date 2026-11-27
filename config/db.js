require('dotenv').config();

// Read the Atlas connection string from .env.
module.exports = { URI: process.env.MONGODB_URI };
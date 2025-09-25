// models/User.js
const mongoose = require('mongoose');

const RefreshTokenSchema = new mongoose.Schema({
  tokenHash: String,
  createdAt: { type: Date, default: Date.now },
  expiresAt: Date
});

const UserSchema = new mongoose.Schema({
  name: { type: String, required: false },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  // optionally store other user profile fields
  createdAt: { type: Date, default: Date.now },
  refreshTokens: [RefreshTokenSchema]
});

module.exports = mongoose.model('User', UserSchema);

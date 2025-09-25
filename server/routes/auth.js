// routes/auth.js
const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
require('dotenv').config();

const router = express.Router();

const ACCESS_EXPIRES = process.env.ACCESS_TOKEN_EXPIRES_IN || '15m';
const REFRESH_EXPIRES = process.env.REFRESH_TOKEN_EXPIRES_IN || '7d';
const REFRESH_COOKIE_NAME = 'jid'; // cookie name for refresh token

function signAccessToken(userId) {
  return jwt.sign({ userId }, process.env.JWT_ACCESS_SECRET, { expiresIn: ACCESS_EXPIRES });
}

function signRefreshToken(userId) {
  return jwt.sign({ userId }, process.env.JWT_REFRESH_SECRET, { expiresIn: REFRESH_EXPIRES });
}

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

// Register
router.post('/register', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'email, password required' });

    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: 'Email already registered' });

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ email, passwordHash });

    res.status(201).json({ message: 'User created', userId: user._id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'email and password required' });

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(400).json({ message: 'Invalid credentials' });

    // create tokens
    const accessToken = signAccessToken(user._id);
    const refreshToken = signRefreshToken(user._id);

    // store hashed refresh token in DB (so we can revoke)
    const tokenHash = hashToken(refreshToken);
    const expiresAt = new Date(Date.now() + parseDurationToMs(REFRESH_EXPIRES));
    user.refreshTokens.push({ tokenHash, expiresAt });
    await user.save();

    // set refresh token in httpOnly cookie
    res.cookie(REFRESH_COOKIE_NAME, refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: parseDurationToMs(REFRESH_EXPIRES)
    });

    res.json({ accessToken, user: { id: user._id, name: user.name, email: user.email } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Refresh token
router.post('/refresh-token', async (req, res) => {
  try {
    const refreshToken = req.cookies[REFRESH_COOKIE_NAME];
    if (!refreshToken) return res.status(401).json({ message: 'No refresh token' });

    let payload;
    try {
      payload = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    } catch (err) {
      return res.status(401).json({ message: 'Invalid refresh token' });
    }

    const user = await User.findById(payload.userId);
    if (!user) return res.status(401).json({ message: 'User not found' });

    const tokenHash = hashToken(refreshToken);
    // check stored refresh tokens
    const matched = user.refreshTokens.find(rt => rt.tokenHash === tokenHash);
    if (!matched) {
      // possible reuse or invalidated
      user.refreshTokens = []; // revoke all to be safe
      await user.save();
      return res.status(401).json({ message: 'Refresh token not recognized' });
    }

    // optional: check expiry
    if (matched.expiresAt && matched.expiresAt < new Date()) {
      // remove expired entry
      user.refreshTokens = user.refreshTokens.filter(rt => rt.tokenHash !== tokenHash);
      await user.save();
      return res.status(401).json({ message: 'Refresh token expired' });
    }

    // issue new access token (and optionally new refresh token)
    const newAccessToken = signAccessToken(user._id);

    // (OPTIONAL) rotate refresh token: create a new refresh token, replace the stored hash
    const newRefreshToken = signRefreshToken(user._id);
    const newTokenHash = hashToken(newRefreshToken);
    const newExpiresAt = new Date(Date.now() + parseDurationToMs(REFRESH_EXPIRES));

    // remove old token entry and push new one
    user.refreshTokens = user.refreshTokens.filter(rt => rt.tokenHash !== tokenHash);
    user.refreshTokens.push({ tokenHash: newTokenHash, expiresAt: newExpiresAt });
    await user.save();

    // set new cookie
    res.cookie(REFRESH_COOKIE_NAME, newRefreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: parseDurationToMs(REFRESH_EXPIRES)
    });

    res.json({ accessToken: newAccessToken });
  } catch (err) {
    console.error('refresh error', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Logout
router.post('/logout', async (req, res) => {
  try {
    const refreshToken = req.cookies[REFRESH_COOKIE_NAME];
    if (refreshToken) {
      try {
        const payload = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
        const user = await User.findById(payload.userId);
        if (user) {
          const tokenHash = hashToken(refreshToken);
          user.refreshTokens = user.refreshTokens.filter(rt => rt.tokenHash !== tokenHash);
          await user.save();
        }
      } catch (_) {
        // ignore
      }
    }
    // clear cookie
    res.clearCookie(REFRESH_COOKIE_NAME, { httpOnly: true, sameSite: 'lax' });
    res.json({ message: 'Logged out' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * parse simplistic durations like "15m", "7d" into ms
 * supports m, h, d
 */
function parseDurationToMs(str) {
  if (!str) return 0;
  const match = /^(\d+)([smhd])$/.exec(str);
  if (!match) {
    // fallback: if it ends with m or d etc, try to parse; else default 7d
    if (str.endsWith('m')) return Number(str.replace('m', '')) * 60 * 1000;
    if (str.endsWith('h')) return Number(str.replace('h', '')) * 60 * 60 * 1000;
    if (str.endsWith('d')) return Number(str.replace('d', '')) * 24 * 60 * 60 * 1000;
    return 7 * 24 * 60 * 60 * 1000;
  }
  const val = Number(match[1]);
  const unit = match[2];
  switch (unit) {
    case 's': return val * 1000;
    case 'm': return val * 60 * 1000;
    case 'h': return val * 60 * 60 * 1000;
    case 'd': return val * 24 * 60 * 60 * 1000;
    default: return val * 60 * 1000;
  }
}

module.exports = router;

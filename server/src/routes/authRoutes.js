import bcrypt from 'bcryptjs';
import express from 'express';
import jwt from 'jsonwebtoken';
import requireAuth from '../middleware/authMiddleware.js';
import User from '../models/User.js';

const router = express.Router();

function signToken(userId) {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email
  };
}

function validateCredentials({ name, email, password }, requireName) {
  if (requireName && !name?.trim()) {
    return 'Name is required';
  }

  if (!email?.trim() || !/^\S+@\S+\.\S+$/.test(email)) {
    return 'A valid email address is required';
  }

  if (!password || password.length < 6) {
    return 'Password must be at least 6 characters';
  }

  return null;
}

router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const validationError = validateCredentials({ name, email, password }, true);

    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword
    });

    res.status(201).json({
      message: 'Registration successful',
      token: signToken(user._id),
      user: publicUser(user)
    });
  } catch (error) {
    res.status(500).json({ message: 'Unable to register right now' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const validationError = validateCredentials({ email, password }, false);

    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });
    const passwordMatches = user ? await bcrypt.compare(password, user.password) : false;

    if (!user || !passwordMatches) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    res.json({
      message: 'Login successful',
      token: signToken(user._id),
      user: publicUser(user)
    });
  } catch (error) {
    res.status(500).json({ message: 'Unable to login right now' });
  }
});

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: publicUser(req.user) });
});

export default router;

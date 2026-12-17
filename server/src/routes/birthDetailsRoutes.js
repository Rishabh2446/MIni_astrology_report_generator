import express from 'express';
import requireAuth from '../middleware/authMiddleware.js';
import BirthDetails from '../models/BirthDetails.js';

const router = express.Router();

function isRealDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

function stringValue(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function validateBirthDetails(payload) {
  const errors = {};
  const fullName = stringValue(payload.fullName);
  const dateOfBirth = stringValue(payload.dateOfBirth);
  const timeOfBirth = stringValue(payload.timeOfBirth);
  const placeOfBirth = stringValue(payload.placeOfBirth);

  if (!fullName) {
    errors.fullName = 'Full Name is required.';
  } else if (fullName.length < 2) {
    errors.fullName = 'Full Name must be at least 2 characters.';
  } else if (fullName.length > 100) {
    errors.fullName = 'Full Name must be 100 characters or fewer.';
  }

  if (!dateOfBirth) {
    errors.dateOfBirth = 'Date of Birth is required.';
  } else if (!isRealDate(dateOfBirth)) {
    errors.dateOfBirth = 'Enter a valid date in YYYY-MM-DD format.';
  } else if (new Date(`${dateOfBirth}T00:00:00Z`) > new Date()) {
    errors.dateOfBirth = 'Date of Birth cannot be in the future.';
  }

  if (!timeOfBirth) {
    errors.timeOfBirth = 'Time of Birth is required.';
  } else if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(timeOfBirth)) {
    errors.timeOfBirth = 'Enter a valid time in HH:MM format.';
  }

  if (!placeOfBirth) {
    errors.placeOfBirth = 'Place of Birth is required.';
  } else if (placeOfBirth.length < 2) {
    errors.placeOfBirth = 'Place of Birth must be at least 2 characters.';
  } else if (placeOfBirth.length > 120) {
    errors.placeOfBirth = 'Place of Birth must be 120 characters or fewer.';
  }

  return {
    errors,
    cleaned: {
      fullName,
      dateOfBirth,
      timeOfBirth,
      placeOfBirth
    }
  };
}

function publicBirthDetails(details) {
  return {
    fullName: details.fullName,
    dateOfBirth: details.dateOfBirth,
    timeOfBirth: details.timeOfBirth,
    placeOfBirth: details.placeOfBirth,
    updatedAt: details.updatedAt
  };
}

router.get('/', requireAuth, async (req, res) => {
  try {
    const details = await BirthDetails.findOne({ user: req.user._id });
    res.json({ birthDetails: details ? publicBirthDetails(details) : null });
  } catch (error) {
    res.status(500).json({ message: 'Unable to load birth details right now.' });
  }
});

router.put('/', requireAuth, async (req, res) => {
  try {
    const { errors, cleaned } = validateBirthDetails(req.body || {});

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ message: 'Please correct the highlighted fields.', errors });
    }

    const details = await BirthDetails.findOneAndUpdate(
      { user: req.user._id },
      { ...cleaned, user: req.user._id },
      { returnDocument: 'after', upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );

    res.json({ message: 'Birth details saved successfully.', birthDetails: publicBirthDetails(details) });
  } catch (error) {
    res.status(500).json({ message: 'Unable to save birth details right now.' });
  }
});

export default router;

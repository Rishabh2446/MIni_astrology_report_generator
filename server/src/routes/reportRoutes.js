import express from 'express';
import requireAuth from '../middleware/authMiddleware.js';
import BirthDetails from '../models/BirthDetails.js';
import { generateAstrologyReport } from '../services/astrologyService.js';

const router = express.Router();

router.get('/', requireAuth, async (req, res) => {
  try {
    const birthDetails = await BirthDetails.findOne({ user: req.user._id });

    if (!birthDetails) {
      return res.status(404).json({
        code: 'BIRTH_DETAILS_MISSING',
        message: 'Enter your birth details before generating an astrology report.'
      });
    }

    const report = await generateAstrologyReport(req.user._id.toString(), birthDetails);
    res.json({ message: 'Astrology report generated successfully.', report });
  } catch (error) {
    if (error.status && error.code) {
      return res.status(error.status).json({
        code: error.code,
        message: error.message,
        diagnostic: error.diagnostic || {}
      });
    }

    console.error(error);
    res.status(500).json({
      code: 'REPORT_GENERATION_FAILED',
      message: 'The astrology report could not be generated right now. Please try again.'
    });
  }
});

export default router;

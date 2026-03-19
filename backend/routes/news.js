/**
 * News API Routes
 * GET /news/:countryCode - Fetch top 5 headlines for a country
 */

import express from 'express';
import { fetchNewsByCountry } from '../services/newsService.js';

const router = express.Router();

/**
 * GET /api/news/:countryCode
 * Returns top 5 news headlines for the given country
 * Country code: ISO 3166-1 alpha-2 (e.g., us, gb, in)
 */
router.get('/:countryCode', async (req, res) => {
  try {
    const { countryCode } = req.params;
    const countryName = req.query.countryName;

    if (!countryCode || countryCode.length !== 2) {
      return res.status(400).json({ error: 'Invalid country code. Use ISO 3166-1 alpha-2 (e.g., us, gb)' });
    }

    const articles = await fetchNewsByCountry(countryCode, countryName);
    res.json({ countryCode: countryCode.toLowerCase(), articles });
  } catch (error) {
    console.error('News route error:', error);
    res.status(500).json({ error: 'Failed to fetch news' });
  }
});

export default router;

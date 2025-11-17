const express = require('express');
const FavoriteCity = require('../models/FavoriteCity');

const router = express.Router();

// GET /api/favorites
router.get('/', async (req, res) => {
  try {
    const favorites = await FavoriteCity.find().sort({ createdAt: -1 });
    res.json(favorites);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching favorites.' });
  }
});

// POST /api/favorites
router.post('/', async (req, res) => {
  const { name, country } = req.body;
  if (!name) {
    return res.status(400).json({ message: 'City name is required.' });
  }

  try {
    let city = await FavoriteCity.findOne({ name });
    if (!city) {
      city = await FavoriteCity.create({ name, country });
    }
    res.status(201).json(city);
  } catch (err) {
    res.status(500).json({ message: 'Error saving favorite city.' });
  }
});

// DELETE /api/favorites/:id
router.delete('/:id', async (req, res) => {
  try {
    await FavoriteCity.findByIdAndDelete(req.params.id);
    res.json({ message: 'Favorite city deleted.' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting favorite city.' });
  }
});

module.exports = router;

const express = require('express');
const axios = require('axios');

const router = express.Router();

// GET /api/weather?city=Chennai
router.get('/', async (req, res) => {
  const { city } = req.query;

  if (!city) {
    return res.status(400).json({ message: 'City query parameter is required.' });
  }

  try {
    const apiKey = process.env.OPENWEATHER_API_KEY;
    const base = 'https://api.openweathermap.org/data/2.5';

    const [currentRes, forecastRes] = await Promise.all([
      axios.get(`${base}/weather`, {
        params: { q: city, appid: apiKey, units: 'metric' }
      }),
      axios.get(`${base}/forecast`, {
        params: { q: city, appid: apiKey, units: 'metric', cnt: 24 } // next 24 * 3h = ~3 days
      })
    ]);

    const current = currentRes.data;
    const forecast = forecastRes.data;

    // Group forecast by date
    const dailyMap = {};
    forecast.list.forEach(item => {
      const date = item.dt_txt.split(' ')[0]; // "2025-11-17 12:00:00" -> "2025-11-17"
      if (!dailyMap[date]) {
        dailyMap[date] = {
          temps: [],
          icon: item.weather[0].icon,
          description: item.weather[0].description
        };
      }
      dailyMap[date].temps.push(item.main.temp);
    });

    const daily = Object.entries(dailyMap).map(([date, value]) => ({
      date,
      min: Math.min(...value.temps),
      max: Math.max(...value.temps),
      icon: value.icon,
      description: value.description
    }));

    res.json({
      city: current.name,
      country: current.sys.country,
      current: {
        temp: current.main.temp,
        feelsLike: current.main.feels_like,
        humidity: current.main.humidity,
        pressure: current.main.pressure,
        windSpeed: current.wind.speed,
        description: current.weather[0].description,
        icon: current.weather[0].icon
      },
      daily
    });
  } catch (err) {
    console.error(err.response?.data || err.message);
    if (err.response?.status === 404) {
      res.status(404).json({ message: 'City not found.' });
    } else {
      res.status(500).json({ message: 'Error fetching weather data.' });
    }
  }
});

module.exports = router;

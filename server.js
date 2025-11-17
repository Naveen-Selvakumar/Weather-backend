require('dotenv').config();
const express = require('express');
const cors = require('cors');

const connectDB = require('./config/db');
const weatherRoutes = require('./routes/weatherRoutes');
const favoriteRoutes = require('./routes/favoriteRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// DB
connectDB();

// Middleware




app.use(cors({
  origin: ["https://weather-frontend-rust.vercel.app"],
  methods: "GET,POST,PUT,DELETE",
  credentials: true
}));

app.options("*", cors());

app.use(express.json());

// Routes
app.get('/', (req, res) => {
  res.send('Weather API is running ✅');
});

app.use('/api/weather', weatherRoutes);
app.use('/api/favorites', favoriteRoutes);

// Start server
app.listen(PORT, () => {
  console.log(`🌐 Server running on port ${PORT}`);
});

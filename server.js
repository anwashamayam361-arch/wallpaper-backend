// server.js — Wallpaper Like API with MongoDB

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// MongoDB connection
mongoose.connect(process.env.MONGO_URI || 'mongodb://anwashamayam361_db_user:LNobKp0LEVmyjjxv@cluster0-shard-00-00.azfq3za.mongodb.net:27017,cluster0-shard-00-01.azfq3za.mongodb.net:27017,cluster0-shard-00-02.azfq3za.mongodb.net:27017/wallpaperdb?ssl=true&replicaSet=atlas-ld6p3n&authSource=admin', {
  serverSelectionTimeoutMS: 30000,
  connectTimeoutMS: 30000,
})

.then(() => console.log('✅ MongoDB Connected'))
  .catch(err => console.log('❌ DB Error:', err));

// Schema — imageUrl aur likes store honge
const LikeSchema = new mongoose.Schema({
  imageUrl: { type: String, required: true, unique: true },
  likes:    { type: Number, default: 0 },
  createdAt:{ type: Date, default: Date.now },
});

const Like = mongoose.model('Like', LikeSchema);

// POST /like — like karo
app.post('/like', async (req, res) => {
  try {
    const { imageUrl } = req.body;
    const doc = await Like.findOneAndUpdate(
      { imageUrl },
      { $inc: { likes: 1 } },
      { upsert: true, new: true }
    );
    res.json({ success: true, likes: doc.likes });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /unlike — unlike karo
app.post('/unlike', async (req, res) => {
  try {
    const { imageUrl } = req.body;
    const doc = await Like.findOneAndUpdate(
      { imageUrl },
      { $inc: { likes: -1 } },
      { new: true }
    );
    res.json({ success: true, likes: doc?.likes ?? 0 });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /likes — saare liked images dekho
app.get('/likes', async (req, res) => {
  try {
    const all = await Like.find();
    res.json(all);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Server start on port 3000
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
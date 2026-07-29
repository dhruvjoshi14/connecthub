const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

// Load environment variables
dotenv.config();

// Connect to MongoDB
connectDB().then(() => {
  // Seed a default creator user if the database is empty
  seedDefaultUser();
});

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
const authRoutes = require('./routes/authRoutes');
const postRoutes = require('./routes/postRoutes');
const commentRoutes = require('./routes/commentRoutes');
const followRoutes = require('./routes/followRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api', followRoutes); // Mounts /api/follow/:userId and /api/unfollow/:userId

// Root Route
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to the ConnectHub API!' });
});

// 404 Route handler
app.use((req, res, next) => {
  res.status(404).json({ message: `Route not found - ${req.originalUrl}` });
});

// Global Error Handler
app.use((err, req, res, next) => {
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode).json({
    message: err.message,
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
});

// Seed default creator user helper
const seedDefaultUser = async () => {
  try {
    const User = require('./models/User');
    const userCount = await User.countDocuments();
    if (userCount === 0) {
      const bcrypt = require('bcryptjs');
      const hashedPassword = await bcrypt.hash('password123', 10);
      await User.create({
        name: 'ConnectHub Developer',
        email: 'dev@connecthub.com',
        password: hashedPassword,
        bio: 'The lead creator of ConnectHub. Follow me for updates and system news!',
        followers: [],
        following: []
      });
      console.log('Seeded default developer user: dev@connecthub.com / password123');
    }
  } catch (error) {
    console.error('Error seeding default user:', error.message);
  }
};

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

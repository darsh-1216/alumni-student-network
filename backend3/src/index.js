const dns = require('dns');
try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch (e) {}

// Only load dotenv in development
if (process.env.NODE_ENV !== 'production') {
  require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
}

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const http = require('http');
const socketIO = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = socketIO(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
  },
});

// Middleware
const corsOptions = {
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Store io in app for use in routes
app.set('io', io);

// Routes
const authRoutes = require('./routes/auth-new');
const usersRoutes = require('./routes/users').default;
const adminRoutes = require('./routes/admin');
const profileRoutes = require('./routes/profile');
const postsRoutes = require('./routes/posts');
const connectionsRoutes = require('./routes/connections');
const chatsRoutes = require('./routes/chats');
const eventsRoutes = require('./routes/events').default;
const internshipsRoutes = require('./routes/internships').default;
const startupsRoutes = require('./routes/startups').default;
const challengesRoutes = require('./routes/challenges').default;
const activityRoutes = require('./routes/activity').default;
const recommendationsRoutes = require('./routes/recommendations').default;
const notificationsRoutes = require('./routes/notifications').default;
const alumniRoutes = require('./routes/alumni');
const opportunitiesRoutes = require('./routes/opportunities');
const uploadRoutes = require('./routes/upload');

// Health & Root check
app.get('/', (req, res) => {
  res.json({
    message: 'AluVerse API Server is running!',
    status: 'online',
    healthCheck: '/health',
    timestamp: new Date().toISOString()
  });
});

app.get('/health', (req, res) => {
  res.json({ ok: true, timestamp: new Date().toISOString() });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/posts', postsRoutes);
app.use('/api/connections', connectionsRoutes);
app.use('/api/chats', chatsRoutes);
app.use('/api/events', eventsRoutes);
app.use('/api/internships', internshipsRoutes);
app.use('/api/startups', startupsRoutes);
app.use('/api/challenges', challengesRoutes);
app.use('/api/activity', activityRoutes);
app.use('/api/recommendations', recommendationsRoutes);
app.use('/api/notifications', notificationsRoutes);
app.use('/api/alumni', alumniRoutes);
app.use('/api/opportunities', opportunitiesRoutes);
app.use('/api/upload', uploadRoutes);

// Socket.IO Handler for Real-Time Features
io.on('connection', (socket) => {
  console.log(`[SOCKET.IO] User connected: ${socket.id}`);

  // Join user room
  socket.on('join-user', (userId) => {
    socket.join(`user_${userId}`);
    console.log(`[SOCKET.IO] User ${userId} joined room user_${userId}`);
  });

  // Leave user room
  socket.on('leave-user', (userId) => {
    socket.leave(`user_${userId}`);
    console.log(`[SOCKET.IO] User ${userId} left room user_${userId}`);
  });

  // Handle chat messages
  socket.on('send-message', (data) => {
    const { chatId, message } = data;
    io.to(`chat_${chatId}`).emit('new-message', message);
  });

  // Join chat room
  socket.on('join-chat', (chatId) => {
    socket.join(`chat_${chatId}`);
    socket.broadcast.to(`chat_${chatId}`).emit('user-typing', { status: 'online' });
  });

  // Real-time notifications
  socket.on('subscribe-notifications', (userId) => {
    socket.join(`notifications_${userId}`);
  });

  // Disconnect
  socket.on('disconnect', () => {
    console.log(`[SOCKET.IO] User disconnected: ${socket.id}`);
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Not Found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('[ERROR]', err);
  res.status(500).json({ message: 'Internal Server Error', error: err.message });
});

// Start server
const start = async () => {
  const port = Number(process.env.PORT || 4000);
  const env = process.env.NODE_ENV || 'development';
  
  console.log(`[SERVER] Starting in ${env} mode...`);
  console.log(`[SERVER] Backend working directory: ${process.cwd()}`);
  console.log(`[SERVER] CORS enabled for: ${process.env.FRONTEND_URL || 'http://localhost:5173'}`);

  // Connect to MongoDB Atlas
  const connectWithRetry = async () => {
    const mongoUri = process.env.MONGODB_URI;
    let connected = false;

    if (mongoUri) {
      try {
        console.log('[DATABASE] Connecting to MongoDB Atlas (aluverse)...');
        await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 10000 });
        console.log('[DATABASE] ✓ MongoDB Atlas connected successfully to database "aluverse"');
        connected = true;
      } catch (err) {
        console.error('[DATABASE] ✗ MongoDB Atlas connection failed:', err.message);
        if (process.env.NODE_ENV === 'production') {
          process.exit(1);
        }
      }
    }

    if (!connected) {
      try {
        console.warn('[DATABASE] ⚠️ Trying local MongoDB fallback...');
        await mongoose.connect('mongodb://127.0.0.1:27017/aluverse', { serverSelectionTimeoutMS: 2000 });
        console.log('[DATABASE] ✓ MongoDB connected (Local)');
        connected = true;
      } catch (localErr) {
        console.error('[DATABASE] ✗ Failed to connect to local MongoDB:', localErr.message);
        console.log('\n💡 TIP: Please whitelist IP in MongoDB Atlas Network Access (0.0.0.0/0) at:');
        console.log('   https://cloud.mongodb.com -> Security -> Network Access -> Add IP Address\n');
        
        // Retry connecting to MongoDB Atlas every 15 seconds
        setTimeout(connectWithRetry, 15000);
      }
    }

    if (connected) {
      try {
        const { initializeAlumniFromCSV, watchCSVForChanges } = require('./utils/csvManager');
        await initializeAlumniFromCSV();
        watchCSVForChanges();

        // Run seed check
        const User = require('./models/User');
        const adminExists = await User.findOne({ email: 'admin@aluverse.com' });
        if (!adminExists) {
          console.log('[DATABASE] Seeding initial demo users and items...');
          const Event = require('./models/Event').default || require('./models/Event');
          const Startup = require('./models/Startup').default || require('./models/Startup');
          const Challenge = require('./models/Challenge').default || require('./models/Challenge');
          const Internship = require('./models/Internship').default || require('./models/Internship');
          const bcrypt = require('bcrypt');

          let admin = await User.findOne({ role: 'admin' });
          if (!admin) {
            const passwordHash = await bcrypt.hash('admin123', 10);
            admin = await User.create({
              name: 'Admin User',
              email: 'admin@aluverse.com',
              role: 'admin',
              isActive: true,
              isProfileComplete: true,
              passwordHash,
            });
          }

          let student = await User.findOne({ role: 'student' });
          if (!student) {
            const passwordHash = await bcrypt.hash('student123', 10);
            student = await User.create({
              name: 'Alex Student',
              email: 'student@aluverse.com',
              role: 'student',
              department: 'Computer Science',
              batch: '2025',
              isActive: true,
              isProfileComplete: true,
              passwordHash,
            });
          }

          let alumniUser = await User.findOne({ email: 'alumni@aluverse.com' });
          if (!alumniUser) {
            const passwordHash = await bcrypt.hash('alumni123', 10);
            alumniUser = await User.create({
              name: 'Sarah Alumni',
              email: 'alumni@aluverse.com',
              role: 'alumni',
              department: 'Computer Science',
              batch: '2020',
              currentJobTitle: 'Senior Software Engineer',
              currentCompany: 'Google',
              currentLocation: 'San Francisco, CA',
              isActive: true,
              isProfileComplete: true,
              passwordHash,
            });
          }

          const existingEvents = await Event.countDocuments();
          if (existingEvents === 0) {
            await Event.create([
              { title: 'Alumni Tech Talk: AI in 2026', description: 'Practical AI deployments in modern industry.', location: 'Auditorium A', mode: 'offline', organizerId: admin._id, date: new Date(Date.now() + 864000000) },
              { title: 'Remote Webinar: Data Science Careers', description: 'Breaking into data roles with guidance from experts.', location: 'Zoom', mode: 'online', meetingLink: 'https://meet.google.com/abc-defg-hij', organizerId: alumniUser._id, date: new Date(Date.now() + 1728000000) },
              { title: 'Global Alumni Meetup 2026', description: 'The biggest networking event of the year.', location: 'Mumbai, MH', mode: 'offline', organizerId: admin._id, date: new Date(Date.now() + 2592000000) }
            ]);
          }

          const existingStartups = await Startup.countDocuments();
          if (existingStartups === 0) {
            await Startup.create([
              { title: 'EcoTrack', tagline: 'Personal carbon footprint tracker', ownerId: alumniUser._id },
              { title: 'AluNet', tagline: 'Exclusive professional networking for alumni', ownerId: admin._id },
              { title: 'HealthSync', tagline: 'Real-time patient monitoring via IoT', ownerId: alumniUser._id }
            ]);
          }

          const existingChallenges = await Challenge.countDocuments();
          if (existingChallenges === 0) {
            await Challenge.create([
              { title: 'Resume Parser Challenge', description: 'Build an NLP tool to extract info from PDFs.', domain: 'AI/ML', difficulty: 'intermediate', duration: '2weeks', cashReward: '₹15000', authorId: admin._id, companyName: 'TechCorp' },
              { title: 'E-commerce UI Overhaul', description: 'Redesign the checkout flow for a major retailer.', domain: 'Design', difficulty: 'beginner', duration: '1week', cashReward: '₹5000', authorId: alumniUser._id, companyName: 'DesignStudio' }
            ]);
          }

          const existingOpportunities = await Internship.countDocuments();
          if (existingOpportunities === 0) {
            await Internship.create([
              { title: 'Frontend Developer Intern', company: 'Google', location: 'Remote', stipend: '$2000/mo', type: 'Internship', description: 'React and TypeScript frontend development.', postedById: alumniUser._id, skills: ['React', 'TypeScript', 'TailwindCSS'] },
              { title: 'Full Stack Engineer', company: 'Microsoft', location: 'Redmond, WA', stipend: '$120k/yr', type: 'Full-Time', description: 'Node.js and React fullstack role.', postedById: alumniUser._id, skills: ['Node.js', 'React', 'MongoDB'] }
            ]);
          }
          console.log('[DATABASE] ✓ Initial demo data seeded successfully!');
        }
      } catch (seedErr) {
        console.error('[DATABASE] Seed error:', seedErr.message);
      }
    }
  };

  // Handle server errors
  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      console.error(`[FATAL] Port ${port} is already in use. Please stop the other process and try again.`);
      process.exit(1);
    } else {
      console.error('[FATAL] Server error:', error);
      process.exit(1);
    }
  });

  // Start listening immediately
  server.listen(port, () => {
    console.log(`[SERVER] ✓ Backend listening on http://localhost:${port}`);
    console.log(`[SERVER] Socket.IO listening on ws://localhost:${port}`);
    
    // Connect DB asynchronously so server is immediately responsive
    mongoose.set('bufferCommands', false);
    connectWithRetry().catch(err => {
      console.error('[DATABASE] Background connection error:', err.message);
    });
  });
};

start().catch(err => {
  console.error('[FATAL]', err);
  process.exit(1);
});

module.exports = { app, io };

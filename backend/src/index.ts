import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { initializeDatabase } from './config/database';
import { SchedulerService } from './services/schedulerService';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3002',
  credentials: true
}));
app.use(morgan('combined'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
  console.log(`=== INCOMING REQUEST ===`);
  console.log(`Method: ${req.method}`);
  console.log(`URL: ${req.url}`);
  console.log(`Path: ${req.path}`);
  console.log(`Time: ${new Date().toISOString()}`);
  next();
});

console.log('=== Loading Route Files ===');

app.get('/test', (req, res) => {
  console.log('TEST ROUTE HIT!');
  res.json({ message: 'Backend is working!', timestamp: new Date().toISOString() });
});

try {
  console.log('Importing auth routes...');
  const authRoutes = require('./routes/auth').default;
  console.log('Auth routes imported:', typeof authRoutes);
  
  app.use('/auth', authRoutes);
  console.log('Auth routes mounted at /auth');
  
} catch (error) {
  console.error('Error importing auth routes:', error);
}

try {
  console.log('Importing message routes...');
  const messageRoutes = require('./routes/messages').default;
  console.log('Message routes imported:', typeof messageRoutes);
  
  app.use('/messages', messageRoutes);
  console.log('Message routes mounted at /messages');
  
} catch (error) {
  console.error('Error importing message routes:', error);
}

app.get('/health', (req, res) => {
  console.log('HEALTH ROUTE HIT!');
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('EXPRESS ERROR', err);
  res.status(500).json({ error: 'Internal server error' });
});

app.use((req, res) => {
  console.log('404 NOT FOUND');
  console.log('Method:', req.method);
  console.log('URL:', req.url);
  console.log('Path:', req.path);
  res.status(404).json({ 
    error: 'Route not found', 
    method: req.method, 
    url: req.url,
    path: req.path,
    timestamp: new Date().toISOString()
  });
});

async function startServer() {
  try {
    await initializeDatabase();
    console.log('Database initialized successfully');

    const scheduler = SchedulerService.getInstance();
    scheduler.start();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV}`);
      console.log(`Frontend URL: ${process.env.FRONTEND_URL}`);
      console.log(`Slack Redirect: ${process.env.SLACK_REDIRECT_URI}`);
      console.log('\nReady to test routes!');
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();

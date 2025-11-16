/**
 * Main API Server Entry Point
 */

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import albumsRouter from './routes/albums';
import photosRouter from './routes/photos';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files (for album viewer)
app.use(express.static('public'));

// Serve uploaded photos
const uploadsDir = process.env.STORAGE_PATH || './uploads';
if (require('fs').existsSync(uploadsDir)) {
  app.use('/uploads', express.static(uploadsDir));
}

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API Routes
app.use('/api/albums', albumsRouter);
app.use('/api/albums', photosRouter); // Handles /api/albums/:albumId/photos

// Error handling middleware
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err);
  res.status(500).json({
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined,
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Photo Album Agent API server running on port ${PORT}`);
  console.log(`📸 Environment: ${process.env.NODE_ENV || 'development'}`);
});


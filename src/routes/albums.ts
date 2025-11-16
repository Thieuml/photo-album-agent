/**
 * Album API Routes
 */

import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { Album, Photo } from '../types/models';
import { InstructionParser } from '../services/nlp/instructionParser';
import { LayoutGenerator } from '../services/album/layoutGenerator';
import { photos } from './photos';

const router = Router();
const instructionParser = new InstructionParser();
const layoutGenerator = new LayoutGenerator();

// In-memory storage (replace with database in production)
const albums: Map<string, Album> = new Map();

/**
 * POST /api/albums
 * Create a new album with user instructions
 */
router.post('/', async (req: Request, res: Response) => {
  try {
    const { title, instructions, photoIds } = req.body;

    if (!title || !instructions) {
      return res.status(400).json({
        error: 'Title and instructions are required',
      });
    }

    const albumId = uuidv4();
    const userId = req.headers['user-id'] as string || 'anonymous';

    // Parse instructions
    const preferences = await instructionParser.parseInstructions(instructions);

    // Create album
    const album: Album = {
      id: albumId,
      userId,
      title,
      preferences,
      originalInstructions: instructions,
      pages: [],
      status: 'processing',
      progress: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    albums.set(albumId, album);

    // Start async processing
    processAlbum(albumId, photoIds || []).catch((error) => {
      console.error(`Error processing album ${albumId}:`, error);
    });

    res.status(201).json({
      album: {
        id: album.id,
        title: album.title,
        status: album.status,
        progress: album.progress,
        estimatedCompletionTime: new Date(Date.now() + 5 * 60 * 1000).toISOString(),
      },
    });
  } catch (error) {
    console.error('Error creating album:', error);
    res.status(500).json({ error: 'Failed to create album' });
  }
});

/**
 * GET /api/albums/:albumId
 * Get album status and progress
 */
router.get('/:albumId', (req: Request, res: Response) => {
  try {
    const { albumId } = req.params;
    const album = albums.get(albumId);

    if (!album) {
      return res.status(404).json({ error: 'Album not found' });
    }

    // Get all photos for this album
    const albumPhotos = Array.from(photos.values()).filter(
      (p) => p.albumId === albumId
    );

    res.json({
      album: {
        id: album.id,
        title: album.title,
        status: album.status,
        progress: album.progress,
        currentStep: getCurrentStep(album.progress),
        estimatedTimeRemaining: estimateTimeRemaining(album.progress),
        photos: albumPhotos.map((p) => ({
          id: p.id,
          originalName: p.originalName,
          storagePath: p.storagePath,
          thumbnailPath: p.thumbnailPath,
          metadata: p.metadata,
        })),
        preferences: album.preferences,
        createdAt: album.createdAt,
        updatedAt: album.updatedAt,
      },
    });
  } catch (error) {
    console.error('Error fetching album:', error);
    res.status(500).json({ error: 'Failed to fetch album' });
  }
});

/**
 * GET /api/albums/:albumId/preview
 * Get preview of generated album
 */
router.get('/:albumId/preview', (req: Request, res: Response) => {
  try {
    const { albumId } = req.params;
    const album = albums.get(albumId);

    if (!album) {
      return res.status(404).json({ error: 'Album not found' });
    }

    if (album.status !== 'ready') {
      return res.status(400).json({
        error: 'Album is not ready yet',
        status: album.status,
        progress: album.progress,
      });
    }

    // Get all photos for this album
    const albumPhotos = Array.from(photos.values()).filter(
      (p) => p.albumId === albumId
    );

    res.json({
      album: {
        id: album.id,
        title: album.title,
        status: album.status,
        pages: album.pages.map((page) => ({
          pageNumber: page.pageNumber,
          photos: page.photos.map((p) => ({
            photoId: p.photoId,
          })),
        })),
        photos: albumPhotos.map((p) => ({
          id: p.id,
          originalName: p.originalName,
          storagePath: p.storagePath,
          thumbnailPath: p.thumbnailPath,
          metadata: p.metadata,
        })),
        previewUrl: album.previewPath,
      },
    });
  } catch (error) {
    console.error('Error fetching album preview:', error);
    res.status(500).json({ error: 'Failed to fetch album preview' });
  }
});

/**
 * POST /api/albums/:albumId/revise
 * Request revisions to the album
 */
router.post('/:albumId/revise', async (req: Request, res: Response) => {
  try {
    const { albumId } = req.params;
    const { instructions } = req.body;

    const album = albums.get(albumId);
    if (!album) {
      return res.status(404).json({ error: 'Album not found' });
    }

    // Parse new instructions and merge with existing preferences
    const newPreferences = await instructionParser.parseInstructions(instructions);
    
    // Merge preferences (new preferences override old ones)
    album.preferences = {
      ...album.preferences,
      ...newPreferences,
      context: { ...album.preferences.context, ...newPreferences.context },
      layouts: { ...album.preferences.layouts, ...newPreferences.layouts },
      content: {
        ...album.preferences.content,
        ...newPreferences.content,
        constraints: {
          ...album.preferences.content.constraints,
          ...newPreferences.content.constraints,
        },
      },
    };

    album.status = 'processing';
    album.progress = 0;
    album.updatedAt = new Date();

    // Reprocess album
    const photoIds = Array.from(photos.values())
      .filter((p) => p.albumId === albumId)
      .map((p) => p.id);

    processAlbum(albumId, photoIds).catch((error) => {
      console.error(`Error reprocessing album ${albumId}:`, error);
    });

    res.json({
      album: {
        id: album.id,
        status: album.status,
        progress: album.progress,
      },
    });
  } catch (error) {
    console.error('Error revising album:', error);
    res.status(500).json({ error: 'Failed to revise album' });
  }
});

/**
 * GET /api/albums/:albumId/export
 * Export album in specified format
 */
router.get('/:albumId/export', (req: Request, res: Response) => {
  try {
    const { albumId } = req.params;
    const { format = 'pdf' } = req.query;

    const album = albums.get(albumId);
    if (!album) {
      return res.status(404).json({ error: 'Album not found' });
    }

    if (album.status !== 'ready') {
      return res.status(400).json({
        error: 'Album is not ready for export',
        status: album.status,
      });
    }

    // In production, generate and return the file
    const exportUrl = format === 'pdf' ? album.pdfPath : album.webViewPath;

    if (!exportUrl) {
      return res.status(404).json({ error: 'Export file not found' });
    }

    res.json({
      exportUrl,
      format,
      albumId: album.id,
    });
  } catch (error) {
    console.error('Error exporting album:', error);
    res.status(500).json({ error: 'Failed to export album' });
  }
});

/**
 * Async function to process album generation
 */
async function processAlbum(albumId: string, photoIds: string[]): Promise<void> {
  const album = albums.get(albumId);
  if (!album) return;

  try {
    // Update progress: Photo analysis (0-40%)
    album.progress = 10;
    album.updatedAt = new Date();

    // Get photos (in production, fetch from database)
    const albumPhotos = photoIds
      .map((id) => photos.get(id))
      .filter((p): p is Photo => p !== undefined && p.albumId === albumId);

    if (albumPhotos.length === 0) {
      album.status = 'ready';
      album.progress = 100;
      return;
    }

    // Update progress: Photo selection (40-60%)
    album.progress = 50;
    album.updatedAt = new Date();

    // Generate layouts
    album.progress = 70;
    album.updatedAt = new Date();
    const pages = layoutGenerator.generatePages(albumPhotos, album.preferences);
    album.pages = pages;

    // Update progress: Finalization (80-100%)
    album.progress = 90;
    album.updatedAt = new Date();

    // Mark as ready
    album.status = 'ready';
    album.progress = 100;
    album.completedAt = new Date();
    album.updatedAt = new Date();

    albums.set(albumId, album);
  } catch (error) {
    console.error(`Error processing album ${albumId}:`, error);
    album.status = 'processing'; // Keep as processing, could add 'failed' status
  }
}

function getCurrentStep(progress: number): string {
  if (progress < 40) return 'Analyzing photos';
  if (progress < 60) return 'Selecting photos';
  if (progress < 80) return 'Generating layouts';
  if (progress < 100) return 'Finalizing album';
  return 'Complete';
}

function estimateTimeRemaining(progress: number): number {
  // Estimate remaining time in seconds (assuming 5 minutes total)
  const totalTime = 5 * 60; // 5 minutes
  const remaining = Math.max(0, totalTime - (progress / 100) * totalTime);
  return Math.round(remaining);
}

export default router;


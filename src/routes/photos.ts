/**
 * Photo Upload API Routes
 */

import { Router, Request, Response } from 'express';
import multer from 'multer';
import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import fs from 'fs';
import sharp from 'sharp';
import exifr from 'exifr';
import { Photo, PhotoMetadata, PhotoAnalysis } from '../types/models';

const router = Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = process.env.STORAGE_PATH || './uploads';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${uuidv4()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|heic|raw/i;
    const extname = allowedTypes.test(path.extname(file.originalname));
    const mimetype = allowedTypes.test(file.mimetype);

    if (extname && mimetype) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only JPEG, PNG, HEIC, and RAW files are allowed.'));
    }
  },
});

// In-memory storage (replace with database in production)
// Export photos Map so it can be shared with albums route
export const photos: Map<string, Photo> = new Map();

/**
 * POST /api/albums/:albumId/photos
 * Upload photos for an album
 */
router.post('/:albumId/photos', upload.array('photos', 1000), async (req: Request, res: Response) => {
  try {
    const { albumId } = req.params;
    const userId = req.headers['user-id'] as string || 'anonymous';
    const files = req.files as Express.Multer.File[];

    if (!files || files.length === 0) {
      return res.status(400).json({ error: 'No files uploaded' });
    }

    const uploadedPhotos = [];

    for (const file of files) {
      const photoId = uuidv4();
      const storagePath = file.path;
      const thumbnailPath = await generateThumbnail(file.path, photoId);

      // Extract metadata
      const metadata = await extractMetadata(file.path, file.originalname);

      // Create photo object
      const photo: Photo = {
        id: photoId,
        userId,
        albumId,
        originalFilename: file.originalname,
        storagePath,
        thumbnailPath,
        metadata,
        analysis: createDefaultAnalysis(),
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      photos.set(photoId, photo);

      uploadedPhotos.push({
        id: photo.id,
        filename: photo.originalFilename,
        status: 'uploaded',
        thumbnailUrl: `/api/photos/${photoId}/thumbnail`,
      });
    }

    res.status(201).json({
      photos: uploadedPhotos,
      total: uploadedPhotos.length,
    });
  } catch (error) {
    console.error('Error uploading photos:', error);
    res.status(500).json({ error: 'Failed to upload photos' });
  }
});

/**
 * GET /api/photos/:photoId/thumbnail
 * Get photo thumbnail
 */
router.get('/:photoId/thumbnail', (req: Request, res: Response) => {
  try {
    const { photoId } = req.params;
    const photo = photos.get(photoId);

    if (!photo) {
      return res.status(404).json({ error: 'Photo not found' });
    }

    if (!fs.existsSync(photo.thumbnailPath)) {
      return res.status(404).json({ error: 'Thumbnail not found' });
    }

    res.sendFile(path.resolve(photo.thumbnailPath));
  } catch (error) {
    console.error('Error serving thumbnail:', error);
    res.status(500).json({ error: 'Failed to serve thumbnail' });
  }
});

/**
 * GET /api/photos/:photoId
 * Get photo details
 */
router.get('/:photoId', (req: Request, res: Response) => {
  try {
    const { photoId } = req.params;
    const photo = photos.get(photoId);

    if (!photo) {
      return res.status(404).json({ error: 'Photo not found' });
    }

    res.json({ photo });
  } catch (error) {
    console.error('Error fetching photo:', error);
    res.status(500).json({ error: 'Failed to fetch photo' });
  }
});

/**
 * Generate thumbnail for uploaded photo
 */
async function generateThumbnail(filePath: string, photoId: string): Promise<string> {
  const thumbnailDir = process.env.STORAGE_PATH || './uploads';
  const thumbnailPath = path.join(thumbnailDir, `thumb_${photoId}.jpg`);

  await sharp(filePath)
    .resize(300, 300, { fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: 80 })
    .toFile(thumbnailPath);

  return thumbnailPath;
}

/**
 * Extract metadata from photo file
 */
async function extractMetadata(filePath: string, filename: string): Promise<PhotoMetadata> {
  try {
    const image = sharp(filePath);
    const metadata = await image.metadata();
    const exifData = await exifr.parse(filePath, {
      gps: true,
      exif: true,
      ifd0: true,
    });

    const fileStats = fs.statSync(filePath);

    return {
      width: metadata.width || 0,
      height: metadata.height || 0,
      format: metadata.format || path.extname(filename).slice(1),
      size: fileStats.size,
      capturedAt: exifData?.DateTimeOriginal
        ? new Date(exifData.DateTimeOriginal)
        : fileStats.birthtime,
      gps: exifData?.latitude && exifData?.longitude
        ? {
            latitude: exifData.latitude,
            longitude: exifData.longitude,
            altitude: exifData.GPSAltitude,
          }
        : undefined,
      camera: exifData?.Make || exifData?.Model
        ? {
            make: exifData.Make,
            model: exifData.Model,
            iso: exifData.ISO,
            aperture: exifData.FNumber,
            shutterSpeed: exifData.ExposureTime?.toString(),
          }
        : undefined,
    };
  } catch (error) {
    console.error('Error extracting metadata:', error);
    // Return default metadata
    const fileStats = fs.statSync(filePath);
    return {
      width: 0,
      height: 0,
      format: path.extname(filename).slice(1),
      size: fileStats.size,
      capturedAt: fileStats.birthtime,
    };
  }
}

/**
 * Create default analysis (will be populated by Python ML service)
 */
function createDefaultAnalysis(): PhotoAnalysis {
  return {
    contentType: 'landscape',
    isIndoor: false,
    isNight: false,
    qualityScore: 0.5,
    aestheticScore: 0.5,
  };
}

export default router;


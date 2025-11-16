/**
 * ML Service Client
 * Connects TypeScript API to Python ML/CV service
 */

import axios, { AxiosInstance } from 'axios';
import { PhotoAnalysis } from '../../types/models';

interface AnalysisRequest {
  photo_id: string;
  photo_path: string;
}

interface AnalysisResponse {
  photo_id: string;
  analysis: PhotoAnalysis;
}

interface FaceDetectionResponse {
  photo_id: string;
  faces: Array<{
    id: string;
    boundingBox: { x: number; y: number; width: number; height: number };
    embedding: number[];
  }>;
}

interface LocationResponse {
  photo_id: string;
  location?: {
    coordinates: { lat: number; lng: number };
    placeName?: string;
    altitude?: number;
  };
}

export class PhotoAnalysisClient {
  private client: AxiosInstance;
  private baseUrl: string;

  constructor(baseUrl?: string) {
    this.baseUrl = baseUrl || process.env.PYTHON_SERVICE_URL || 'http://localhost:8000';
    this.client = axios.create({
      baseURL: this.baseUrl,
      timeout: 30000, // 30 second timeout for analysis
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  /**
   * Analyze a single photo
   */
  async analyzePhoto(photoId: string, photoPath: string): Promise<PhotoAnalysis> {
    try {
      const request: AnalysisRequest = {
        photo_id: photoId,
        photo_path: photoPath,
      };

      const response = await this.client.post<AnalysisResponse>('/analyze', request);
      return response.data.analysis;
    } catch (error) {
      console.error(`Error analyzing photo ${photoId}:`, error);
      // Return default analysis on error
      return this.getDefaultAnalysis();
    }
  }

  /**
   * Analyze multiple photos in batch
   */
  async analyzePhotosBatch(
    photos: Array<{ id: string; path: string }>
  ): Promise<Map<string, PhotoAnalysis>> {
    try {
      const requests: AnalysisRequest[] = photos.map((photo) => ({
        photo_id: photo.id,
        photo_path: photo.path,
      }));

      const response = await this.client.post<AnalysisResponse[]>(
        '/analyze/batch',
        { photos: requests }
      );

      const results = new Map<string, PhotoAnalysis>();
      for (const result of response.data) {
        results.set(result.photo_id, result.analysis);
      }

      return results;
    } catch (error) {
      console.error('Error in batch analysis:', error);
      // Return default analyses for all photos
      const results = new Map<string, PhotoAnalysis>();
      for (const photo of photos) {
        results.set(photo.id, this.getDefaultAnalysis());
      }
      return results;
    }
  }

  /**
   * Detect faces in a photo
   */
  async detectFaces(photoId: string, photoPath: string): Promise<Array<{
    id: string;
    boundingBox: { x: number; y: number; width: number; height: number };
    embedding: number[];
  }>> {
    try {
      const request: AnalysisRequest = {
        photo_id: photoId,
        photo_path: photoPath,
      };

      const response = await this.client.post<FaceDetectionResponse>(
        '/detect-faces',
        request
      );
      return response.data.faces || [];
    } catch (error) {
      console.error(`Error detecting faces in photo ${photoId}:`, error);
      return [];
    }
  }

  /**
   * Extract location from photo metadata
   */
  async extractLocation(photoId: string, photoPath: string): Promise<{
    coordinates: { lat: number; lng: number };
    placeName?: string;
    locationClusterId?: string;
  } | undefined> {
    try {
      const request: AnalysisRequest = {
        photo_id: photoId,
        photo_path: photoPath,
      };

      const response = await this.client.post<LocationResponse>(
        '/extract-location',
        request
      );
      return response.data.location;
    } catch (error) {
      console.error(`Error extracting location from photo ${photoId}:`, error);
      return undefined;
    }
  }

  /**
   * Check if ML service is available
   */
  async healthCheck(): Promise<boolean> {
    try {
      const response = await this.client.get('/health');
      return response.status === 200;
    } catch (error) {
      return false;
    }
  }

  /**
   * Get default analysis when ML service is unavailable
   */
  private getDefaultAnalysis(): PhotoAnalysis {
    return {
      contentType: 'landscape',
      isIndoor: false,
      isNight: false,
      qualityScore: 0.5,
      aestheticScore: 0.5,
    };
  }
}

// Export singleton instance
export const photoAnalysisClient = new PhotoAnalysisClient();


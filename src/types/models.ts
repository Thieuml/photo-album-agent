/**
 * Data models matching PRD specifications
 */

export interface PhotoMetadata {
  width: number;
  height: number;
  format: string;
  size: number; // bytes
  capturedAt: Date; // EXIF DateTimeOriginal
  gps?: {
    latitude: number;
    longitude: number;
    altitude?: number;
  };
  camera?: {
    make?: string;
    model?: string;
    iso?: number;
    aperture?: number;
    shutterSpeed?: string;
  };
}

export interface Face {
  id: string;
  boundingBox: { x: number; y: number; width: number; height: number };
  embedding: number[]; // face embedding vector
  personId?: string; // if matched to specific person
}

export interface PhotoAnalysis {
  contentType: 'landscape' | 'portrait' | 'people' | 'closeup' | 'action' | 
               'food' | 'architecture' | 'pets';
  isIndoor: boolean;
  isNight: boolean;
  qualityScore: number; // 0-1
  aestheticScore: number; // 0-1
  themes?: string[]; // e.g., ['beach', 'sunset', 'nightlife']
  faces?: Face[];
  location?: {
    coordinates: { lat: number; lng: number };
    placeName?: string;
    locationClusterId?: string;
  };
  duplicateGroupId?: string; // for grouping duplicates
  burstSequenceId?: string; // for grouping burst photos
  isBestShot?: boolean; // if selected from burst sequence
}

export interface Photo {
  id: string;
  userId: string;
  albumId: string;
  originalFilename: string;
  storagePath: string;
  thumbnailPath: string;
  metadata: PhotoMetadata;
  analysis: PhotoAnalysis;
  createdAt: Date;
  updatedAt: Date;
}

export interface ParsedPreferences {
  // Context & Album Type
  context: {
    albumType?: 'roadtrip' | 'vacation' | 'family-yearbook' | 'baby-first-year' | 
               'wedding' | 'weekend-getaway' | 'festival' | 'professional-portfolio' | 
               'custom';
    theme?: string;
    location?: string;
    timePeriod?: string;
    eventType?: string;
    inferredContext?: {
      season?: string;
      companions?: string[];
      duration?: string;
    };
  };
  
  // Aesthetic Style
  aesthetic: {
    style?: 'minimal' | 'nostalgic' | 'playful' | 'elegant' | 'documentary' | 
            'cinematic' | 'scrapbook' | 'custom';
    colorPalette?: string;
    mood?: string;
    visualDirection?: string;
  };
  
  // Layout Preferences
  layouts: {
    landscape?: 'large' | 'medium' | 'small' | 'full-bleed';
    people?: 'patchwork' | 'grid' | 'single' | 'mosaic';
    portrait?: 'large' | 'medium' | 'small';
    food?: 'grid' | 'single' | 'collage';
    architecture?: 'large' | 'grid';
    action?: 'dynamic' | 'grid' | 'single';
    pets?: 'playful' | 'grid' | 'single';
    default?: 'grid' | 'single' | 'free-flow';
  };
  
  // Content Emphasis
  content: {
    emphasis: {
      [key: string]: 'high' | 'medium' | 'low' | 'exclude'; // people, landscapes, food, etc.
    };
    requiredTypes: string[];
    constraints: {
      minPerLocation?: number;
      maxPerPage?: number;
      includePeople?: boolean;
      specificPeople?: string[]; // e.g., ["my kids", "John"]
    };
  };
  
  // Organization
  organization: {
    method: 'chronological' | 'location' | 'theme' | 'event' | 'free-flow' | 'mixed';
    mixedConfig?: {
      primary: 'chronological' | 'location' | 'theme' | 'event';
      secondary: 'chronological' | 'location' | 'theme' | 'event';
    };
    order: 'ascending' | 'descending';
    enableChapters: boolean;
    chapterLabels?: 'auto' | 'location' | 'date' | 'theme' | 'custom';
  };
  
  // Narrative & Storytelling
  narrative: {
    enableStorytelling: boolean;
    focus?: 'candid' | 'highlights' | 'journey' | 'relationships' | 'places';
    structure?: 'linear' | 'thematic' | 'free-flow';
    transitions?: 'smooth' | 'dramatic' | 'minimal';
  };
  
  // Quality & Curation
  quality: {
    threshold: 'high' | 'medium' | 'low';
    filterDuplicates: boolean;
    bestShotSelection: boolean;
    burstHandling: 'best-only' | 'representative' | 'all';
    allowOverrides: boolean;
  };
}

export interface PageLayout {
  type: 'large' | 'patchwork' | 'grid' | 'single';
  config: {
    columns?: number;
    rows?: number;
    photoSizes?: Array<{ width: number; height: number }>;
  };
}

export interface PagePhoto {
  photoId: string;
  position: { x: number; y: number };
  size: { width: number; height: number };
  crop?: { x: number; y: number; width: number; height: number };
}

export interface Page {
  id: string;
  albumId: string;
  pageNumber: number;
  isSpread: boolean; // two-page spread
  layout: PageLayout;
  photos: PagePhoto[];
  metadata?: {
    location?: string;
    date?: Date;
    caption?: string;
  };
}

export interface Album {
  id: string;
  userId: string;
  title: string;
  preferences: ParsedPreferences;
  originalInstructions: string; // raw user input
  pages: Page[];
  status: 'processing' | 'ready' | 'approved' | 'exported';
  progress: number; // 0-100
  pdfPath?: string;
  webViewPath?: string;
  previewPath?: string;
  createdAt: Date;
  updatedAt: Date;
  completedAt?: Date;
}

export interface Person {
  id: string;
  userId: string;
  albumId: string;
  name?: string; // e.g., "my kids", "John"
  referencePhotoIds: string[]; // user-provided reference photos
  faceIds: string[];
  photoIds: string[]; // photos containing this person
}

export interface LocationCluster {
  id: string;
  albumId: string;
  name: string; // e.g., "Saint-Denis", "Piton de la Fournaise"
  center: { lat: number; lng: number };
  radius: number; // meters
  photoIds: string[];
}


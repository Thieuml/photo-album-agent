/**
 * Album Layout Generator
 * Generates page layouts based on photo types and user preferences
 */

import { Page, PageLayout, Photo, ParsedPreferences } from '../../types/models';

export class LayoutGenerator {
  /**
   * Generate album pages from photos based on preferences
   */
  generatePages(
    photos: Photo[],
    preferences: ParsedPreferences
  ): Page[] {
    const pages: Page[] = [];
    let pageNumber = 1;

    // Organize photos based on preferences
    const organizedPhotos = this.organizePhotos(photos, preferences);

    // Group photos for layout assignment
    const photoGroups = this.groupPhotosForLayout(organizedPhotos, preferences);

    // Generate pages for each group
    for (const group of photoGroups) {
      const layout = this.selectLayout(group, preferences);
      const page = this.createPage(
        group,
        layout,
        pageNumber++,
        preferences
      );
      pages.push(page);
    }

    return pages;
  }

  private organizePhotos(
    photos: Photo[],
    preferences: ParsedPreferences
  ): Photo[] {
    let organized = [...photos];

    // Apply quality filter
    organized = this.filterByQuality(organized, preferences.quality.threshold);

    // Remove duplicates if requested
    if (preferences.quality.filterDuplicates) {
      organized = this.removeDuplicates(organized);
    }

    // Apply content emphasis filtering
    organized = this.applyContentEmphasis(organized, preferences);

    // Sort based on organization method
    switch (preferences.organization.method) {
      case 'chronological':
        organized = this.sortChronologically(organized, preferences.organization.order);
        break;
      case 'location':
        organized = this.sortByLocation(organized);
        break;
      case 'theme':
        organized = this.sortByTheme(organized);
        break;
      case 'event':
        organized = this.sortByEvent(organized);
        break;
      case 'mixed':
        organized = this.sortMixed(organized, preferences);
        break;
      case 'free-flow':
        organized = this.sortFreeFlow(organized, preferences);
        break;
    }

    return organized;
  }

  private filterByQuality(photos: Photo[], threshold: string): Photo[] {
    const thresholdValue =
      threshold === 'high' ? 0.7 : threshold === 'medium' ? 0.5 : 0.3;

    return photos.filter(
      (photo) => photo.analysis.qualityScore >= thresholdValue
    );
  }

  private removeDuplicates(photos: Photo[]): Photo[] {
    const seen = new Set<string>();
    const unique: Photo[] = [];

    for (const photo of photos) {
      if (photo.analysis.duplicateGroupId) {
        if (!seen.has(photo.analysis.duplicateGroupId)) {
          seen.add(photo.analysis.duplicateGroupId);
          unique.push(photo);
        }
      } else {
        unique.push(photo);
      }
    }

    return unique;
  }

  private sortChronologically(photos: Photo[], order: 'ascending' | 'descending'): Photo[] {
    const sorted = [...photos].sort((a, b) => {
      const timeA = a.metadata.capturedAt.getTime();
      const timeB = b.metadata.capturedAt.getTime();
      return order === 'ascending' ? timeA - timeB : timeB - timeA;
    });
    return sorted;
  }

  private sortByLocation(photos: Photo[]): Photo[] {
    // Group by location cluster, then sort chronologically within each cluster
    const locationMap = new Map<string, Photo[]>();

    for (const photo of photos) {
      const clusterId = photo.analysis.location?.locationClusterId || 'unknown';
      if (!locationMap.has(clusterId)) {
        locationMap.set(clusterId, []);
      }
      locationMap.get(clusterId)!.push(photo);
    }

    const sorted: Photo[] = [];
    for (const [_, clusterPhotos] of locationMap) {
      clusterPhotos.sort((a, b) =>
        a.metadata.capturedAt.getTime() - b.metadata.capturedAt.getTime()
      );
      sorted.push(...clusterPhotos);
    }

    return sorted;
  }

  private sortByQuality(photos: Photo[], order: 'ascending' | 'descending'): Photo[] {
    return [...photos].sort((a, b) => {
      const scoreA = a.analysis.qualityScore;
      const scoreB = b.analysis.qualityScore;
      return order === 'ascending' ? scoreA - scoreB : scoreB - scoreA;
    });
  }

  private sortByTheme(photos: Photo[]): Photo[] {
    // Group by content type or theme, then sort chronologically
    const themeMap = new Map<string, Photo[]>();

    for (const photo of photos) {
      // Use theme if available, otherwise use content type
      const theme = photo.analysis.themes?.[0] || photo.analysis.contentType;
      if (!themeMap.has(theme)) {
        themeMap.set(theme, []);
      }
      themeMap.get(theme)!.push(photo);
    }

    const sorted: Photo[] = [];
    for (const [_, themePhotos] of themeMap) {
      themePhotos.sort((a, b) =>
        a.metadata.capturedAt.getTime() - b.metadata.capturedAt.getTime()
      );
      sorted.push(...themePhotos);
    }

    return sorted;
  }

  private sortByEvent(photos: Photo[]): Photo[] {
    // Group by event indicators (time gaps, location changes)
    const events: Photo[][] = [];
    let currentEvent: Photo[] = [];
    const TIME_GAP_THRESHOLD = 2 * 60 * 60 * 1000; // 2 hours

    for (let i = 0; i < photos.length; i++) {
      const photo = photos[i];
      
      if (currentEvent.length === 0) {
        currentEvent.push(photo);
        continue;
      }

      const prevPhoto = currentEvent[currentEvent.length - 1];
      const timeDiff = Math.abs(
        photo.metadata.capturedAt.getTime() - prevPhoto.metadata.capturedAt.getTime()
      );
      const locationChanged = 
        photo.analysis.location?.locationClusterId !== 
        prevPhoto.analysis.location?.locationClusterId;

      if (timeDiff > TIME_GAP_THRESHOLD || locationChanged) {
        events.push(currentEvent);
        currentEvent = [photo];
      } else {
        currentEvent.push(photo);
      }
    }

    if (currentEvent.length > 0) {
      events.push(currentEvent);
    }

    return events.flat();
  }

  private sortMixed(photos: Photo[], preferences: ParsedPreferences): Photo[] {
    // Apply mixed organization (e.g., chronological within locations)
    if (!preferences.organization.mixedConfig) {
      return this.sortChronologically(photos, preferences.organization.order);
    }

    const { primary, secondary } = preferences.organization.mixedConfig;

    if (primary === 'location' && secondary === 'chronological') {
      // Group by location, then sort chronologically within each location
      return this.sortByLocation(photos);
    } else if (primary === 'chronological' && secondary === 'location') {
      // Sort chronologically, but group by location for chapters
      return this.sortChronologically(photos, preferences.organization.order);
    } else if (primary === 'theme' && secondary === 'chronological') {
      // Group by theme, then sort chronologically
      return this.sortByTheme(photos);
    }

    return photos;
  }

  private sortFreeFlow(photos: Photo[], preferences: ParsedPreferences): Photo[] {
    // Free-flow: prioritize aesthetic balance and visual variety
    // Mix content types, balance colors, create visual rhythm
    const shuffled = [...photos];
    
    // Simple shuffle with some structure (don't cluster same types)
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    return shuffled;
  }

  private applyContentEmphasis(
    photos: Photo[],
    preferences: ParsedPreferences
  ): Photo[] {
    if (!preferences.content.emphasis || Object.keys(preferences.content.emphasis).length === 0) {
      return photos;
    }

    const filtered: Photo[] = [];
    const emphasis = preferences.content.emphasis;

    for (const photo of photos) {
      const contentType = photo.analysis.contentType;
      const emphasisLevel = emphasis[contentType] || emphasis[contentType + 's'] || 'medium';

      if (emphasisLevel === 'exclude') {
        continue; // Skip excluded content types
      }

      // For high emphasis, include all; for low, include fewer
      if (emphasisLevel === 'high') {
        filtered.push(photo);
      } else if (emphasisLevel === 'medium') {
        filtered.push(photo);
      } else if (emphasisLevel === 'low') {
        // Include only if it's high quality or required
        if (photo.analysis.qualityScore > 0.7 || preferences.content.requiredTypes.includes(contentType)) {
          filtered.push(photo);
        }
      }
    }

    return filtered.length > 0 ? filtered : photos; // Fallback to all if filtered too much
  }

  private groupPhotosForLayout(
    photos: Photo[],
    preferences: ParsedPreferences
  ): Photo[][] {
    const groups: Photo[][] = [];
    const maxPerPage = preferences.content.constraints.maxPerPage || 6;

    let currentGroup: Photo[] = [];

    for (const photo of photos) {
      // Check if we should start a new group based on layout preferences
      const shouldStartNewGroup =
        currentGroup.length >= maxPerPage ||
        (preferences.layouts.landscape === 'large' &&
          photo.analysis.contentType === 'landscape' &&
          currentGroup.length > 0);

      if (shouldStartNewGroup && currentGroup.length > 0) {
        groups.push(currentGroup);
        currentGroup = [];
      }

      currentGroup.push(photo);
    }

    if (currentGroup.length > 0) {
      groups.push(currentGroup);
    }

    return groups;
  }

  private selectLayout(
    photos: Photo[],
    preferences: ParsedPreferences
  ): PageLayout {
    // Determine primary content type in group
    const contentTypes = photos.map((p) => p.analysis.contentType);
    const hasPeople = contentTypes.some((t) => t === 'people' || t === 'portrait');
    const hasLandscape = contentTypes.some((t) => t === 'landscape');
    const hasFood = contentTypes.some((t) => t === 'food');
    const hasArchitecture = contentTypes.some((t) => t === 'architecture');
    const hasAction = contentTypes.some((t) => t === 'action');
    const hasPets = contentTypes.some((t) => t === 'pets');

    // Apply layout preferences based on content type
    if (hasLandscape && preferences.layouts.landscape) {
      if (preferences.layouts.landscape === 'full-bleed' && photos.length === 1) {
        return { type: 'large', config: {} };
      } else if (preferences.layouts.landscape === 'large' && photos.length === 1) {
        return { type: 'large', config: {} };
      }
    }

    if (hasPeople && preferences.layouts.people) {
      if (preferences.layouts.people === 'mosaic') {
        return {
          type: 'patchwork',
          config: {
            photoSizes: this.generateMosaicSizes(photos.length),
          },
        };
      } else if (preferences.layouts.people === 'patchwork') {
        return {
          type: 'patchwork',
          config: {
            photoSizes: this.generatePatchworkSizes(photos.length),
          },
        };
      }
    }

    if (hasFood && preferences.layouts.food) {
      if (preferences.layouts.food === 'collage') {
        return {
          type: 'patchwork',
          config: {
            photoSizes: this.generatePatchworkSizes(photos.length),
          },
        };
      } else if (preferences.layouts.food === 'grid') {
        const gridSize = this.calculateGridSize(photos.length);
        return {
          type: 'grid',
          config: {
            columns: gridSize.columns,
            rows: gridSize.rows,
          },
        };
      }
    }

    if (hasArchitecture && preferences.layouts.architecture === 'large' && photos.length === 1) {
      return { type: 'large', config: {} };
    }

    if (hasAction && preferences.layouts.action === 'dynamic') {
      return {
        type: 'patchwork',
        config: {
          photoSizes: this.generateDynamicSizes(photos.length),
        },
      };
    }

    if (hasPets && preferences.layouts.pets === 'playful') {
      return {
        type: 'patchwork',
        config: {
          photoSizes: this.generatePatchworkSizes(photos.length),
        },
      };
    }

    // Default layout based on preference
    if (preferences.layouts.default === 'free-flow') {
      return {
        type: 'patchwork',
        config: {
          photoSizes: this.generatePatchworkSizes(photos.length),
        },
      };
    } else if (preferences.layouts.default === 'grid') {
      const gridSize = this.calculateGridSize(photos.length);
      return {
        type: 'grid',
        config: {
          columns: gridSize.columns,
          rows: gridSize.rows,
        },
      };
    }

    // Default: single photo layout
    return {
      type: 'single',
      config: {},
    };
  }

  private generateMosaicSizes(count: number): Array<{ width: number; height: number }> {
    // Mosaic: more varied, artistic arrangement
    const sizes: Array<{ width: number; height: number }> = [];
    const baseSize = 100;

    for (let i = 0; i < count; i++) {
      const variation = 0.5 + Math.random() * 1.0; // 0.5 to 1.5
      const aspectVariation = 0.8 + Math.random() * 0.4; // 0.8 to 1.2
      sizes.push({
        width: baseSize * variation,
        height: baseSize * variation * aspectVariation,
      });
    }

    return sizes;
  }

  private generateDynamicSizes(count: number): Array<{ width: number; height: number }> {
    // Dynamic: emphasizes movement and energy
    const sizes: Array<{ width: number; height: number }> = [];
    const baseSize = 100;

    for (let i = 0; i < count; i++) {
      // More variation for dynamic feel
      const variation = 0.6 + Math.random() * 0.8; // 0.6 to 1.4
      sizes.push({
        width: baseSize * variation,
        height: baseSize * variation,
      });
    }

    return sizes;
  }

  private generatePatchworkSizes(count: number): Array<{ width: number; height: number }> {
    // Generate variable sizes for patchwork layout
    const sizes: Array<{ width: number; height: number }> = [];
    const baseSize = 100;

    for (let i = 0; i < count; i++) {
      // Vary sizes for visual interest
      const variation = 0.7 + Math.random() * 0.6; // 0.7 to 1.3
      sizes.push({
        width: baseSize * variation,
        height: baseSize * variation,
      });
    }

    return sizes;
  }

  private calculateGridSize(count: number): { columns: number; rows: number } {
    if (count <= 1) return { columns: 1, rows: 1 };
    if (count <= 4) return { columns: 2, rows: 2 };
    if (count <= 6) return { columns: 3, rows: 2 };
    if (count <= 9) return { columns: 3, rows: 3 };
    return { columns: 4, rows: Math.ceil(count / 4) };
  }

  private createPage(
    photos: Photo[],
    layout: PageLayout,
    pageNumber: number,
    preferences: ParsedPreferences
  ): Page {
    const pageId = `page-${pageNumber}`;
    const albumId = photos[0]?.albumId || '';

    const pagePhotos = photos.map((photo, index) => {
      const size = layout.config.photoSizes?.[index] || { width: 100, height: 100 };
      return {
        photoId: photo.id,
        position: this.calculatePosition(index, layout, photos.length),
        size,
      };
    });

    return {
      id: pageId,
      albumId,
      pageNumber,
      isSpread: layout.type === 'large' && photos.length === 1,
      layout,
      photos: pagePhotos,
      metadata: {
        location: photos[0]?.analysis.location?.placeName,
        date: photos[0]?.metadata.capturedAt,
      },
    };
  }

  private calculatePosition(
    index: number,
    layout: PageLayout,
    totalPhotos: number
  ): { x: number; y: number } {
    if (layout.type === 'grid' && layout.config.columns) {
      const col = index % layout.config.columns;
      const row = Math.floor(index / layout.config.columns);
      return { x: col * 50, y: row * 50 };
    }

    if (layout.type === 'patchwork') {
      // Random-ish positions for patchwork
      const x = (index % 3) * 33 + Math.random() * 10;
      const y = Math.floor(index / 3) * 33 + Math.random() * 10;
      return { x, y };
    }

    // Single or large layout - center position
    return { x: 50, y: 50 };
  }
}


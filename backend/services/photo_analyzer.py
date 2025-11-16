"""
Photo Analyzer Service
Handles content classification, quality assessment, and duplicate detection
"""

import cv2
import numpy as np
from PIL import Image
import imagehash
from typing import Dict, Any, List
import os


class PhotoAnalyzer:
    """Analyzes photos for content type, quality, and other attributes"""

    def __init__(self):
        # Initialize models (placeholder - will be implemented with actual ML models)
        self.content_types = ['landscape', 'portrait', 'people', 'closeup', 'action', 
                             'food', 'architecture', 'pets']
        self.quality_thresholds = {
            'high': 0.7,
            'medium': 0.5,
            'low': 0.3
        }
        self.theme_keywords = {
            'beach': ['beach', 'ocean', 'sea', 'sand', 'shore', 'coast'],
            'mountain': ['mountain', 'peak', 'summit', 'hills', 'alpine'],
            'city': ['city', 'urban', 'street', 'building', 'skyline'],
            'food': ['food', 'meal', 'dish', 'restaurant', 'cuisine', 'culinary'],
            'nightlife': ['night', 'club', 'bar', 'party', 'evening', 'nightlife'],
            'nature': ['forest', 'tree', 'nature', 'wilderness', 'park'],
            'sunset': ['sunset', 'sunrise', 'golden hour', 'dusk', 'dawn'],
        }

    async def analyze(self, photo_path: str) -> Dict[str, Any]:
        """
        Perform comprehensive photo analysis
        Returns analysis results including content type, quality scores, etc.
        """
        if not os.path.exists(photo_path):
            raise FileNotFoundError(f"Photo not found: {photo_path}")

        # Load image
        image = cv2.imread(photo_path)
        if image is None:
            raise ValueError(f"Could not load image: {photo_path}")

        pil_image = Image.open(photo_path)

        # Content classification
        content_type = self._classify_content(image, pil_image)

        # Quality assessment
        quality_score = self._assess_quality(image)
        aesthetic_score = self._assess_aesthetics(image)

        # Environment detection
        is_indoor = self._detect_indoor(image)
        is_night = self._detect_night(image)

        # Generate perceptual hash for duplicate detection
        perceptual_hash = str(imagehash.average_hash(pil_image))

        # Theme detection
        themes = self._detect_themes(image)

        return {
            'contentType': content_type,
            'isIndoor': is_indoor,
            'isNight': is_night,
            'qualityScore': float(quality_score),
            'aestheticScore': float(aesthetic_score),
            'perceptualHash': perceptual_hash,
            'themes': themes,
        }

    def _classify_content(self, image: np.ndarray, pil_image: Image.Image) -> str:
        """
        Classify photo content type
        Uses heuristics and basic CV techniques (will be replaced with ML model)
        """
        height, width = image.shape[:2]
        aspect_ratio = width / height

        # Convert to grayscale for analysis
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)

        # Detect faces (simple heuristic)
        face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
        faces = face_cascade.detectMultiScale(gray, 1.1, 4)

        # If faces detected, likely people photo
        if len(faces) > 0:
            if len(faces) == 1 and aspect_ratio < 1.2:
                return 'portrait'
            return 'people'

        # Check for food (simplified - would use ML model in production)
        hsv = cv2.cvtColor(image, cv2.COLOR_BGR2HSV)
        # Food often has warm colors and specific textures
        if self._might_be_food(image, hsv):
            return 'food'

        # Check for architecture (simplified)
        if self._might_be_architecture(image, gray):
            return 'architecture'

        # Check for pets/animals (simplified)
        if self._might_be_pets(image):
            return 'pets'

        # Check aspect ratio for landscape
        if aspect_ratio > 1.5:
            return 'landscape'

        # Check image complexity for action/closeup
        edges = cv2.Canny(gray, 50, 150)
        edge_density = np.sum(edges > 0) / (width * height)

        if edge_density > 0.3:
            return 'action'
        elif edge_density < 0.1:
            return 'closeup'

        # Default to landscape
        return 'landscape'

    def _might_be_food(self, image: np.ndarray, hsv: np.ndarray) -> bool:
        """Simple heuristic to detect food photos"""
        # Food often has warm colors (orange, red, yellow hues)
        # This is a simplified check - would use ML model in production
        mean_hue = np.mean(hsv[:, :, 0])
        # Warm colors are typically in 0-30 and 150-180 range in HSV
        return (mean_hue < 30 or mean_hue > 150) and np.mean(hsv[:, :, 1]) > 50

    def _might_be_architecture(self, image: np.ndarray, gray: np.ndarray) -> bool:
        """Simple heuristic to detect architecture photos"""
        # Architecture often has strong vertical/horizontal lines
        edges = cv2.Canny(gray, 50, 150)
        lines = cv2.HoughLinesP(edges, 1, np.pi/180, threshold=100, minLineLength=50, maxLineGap=10)
        if lines is not None and len(lines) > 10:
            return True
        return False

    def _might_be_pets(self, image: np.ndarray) -> bool:
        """Simple heuristic to detect pet photos"""
        # Would use object detection model in production
        # For now, return False (would need ML model)
        return False

    def _detect_themes(self, image: np.ndarray) -> List[str]:
        """
        Detect themes in the photo (beach, mountain, city, food, nightlife, etc.)
        Returns list of detected theme keywords
        """
        themes = []
        hsv = cv2.cvtColor(image, cv2.COLOR_BGR2HSV)
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)

        # Check for beach theme (blue water, sand colors)
        mean_hue = np.mean(hsv[:, :, 0])
        mean_sat = np.mean(hsv[:, :, 1])
        mean_val = np.mean(hsv[:, :, 2])
        
        # Beach: blue hues (100-130), high saturation, bright
        if 100 < mean_hue < 130 and mean_sat > 50 and mean_val > 100:
            themes.append('beach')

        # Check for nightlife (low brightness, high contrast)
        if mean_val < 80 and np.std(gray) > 40:
            themes.append('nightlife')

        # Check for sunset (warm colors, low brightness)
        if (mean_hue < 30 or mean_hue > 150) and mean_val < 150:
            themes.append('sunset')

        # Check for city (many edges, structured)
        edges = cv2.Canny(gray, 50, 150)
        edge_density = np.sum(edges > 0) / (image.shape[0] * image.shape[1])
        if edge_density > 0.2:
            themes.append('city')

        return themes

    def _assess_quality(self, image: np.ndarray) -> float:
        """
        Assess technical quality of photo
        Returns score between 0 and 1
        """
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)

        # Sharpness assessment using Laplacian variance
        laplacian_var = cv2.Laplacian(gray, cv2.CV_64F).var()
        sharpness_score = min(laplacian_var / 500.0, 1.0)  # Normalize

        # Exposure assessment (check if image is too dark or too bright)
        mean_brightness = np.mean(gray) / 255.0
        exposure_score = 1.0 - abs(mean_brightness - 0.5) * 2  # Best at 0.5

        # Noise assessment (simplified)
        noise_score = 1.0 - min(np.std(gray) / 50.0, 1.0)

        # Combined quality score
        quality_score = (sharpness_score * 0.5 + exposure_score * 0.3 + noise_score * 0.2)

        return max(0.0, min(1.0, quality_score))

    def _assess_aesthetics(self, image: np.ndarray) -> float:
        """
        Assess aesthetic quality of photo
        Uses composition and color harmony (simplified)
        """
        # Rule of thirds assessment (simplified)
        height, width = image.shape[:2]
        thirds_x = [width // 3, 2 * width // 3]
        thirds_y = [height // 3, 2 * height // 3]

        # Color harmony (variance in color distribution)
        hsv = cv2.cvtColor(image, cv2.COLOR_BGR2HSV)
        color_variance = np.var(hsv[:, :, 0])  # Hue variance
        harmony_score = min(color_variance / 3600.0, 1.0)  # Normalize

        # Basic aesthetic score (will be improved with ML model)
        aesthetic_score = harmony_score * 0.7 + 0.3  # Base score

        return max(0.0, min(1.0, aesthetic_score))

    def _detect_indoor(self, image: np.ndarray) -> bool:
        """
        Detect if photo is taken indoors
        Uses brightness and color temperature heuristics
        """
        hsv = cv2.cvtColor(image, cv2.COLOR_BGR2HSV)
        mean_brightness = np.mean(hsv[:, :, 2]) / 255.0

        # Indoor photos tend to be darker and have different color distribution
        # This is a simplified heuristic
        return mean_brightness < 0.6

    def _detect_night(self, image: np.ndarray) -> bool:
        """
        Detect if photo is taken at night
        Uses brightness and color analysis
        """
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        mean_brightness = np.mean(gray) / 255.0

        # Night photos are typically darker
        return mean_brightness < 0.4

    def detect_duplicates(self, photo_hashes: List[str], threshold: int = 5) -> Dict[str, List[str]]:
        """
        Detect duplicate or near-duplicate photos using perceptual hashing
        Returns dictionary mapping hash to list of duplicate hashes
        """
        duplicate_groups = {}
        processed = set()

        for i, hash1 in enumerate(photo_hashes):
            if hash1 in processed:
                continue

            group = [hash1]
            for j, hash2 in enumerate(photo_hashes[i+1:], start=i+1):
                if hash2 in processed:
                    continue

                # Calculate hamming distance
                hamming_distance = sum(c1 != c2 for c1, c2 in zip(hash1, hash2))

                if hamming_distance <= threshold:
                    group.append(hash2)
                    processed.add(hash2)

            if len(group) > 1:
                duplicate_groups[hash1] = group
                processed.add(hash1)

        return duplicate_groups


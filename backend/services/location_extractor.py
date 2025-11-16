"""
Location Extraction Service
Extracts location information from photo metadata and performs geocoding
"""

import exifread
from geopy.geocoders import Nominatim
from geopy.distance import geodesic
from typing import Dict, Any, Optional, List, Tuple
import os
from sklearn.cluster import DBSCAN
import numpy as np


class LocationExtractor:
    """Extracts and clusters location information from photos"""

    def __init__(self):
        self.geolocator = Nominatim(user_agent="photo-album-agent")
        self.location_cache = {}  # Cache for reverse geocoding

    async def extract(self, photo_path: str) -> Optional[Dict[str, Any]]:
        """
        Extract location information from photo metadata
        Returns location data with coordinates and place name
        """
        if not os.path.exists(photo_path):
            raise FileNotFoundError(f"Photo not found: {photo_path}")

        # Read EXIF data
        with open(photo_path, 'rb') as f:
            tags = exifread.process_file(f, details=False)

        # Extract GPS coordinates
        gps_data = self._extract_gps(tags)

        if not gps_data:
            return None

        # Reverse geocode to get place name
        place_name = await self._reverse_geocode(gps_data['latitude'], gps_data['longitude'])

        return {
            'coordinates': {
                'lat': gps_data['latitude'],
                'lng': gps_data['longitude']
            },
            'placeName': place_name,
            'altitude': gps_data.get('altitude')
        }

    def _extract_gps(self, tags: Dict) -> Optional[Dict[str, float]]:
        """Extract GPS coordinates from EXIF tags"""
        if 'GPS GPSLatitude' not in tags or 'GPS GPSLongitude' not in tags:
            return None

        try:
            lat_ref = tags.get('GPS GPSLatitudeRef', 'N')
            lat = self._convert_to_degrees(tags['GPS GPSLatitude'].values)
            if lat_ref == 'S':
                lat = -lat

            lon_ref = tags.get('GPS GPSLongitudeRef', 'E')
            lon = self._convert_to_degrees(tags['GPS GPSLongitude'].values)
            if lon_ref == 'W':
                lon = -lon

            altitude = None
            if 'GPS GPSAltitude' in tags:
                altitude = float(tags['GPS GPSAltitude'].values[0])

            return {
                'latitude': lat,
                'longitude': lon,
                'altitude': altitude
            }
        except Exception as e:
            print(f"Error extracting GPS data: {e}")
            return None

    def _convert_to_degrees(self, values: List) -> float:
        """Convert GPS coordinate format to decimal degrees"""
        d, m, s = values
        return float(d) + float(m) / 60.0 + float(s) / 3600.0

    async def _reverse_geocode(self, lat: float, lon: float) -> Optional[str]:
        """Reverse geocode coordinates to place name"""
        cache_key = f"{lat:.4f},{lon:.4f}"

        if cache_key in self.location_cache:
            return self.location_cache[cache_key]

        try:
            location = self.geolocator.reverse(f"{lat}, {lon}", timeout=10)
            if location:
                place_name = location.address.split(',')[0]  # Get primary place name
                self.location_cache[cache_key] = place_name
                return place_name
        except Exception as e:
            print(f"Error reverse geocoding: {e}")

        return None

    def cluster_locations(
        self,
        locations: List[Dict[str, Any]],
        eps_meters: float = 1000.0,
        min_samples: int = 2
    ) -> Dict[str, List[int]]:
        """
        Cluster photos by geographic proximity using DBSCAN
        Returns dictionary mapping cluster ID to list of photo indices
        """
        if not locations:
            return {}

        # Extract coordinates
        coordinates = np.array([
            [loc['coordinates']['lat'], loc['coordinates']['lng']]
            for loc in locations
        ])

        # Convert eps from meters to approximate degrees (rough approximation)
        # 1 degree latitude ≈ 111 km
        eps_degrees = eps_meters / 111000.0

        # Perform DBSCAN clustering
        clustering = DBSCAN(eps=eps_degrees, min_samples=min_samples, metric='haversine')
        # Convert to radians for haversine distance
        coords_rad = np.radians(coordinates)
        labels = clustering.fit_predict(coords_rad)

        # Group indices by cluster
        clusters = {}
        for idx, label in enumerate(labels):
            if label == -1:  # Noise point (no cluster)
                continue

            cluster_id = f'location_{label}'
            if cluster_id not in clusters:
                clusters[cluster_id] = []

            clusters[cluster_id].append(idx)

        return clusters

    def get_cluster_center(self, locations: List[Dict[str, Any]]) -> Dict[str, float]:
        """Calculate center point of a location cluster"""
        if not locations:
            return {'lat': 0.0, 'lng': 0.0}

        lats = [loc['coordinates']['lat'] for loc in locations]
        lngs = [loc['coordinates']['lng'] for loc in locations]

        return {
            'lat': sum(lats) / len(lats),
            'lng': sum(lngs) / len(lngs)
        }


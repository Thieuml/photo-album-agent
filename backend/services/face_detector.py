"""
Face Detection Service
Detects and recognizes faces in photos
"""

import cv2
import numpy as np
from typing import List, Dict, Any, Optional
import os
import face_recognition
import json


class FaceDetector:
    """Detects and recognizes faces in photos"""

    def __init__(self):
        # Initialize face detection models
        self.face_cascade = cv2.CascadeClassifier(
            cv2.data.haarcascades + 'haarcascade_frontalface_default.xml'
        )

    async def detect(self, photo_path: str) -> List[Dict[str, Any]]:
        """
        Detect faces in a photo
        Returns list of detected faces with bounding boxes and embeddings
        """
        if not os.path.exists(photo_path):
            raise FileNotFoundError(f"Photo not found: {photo_path}")

        # Load image
        image = face_recognition.load_image_file(photo_path)
        height, width = image.shape[:2]

        # Detect face locations
        face_locations = face_recognition.face_locations(image)
        face_encodings = face_recognition.face_encodings(image, face_locations)

        faces = []
        for i, (face_location, face_encoding) in enumerate(zip(face_locations, face_encodings)):
            top, right, bottom, left = face_location

            # Convert to normalized coordinates (0-1)
            bounding_box = {
                'x': left / width,
                'y': top / height,
                'width': (right - left) / width,
                'height': (bottom - top) / height
            }

            face_data = {
                'id': f'face_{i}',
                'boundingBox': bounding_box,
                'embedding': face_encoding.tolist(),  # Convert numpy array to list
            }

            faces.append(face_data)

        return faces

    async def recognize_person(
        self,
        photo_path: str,
        reference_encodings: List[np.ndarray],
        tolerance: float = 0.6
    ) -> Optional[str]:
        """
        Recognize a specific person in a photo using reference encodings
        Returns person ID if match found, None otherwise
        """
        if not os.path.exists(photo_path):
            raise FileNotFoundError(f"Photo not found: {photo_path}")

        # Load and detect faces
        image = face_recognition.load_image_file(photo_path)
        face_encodings = face_recognition.face_encodings(image)

        if not face_encodings:
            return None

        # Compare with reference encodings
        for person_id, ref_encoding in enumerate(reference_encodings):
            matches = face_recognition.compare_faces(
                [ref_encoding],
                face_encodings[0],
                tolerance=tolerance
            )

            if matches[0]:
                return f'person_{person_id}'

        return None

    def group_similar_faces(self, face_encodings: List[np.ndarray], threshold: float = 0.6) -> Dict[str, List[int]]:
        """
        Group similar faces together
        Returns dictionary mapping person ID to list of face indices
        """
        groups = {}
        person_id = 0
        assigned = set()

        for i, encoding1 in enumerate(face_encodings):
            if i in assigned:
                continue

            # Start new group
            group = [i]
            assigned.add(i)

            # Find similar faces
            for j, encoding2 in enumerate(face_encodings[i+1:], start=i+1):
                if j in assigned:
                    continue

                distance = face_recognition.face_distance([encoding1], encoding2)[0]

                if distance <= threshold:
                    group.append(j)
                    assigned.add(j)

            groups[f'person_{person_id}'] = group
            person_id += 1

        return groups


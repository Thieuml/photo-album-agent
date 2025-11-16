# Test Data Directory

This directory contains test data for Phase 1 testing.

## Directory Structure

```
test-data/
├── README.md                    # This file
├── sample-instructions.md      # Sample instructions for testing
└── photos/                      # Test photos (add your own)
    ├── landscapes/              # Landscape photos
    ├── people/                  # People photos
    ├── food/                    # Food photos
    └── mixed/                   # Mixed content
```

## Test Photos

Add test photos to the `photos/` directory for testing photo upload and analysis.

### Recommended Test Photos

- **Landscapes** (3-5 photos): Scenic views, wide-angle shots, preferably with GPS metadata
- **People** (5-10 photos): Group photos, portraits, candid shots
- **Food** (3-5 photos): Meals, dishes, culinary content
- **Architecture** (2-3 photos): Buildings, structures
- **Mixed** (5-10 photos): Various content types, orientations

### Photo Requirements

- Formats: JPEG, PNG, HEIC
- Size: < 50MB per photo
- Metadata: Photos with EXIF data (GPS, timestamps) preferred
- Quality: Mix of high and medium quality photos

## Sample Instructions

See `sample-instructions.md` for comprehensive test instruction examples.

## Usage

1. Add test photos to `photos/` subdirectories
2. Use sample instructions from `sample-instructions.md`
3. Run test scripts:
   ```bash
   npm run test:phase1
   npm run test:api
   npm run test:parser
   ```

## Note

Test photos are not included in the repository. Add your own test photos for local testing.


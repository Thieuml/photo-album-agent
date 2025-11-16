# Photo Upload Testing Guide

Test uploading photos to the Photo Album Agent API.

---

## Quick Start

### 1. Start the API Server

```bash
npm run dev
```

The API will start on `http://localhost:3000`

### 2. Test Photo Upload

**Option A: Using the test script (Recommended)**

```bash
# Automatically finds photos in test-photos/ directory
npm run test:upload

# Or specify photos manually
npm run test:upload /path/to/photo1.jpg /path/to/photo2.jpg
```

**Option B: Using curl**

```bash
# First, create an album
ALBUM_ID=$(curl -s -X POST http://localhost:3000/api/albums \
  -H "Content-Type: application/json" \
  -d '{"title":"Test Album","instructions":"Create a vacation album"}' \
  | grep -o '"id":"[^"]*' | cut -d'"' -f4)

# Then upload photos
curl -X POST http://localhost:3000/api/albums/$ALBUM_ID/photos \
  -F "photos=@/path/to/photo1.jpg" \
  -F "photos=@/path/to/photo2.jpg"
```

**Option C: Using the bash script**

```bash
bash scripts/test-photo-upload.sh
# Or with specific photos:
bash scripts/test-photo-upload.sh /path/to/photo1.jpg /path/to/photo2.jpg
```

---

## Test Photo Setup

### Where to Put Test Photos

The test scripts will look for photos in these directories (in order):
1. `test-photos/` (recommended)
2. `test-data/photos/`
3. `photos/`
4. Current directory (`.`)

### Supported Formats

- `.jpg` / `.jpeg`
- `.png`
- `.heic`
- `.raw` (some formats)

### Photo Requirements

- **Size**: Up to 50MB per photo
- **Metadata**: Photos with EXIF data (GPS, timestamps) work best
- **Content**: Any photos work, but landscapes/people photos are good for testing

---

## Step-by-Step Test

### 1. Prepare Test Photos

```bash
# Create test directory
mkdir -p test-photos

# Add 1-2 test photos to test-photos/
# (copy your photos there)
```

### 2. Start API Server

In Terminal 1:
```bash
npm run dev
```

You should see:
```
🚀 Photo Album Agent API server running on port 3000
```

### 3. Run Upload Test

In Terminal 2:
```bash
npm run test:upload
```

**Expected Output**:
```
🧪 Photo Upload Test
====================
API URL: http://localhost:3000

1. Checking API health...
✅ API is running

2. Creating test album...
✅ Album created: <album-id>

3. Looking for test photos...
✅ Found 2 photo(s) in test-photos/

4. Uploading photos...
---------------------
Uploading: photo1.jpg
✅ Uploaded successfully
   Photo ID: <photo-id>

Uploading: photo2.jpg
✅ Uploaded successfully
   Photo ID: <photo-id>

✅ Successfully uploaded 2 photo(s)

5. Checking album status...
Status: processing
Progress: 50%

6. Getting album preview...
✅ Album has 1 page(s)

✅ Photo Upload Test Complete!
```

---

## Manual Testing with curl

### Create Album

```bash
curl -X POST http://localhost:3000/api/albums \
  -H "Content-Type: application/json" \
  -d '{
    "title": "My Test Album",
    "instructions": "Create a vacation album, chronological order"
  }'
```

**Response**:
```json
{
  "album": {
    "id": "album-id-here",
    "title": "My Test Album",
    "status": "processing",
    ...
  }
}
```

### Upload Photos

```bash
# Replace ALBUM_ID with the ID from above
curl -X POST http://localhost:3000/api/albums/ALBUM_ID/photos \
  -F "photos=@/path/to/photo1.jpg" \
  -F "photos=@/path/to/photo2.jpg"
```

**Response**:
```json
{
  "message": "Photos uploaded successfully",
  "photos": [
    {
      "id": "photo-id-1",
      "originalName": "photo1.jpg",
      ...
    },
    {
      "id": "photo-id-2",
      "originalName": "photo2.jpg",
      ...
    }
  ],
  "total": 2
}
```

### Check Album Status

```bash
curl http://localhost:3000/api/albums/ALBUM_ID
```

### Get Album Preview

```bash
curl http://localhost:3000/api/albums/ALBUM_ID/preview
```

---

## What Gets Tested

✅ **Photo Upload**
- File upload works
- Multiple photos can be uploaded
- File validation (type, size)

✅ **Metadata Extraction**
- EXIF data extraction
- GPS coordinates (if available)
- Timestamps
- Thumbnail generation

✅ **Album Integration**
- Photos linked to album
- Album status updates
- Album processing

✅ **API Endpoints**
- POST `/api/albums` - Create album
- POST `/api/albums/:id/photos` - Upload photos
- GET `/api/albums/:id` - Get album status
- GET `/api/albums/:id/preview` - Get album preview

---

## Troubleshooting

### "API is not running"
**Solution**: Start the API server:
```bash
npm run dev
```

### "No test photos found"
**Solution**: Add photos to `test-photos/` directory:
```bash
mkdir -p test-photos
# Copy your photos there
```

### "Upload failed" or "Invalid file type"
**Solution**: 
- Check file format (must be .jpg, .jpeg, .png, .heic)
- Check file size (< 50MB)
- Check file is not corrupted

### "Cannot find module 'form-data'"
**Solution**: Install dependencies:
```bash
npm install
```

### Photos uploaded but album not processing
**Solution**: 
- Check album status: `curl http://localhost:3000/api/albums/ALBUM_ID`
- Album processing happens automatically after photos are uploaded
- Check server logs for errors

---

## Expected Results

After uploading photos, you should see:

1. **Photos uploaded successfully**
   - Photo IDs returned
   - Metadata extracted
   - Thumbnails generated

2. **Album status updated**
   - Status: "processing" or "ready"
   - Progress: 0-100%
   - Photos linked to album

3. **Album preview available** (after processing)
   - Pages generated
   - Layouts created
   - Photos organized

---

## Next Steps

After successful photo upload:

1. **Test with different photo types**: landscapes, people, mixed
2. **Test with metadata**: photos with GPS, timestamps
3. **Test album generation**: Check if layouts are created
4. **Test with instructions**: Try different instruction types

---

**Happy Testing! 📸**


# Quick Start Guide

Get the Photo Album Agent up and running in minutes!

## Prerequisites Check

Before starting, ensure you have:
- ✅ Node.js 20+ (`node --version`)
- ✅ Python 3.11+ (`python --version`)
- ✅ npm (`npm --version`)
- ✅ pip (`pip --version`)

## Step 1: Install Dependencies

### Node.js Dependencies
```bash
npm install
```

### Python Dependencies
```bash
pip install -r requirements.txt
```

**Note:** On macOS, you may need to install `dlib` dependencies:
```bash
# Using Homebrew
brew install cmake
pip install dlib
```

## Step 2: Configure Environment

```bash
cp .env.example .env
```

Edit `.env` and update any necessary configuration (defaults should work for local development).

## Step 3: Create Required Directories

```bash
mkdir -p uploads generated
```

## Step 4: Start the Services

### Option A: Using Docker (Easiest)

```bash
docker-compose up
```

This starts all services:
- API Server: http://localhost:3000
- ML Service: http://localhost:8000
- PostgreSQL: localhost:5432
- Redis: localhost:6379

### Option B: Manual Start

**Terminal 1 - API Server:**
```bash
npm run dev
```

**Terminal 2 - Python ML Service:**
```bash
cd backend
python -m uvicorn main:app --reload --port 8000
```

## Step 5: Test the API

### Health Check
```bash
curl http://localhost:3000/health
curl http://localhost:8000/health
```

### Create an Album
```bash
curl -X POST http://localhost:3000/api/albums \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test Album",
    "instructions": "Create a simple album with landscape photos in large format, organized chronologically"
  }'
```

Save the `album.id` from the response.

### Upload Photos
```bash
curl -X POST http://localhost:3000/api/albums/{ALBUM_ID}/photos \
  -F "photos=@path/to/photo1.jpg" \
  -F "photos=@path/to/photo2.jpg"
```

### Check Album Status
```bash
curl http://localhost:3000/api/albums/{ALBUM_ID}
```

### Get Album Preview
```bash
curl http://localhost:3000/api/albums/{ALBUM_ID}/preview
```

## Troubleshooting

### Port Already in Use
If port 3000 or 8000 is already in use:
- Change `PORT` in `.env` for API server
- Change port in `backend/main.py` for ML service

### Python Import Errors
```bash
# Ensure you're in the project root
pip install -r requirements.txt

# If dlib fails, install system dependencies first
# macOS: brew install cmake
# Ubuntu: sudo apt-get install cmake
```

### Face Recognition Issues
The face recognition library requires dlib. If installation fails:
```bash
# macOS
brew install cmake
pip install dlib

# Linux
sudo apt-get install cmake
pip install dlib
```

### Missing EXIF Data
Some photos may not have GPS or timestamp data. The system will use file metadata as fallback.

## Next Steps

1. **Explore the API**: Check out `src/routes/` for available endpoints
2. **Customize NLP**: Enhance `src/services/nlp/instructionParser.ts` for better instruction parsing
3. **Improve Analysis**: Add ML models to `backend/services/photo_analyzer.py`
4. **Add Database**: Integrate PostgreSQL for persistent storage
5. **Build Frontend**: Create a React/Next.js UI

## Development Tips

- Use `npm run dev` for hot-reload during development
- Check logs in terminal for debugging
- Photos are stored in `./uploads` directory
- Generated albums will be in `./generated` directory

## Need Help?

- Check the [PRD](./Meta/PRD-PhotoAlbumAgent.md) for detailed specifications
- Review API endpoints in `src/routes/`
- Check service implementations in `src/services/` and `backend/services/`


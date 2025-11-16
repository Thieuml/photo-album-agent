# Quick Test Guide - Phase 1

**Goal**: Quickly validate Phase 1 functionality before Phase 2 implementation

## 🚀 Quickest Start: Interactive CLI

The fastest way to test instructions:

```bash
npm run test:cli
```

This opens an interactive agent-like interface where you can:
- Type instructions and see parsed preferences instantly
- Test multiple instructions quickly
- See formatted, colorized output
- Type "examples" for sample instructions
- Type "exit" to quit

**Example Session**:
```
📸 Instruction > Create a vacation album, chronological order

✅ Parsed Preferences:
📋 Context:
   Album Type: vacation
🗂️  Organization:
   Method: chronological
...
```

---

## Alternative: Quick Test Script

```bash
# Test single instruction
npm run test:quick "Create a vacation album"

# Or run interactively
npm run test:quick
```

---

## Prerequisites

1. **Install Dependencies**
   ```bash
   npm install
   pip install -r requirements.txt
   ```

2. **Start Services** (Terminal 1)
   ```bash
   npm run dev
   ```

3. **Start Python Service** (Terminal 2, Optional)
   ```bash
   cd backend
   python -m uvicorn main:app --reload --port 8000
   ```

---

## Quick Tests (5 minutes)

### Test 1: Health Checks ✅

```bash
# API Server
curl http://localhost:3000/health

# Python Service (if running)
curl http://localhost:8000/health
```

**Expected**: `{"status":"ok"}`

---

### Test 2: Create Album ✅

```bash
curl -X POST http://localhost:3000/api/albums \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test Album",
    "instructions": "Create a vacation album, chronological order"
  }'
```

**Expected**: Album created with ID, status "processing"

**Save the album ID** from response for next tests.

---

### Test 3: Instruction Parsing ✅

Test with the La Reunion example:

```bash
curl -X POST http://localhost:3000/api/albums \
  -H "Content-Type: application/json" \
  -d '{
    "title": "La Reunion Trip",
    "instructions": "Create an album for my 2-week trip on La Reunion island, please put beautiful landscape pictures in big format and do some fun patchwork of photos with people. Try to include at least one photo with my kids for each of the main place we visited. Do it in chronological order"
  }'
```

**Check**: Album created, preferences should be parsed

---

### Test 4: Check Album Status ✅

```bash
# Replace ALBUM_ID with ID from Test 2
curl http://localhost:3000/api/albums/ALBUM_ID
```

**Expected**: Status, progress, current step

---

### Test 5: Upload Photo ✅

```bash
# Replace ALBUM_ID and PATH_TO_PHOTO
curl -X POST http://localhost:3000/api/albums/ALBUM_ID/photos \
  -F "photos=@/path/to/your/photo.jpg"
```

**Expected**: Photo uploaded, metadata extracted

---

### Test 6: Get Album Preview ✅

```bash
# Replace ALBUM_ID
curl http://localhost:3000/api/albums/ALBUM_ID/preview
```

**Expected**: Album preview with pages (if ready)

---

## Automated Testing

Run all tests at once:

```bash
# Comprehensive Phase 1 tests
npm run test:phase1

# API endpoint tests
npm run test:api

# Instruction parser tests
npm run test:parser
```

---

## What to Validate

### ✅ Should Work
- Album creation with instructions
- Instruction parsing (extracts preferences)
- Photo upload and metadata extraction
- Layout generation (algorithmic)
- Basic organization (chronological, location, theme)
- API endpoints respond correctly

### ⚠️ Limited Functionality
- Photo analysis (requires Python service)
- Face detection (requires Python service)
- Location clustering (requires Python service)
- LLM reasoning (Phase 2)

---

## Expected Results

### Instruction Parser
- ✅ Extracts album type
- ✅ Extracts layout preferences
- ✅ Extracts organization method
- ✅ Extracts content emphasis
- ✅ Handles complex instructions

### Layout Generator
- ✅ Creates valid page layouts
- ✅ Applies layout preferences
- ✅ Organizes photos correctly
- ✅ Filters by content emphasis

### API
- ✅ All endpoints respond
- ✅ Error handling works
- ✅ Status tracking works

---

## Troubleshooting

### API Not Starting
- Check port 3000 is available
- Check Node.js version (20+)
- Check dependencies installed

### Python Service Not Starting
- Check port 8000 is available
- Check Python version (3.11+)
- Check dependencies installed
- Note: Python service is optional for basic testing

### Photo Upload Fails
- Check file format (JPEG, PNG)
- Check file size (< 50MB)
- Check uploads directory exists

---

## Next Steps After Testing

1. **Document Issues**: Note any bugs or limitations
2. **Baseline Metrics**: Record performance/quality metrics
3. **Fix Critical Issues**: Address blockers before Phase 2
4. **Plan Phase 2**: Use test results to inform priorities

---

**Quick Test Time**: ~5-10 minutes  
**Full Test Suite**: ~30 minutes


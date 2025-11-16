# Phase 1 Testing Plan

**Status**: 🧪 Ready for Testing  
**Purpose**: Validate Phase 1 implementation before moving to Phase 2

---

## What Can Be Tested Now

### ✅ Available Components

1. **API Server** (TypeScript/Express)
   - Album creation endpoint
   - Photo upload endpoint
   - Album status tracking
   - Album preview endpoint

2. **Instruction Parser** (Rule-based NLP)
   - Natural language instruction parsing
   - Preference extraction
   - Context detection

3. **Layout Generator** (Algorithmic)
   - Layout type selection
   - Photo organization
   - Page generation

4. **Photo Upload & Metadata**
   - File upload with validation
   - EXIF extraction
   - Thumbnail generation

5. **Python ML Service** (if running)
   - Photo analysis
   - Face detection
   - Location extraction

---

## Test Scenarios

### Test 1: Basic Album Creation Flow

**Goal**: Test end-to-end album creation without photos

**Steps**:
1. Create album with instructions
2. Check album status
3. Verify preferences are parsed correctly

**Expected Result**: Album created with parsed preferences

---

### Test 2: Instruction Parsing

**Goal**: Validate instruction parser with various inputs

**Test Cases**:

#### Case 2.1: Simple Instructions
```
"Create a vacation album, chronological order"
```
**Expected**: 
- albumType: vacation
- organization.method: chronological

#### Case 2.2: Complex Instructions (La Reunion Example)
```
"Create an album for my 2-week trip on La Reunion island, please put beautiful landscape pictures in big format and do some fun patchwork of photos with people. Try to include at least one photo with my kids for each of the main place we visited. Do it in chronological order"
```
**Expected**:
- context.location: La Reunion
- context.timePeriod: 2-week
- layouts.landscape: large
- layouts.people: patchwork
- organization.method: chronological
- content.constraints.minPerLocation: 1
- content.constraints.specificPeople: ["kids"]

#### Case 2.3: Aesthetic Style
```
"Create a minimal, elegant album for my wedding"
```
**Expected**:
- aesthetic.style: elegant
- context.albumType: wedding

#### Case 2.4: Content Emphasis
```
"Emphasize landscapes, less selfies, focus on food photos"
```
**Expected**:
- content.emphasis.landscape: high
- content.emphasis.selfie: low
- content.emphasis.food: high

#### Case 2.5: Mixed Organization
```
"Organize chronologically within locations"
```
**Expected**:
- organization.method: mixed
- organization.mixedConfig.primary: location
- organization.mixedConfig.secondary: chronological

---

### Test 3: Photo Upload & Metadata Extraction

**Goal**: Test photo upload and metadata extraction

**Steps**:
1. Upload single photo
2. Upload multiple photos
3. Verify metadata extraction (EXIF, GPS, timestamps)
4. Check thumbnail generation

**Expected Result**: 
- Photos uploaded successfully
- Metadata extracted correctly
- Thumbnails generated

---

### Test 4: Layout Generation

**Goal**: Test layout generator with different preferences

**Test Cases**:

#### Case 4.1: Landscape Emphasis
- Preferences: `layouts.landscape: 'large'`
- Photos: Mix of landscapes and people
- **Expected**: Landscape photos get large format layouts

#### Case 4.2: People Patchwork
- Preferences: `layouts.people: 'patchwork'`
- Photos: Multiple people photos
- **Expected**: Patchwork layout generated

#### Case 4.3: Chronological Organization
- Preferences: `organization.method: 'chronological'`
- Photos: With timestamps
- **Expected**: Photos ordered by time

#### Case 4.4: Location-Based Organization
- Preferences: `organization.method: 'location'`
- Photos: With GPS data
- **Expected**: Photos grouped by location

#### Case 4.5: Content Emphasis Filtering
- Preferences: `content.emphasis.landscape: 'high'`, `content.emphasis.selfie: 'exclude'`
- Photos: Mix including selfies
- **Expected**: Selfies excluded, landscapes prioritized

---

### Test 5: End-to-End Album Generation

**Goal**: Full workflow from upload to album generation

**Steps**:
1. Create album with instructions
2. Upload 10-20 test photos
3. Wait for processing (or trigger manually)
4. Check album status
5. Get album preview
6. Verify album structure

**Expected Result**: Complete album with pages, layouts, and organization

---

### Test 6: Python ML Service Integration

**Goal**: Test photo analysis integration (if Python service running)

**Steps**:
1. Start Python ML service
2. Upload photo
3. Call analysis endpoint
4. Verify analysis results

**Expected Result**: 
- Content classification
- Quality scores
- Theme detection
- Face detection (if applicable)
- Location extraction (if GPS available)

---

## Test Scripts

### Manual Testing Script

See `scripts/test-phase1.sh` for automated testing script.

### API Testing with curl

See `scripts/test-api.sh` for curl-based API tests.

---

## Test Data Requirements

### Sample Photos Needed

1. **Landscape Photos** (3-5)
   - Scenic views
   - Wide-angle shots
   - With GPS metadata (preferred)

2. **People Photos** (5-10)
   - Group photos
   - Portraits
   - Candid shots

3. **Mixed Content** (5-10)
   - Food photos
   - Architecture
   - Action shots
   - Various orientations

### Sample Instructions

See `test-data/sample-instructions.md` for test instruction examples.

---

## Success Criteria

### Functional
- ✅ All API endpoints respond correctly
- ✅ Instruction parser extracts preferences accurately (>80%)
- ✅ Layout generator creates valid layouts
- ✅ Photo upload works with various formats
- ✅ Metadata extraction works for photos with EXIF

### Quality
- ✅ Parsed preferences match user intent
- ✅ Layouts are visually coherent
- ✅ Organization respects preferences
- ✅ No crashes or errors in normal flow

### Performance
- ✅ Album creation completes in < 30 seconds (without ML analysis)
- ✅ Photo upload handles 20+ photos
- ✅ API responses are fast (< 1 second)

---

## Known Limitations (Phase 1)

### What Won't Work Yet
- ❌ Real photo analysis (requires Python service running)
- ❌ Face recognition (requires Python service)
- ❌ Location clustering (requires Python service)
- ❌ LLM-powered reasoning (Phase 2)
- ❌ Best-shot selection (Phase 2)
- ❌ Advanced narrative flow (Phase 2)

### What Works
- ✅ Instruction parsing (rule-based)
- ✅ Layout generation (algorithmic)
- ✅ Photo upload and metadata
- ✅ Basic organization
- ✅ API endpoints

---

## Testing Checklist

### Pre-Testing Setup
- [ ] Install dependencies (`npm install`, `pip install -r requirements.txt`)
- [ ] Set up environment variables
- [ ] Create test photo directory
- [ ] Prepare sample photos

### API Testing
- [ ] Health check endpoint
- [ ] Album creation endpoint
- [ ] Photo upload endpoint
- [ ] Album status endpoint
- [ ] Album preview endpoint

### Instruction Parser Testing
- [ ] Simple instructions
- [ ] Complex instructions (La Reunion example)
- [ ] Aesthetic style parsing
- [ ] Content emphasis parsing
- [ ] Mixed organization parsing

### Layout Generator Testing
- [ ] Landscape emphasis layouts
- [ ] People patchwork layouts
- [ ] Chronological organization
- [ ] Location-based organization
- [ ] Content filtering

### Integration Testing
- [ ] End-to-end album creation
- [ ] Multiple albums simultaneously
- [ ] Error handling
- [ ] Edge cases

### Python Service Testing (Optional)
- [ ] Start Python service
- [ ] Test photo analysis endpoint
- [ ] Test face detection endpoint
- [ ] Test location extraction endpoint
- [ ] Test batch analysis

---

## Next Steps After Phase 1 Testing

1. **Fix Issues**: Address any bugs or limitations found
2. **Document Gaps**: Note what Phase 1 can't do
3. **Baseline Metrics**: Establish quality/performance baselines
4. **Plan Phase 2**: Use test results to inform Phase 2 priorities

---

**Document Version:** 1.0  
**Last Updated:** December 2024  
**Status:** Ready for Testing


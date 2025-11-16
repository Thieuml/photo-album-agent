# Photo Album Agent

An AI-powered agent that automatically generates personalized photo albums from user-uploaded photos based on natural language preferences.

## Overview

This project enables users to create beautiful photo albums without manual editing. Simply upload photos and describe your preferences in natural language, and the AI agent will:

- Analyze photo content (landscapes, people, locations, quality)
- Understand your preferences from natural language instructions
- Generate visually appealing album layouts
- Organize photos chronologically, by location, or by theme
- Create albums in multiple formats (PDF, web, print-ready)

## Example Usage

> "Create an album for my 2-week trip on La Reunion island, please put beautiful landscape pictures in big format and do some fun patchwork of photos with people. Try to include at least one photo with my kids for each of the main place we visited. Do it in chronological order"

## Project Structure

```
photo-album-agent/
├── Meta/
│   └── PRD-PhotoAlbumAgent.md    # Product Requirements Document
├── backend/                       # Python ML/CV Service
│   ├── services/
│   │   ├── photo_analyzer.py     # Content classification & quality assessment
│   │   ├── face_detector.py      # Face detection & recognition
│   │   └── location_extractor.py # GPS extraction & geocoding
│   └── main.py                   # FastAPI service entry point
├── src/                          # TypeScript API Server
│   ├── routes/
│   │   ├── albums.ts             # Album management endpoints
│   │   └── photos.ts             # Photo upload endpoints
│   ├── services/
│   │   ├── nlp/
│   │   │   └── instructionParser.ts  # NLP instruction parsing
│   │   └── album/
│   │       └── layoutGenerator.ts   # Album layout generation
│   ├── types/
│   │   └── models.ts             # TypeScript data models
│   └── index.ts                  # Express server entry point
├── package.json                  # Node.js dependencies
├── requirements.txt             # Python dependencies
├── tsconfig.json                # TypeScript configuration
├── docker-compose.yml           # Docker orchestration
├── Dockerfile                   # Multi-stage Docker build
└── README.md                    # This file
```

## Documentation

See [Meta/PRD-PhotoAlbumAgent.md](./Meta/PRD-PhotoAlbumAgent.md) for comprehensive product requirements, technical specifications, and implementation details.

## Status

🚧 **Phase 2 - Multi-Agent Pilot** - Implementing multi-agent architecture with LLM-powered agents

### Implementation Phases

- ✅ **Phase 1**: Enhanced Services (Complete)
- 🚧 **Phase 2**: Multi-Agent Pilot (In Progress)
- 📋 **Phase 3**: Full Multi-Agent System (Planned)

See [PROJECT_STATUS.md](./PROJECT_STATUS.md) for detailed phase tracking.

## Key Features

- ✅ **Natural Language Processing**: Parse user preferences from conversational instructions
- ✅ **Photo Analysis**: Content classification, face detection, location extraction, quality assessment
- ✅ **Intelligent Layouts**: Large format, patchwork/collage, grid, and single photo layouts
- ✅ **Smart Organization**: Chronological, location-based, or theme-based grouping
- 🚧 **Multi-Agent Architecture**: LLM-powered agents for intelligent decision-making (Phase 2)
- 🚧 **Multi-format Export**: PDF, web view, and print-ready formats (in progress)

## Technology Stack

- **Backend API**: Node.js/TypeScript with Express
- **ML/CV Service**: Python with FastAPI
- **LLM**: GPT-4 Turbo (OpenAI) for agent reasoning
- **ML/CV Libraries**: OpenCV, Face Recognition, scikit-learn
- **Image Processing**: Sharp, Pillow, ImageHash
- **NLP**: Custom instruction parser + LLM agents
- **Storage**: File system (ready for S3/PostgreSQL/Redis integration)
- **Containerization**: Docker & Docker Compose

## Architecture

The system uses a **multi-agent architecture** where specialized AI agents collaborate:

- **Instruction Interpreter Agent** (Phase 2): Parses user intent
- **Photo Selector Agent** (Phase 2): Curates best photos
- **Layout Designer Agent** (Phase 2): Designs layouts
- **CV Services**: Photo analysis, face detection, location extraction

See [Meta/ARCHITECTURE.md](./Meta/ARCHITECTURE.md) for detailed architecture documentation.

## Getting Started

### Prerequisites

- Node.js 20+ and npm
- Python 3.11+
- Docker and Docker Compose (optional)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd photo-album-agent
   ```

2. **Install Node.js dependencies**
   ```bash
   npm install
   ```

3. **Install Python dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

### Running Locally

#### Option 1: Docker Compose (Recommended)

```bash
docker-compose up
```

This will start:
- API server on `http://localhost:3000`
- Python ML service on `http://localhost:8000`
- PostgreSQL database on `localhost:5432`
- Redis on `localhost:6379`

#### Option 2: Manual Setup

**Terminal 1 - Start API Server:**
```bash
npm run dev
```

**Terminal 2 - Start Python ML Service:**
```bash
cd backend
python -m uvicorn main:app --reload --port 8000
```

### API Endpoints

#### Albums
- `POST /api/albums` - Create a new album
- `GET /api/albums/:albumId` - Get album status
- `GET /api/albums/:albumId/preview` - Get album preview
- `POST /api/albums/:albumId/revise` - Request album revisions
- `GET /api/albums/:albumId/export` - Export album

#### Photos
- `POST /api/albums/:albumId/photos` - Upload photos
- `GET /api/photos/:photoId` - Get photo details
- `GET /api/photos/:photoId/thumbnail` - Get photo thumbnail

#### ML Service
- `POST /analyze` - Analyze a single photo
- `POST /analyze/batch` - Analyze multiple photos
- `POST /detect-faces` - Detect faces in photo
- `POST /extract-location` - Extract location from photo

### Example API Usage

**Create an Album:**
```bash
curl -X POST http://localhost:3000/api/albums \
  -H "Content-Type: application/json" \
  -d '{
    "title": "La Reunion Trip",
    "instructions": "Create an album for my 2-week trip on La Reunion island, please put beautiful landscape pictures in big format and do some fun patchwork of photos with people. Try to include at least one photo with my kids for each of the main place we visited. Do it in chronological order"
  }'
```

**Upload Photos:**
```bash
curl -X POST http://localhost:3000/api/albums/{albumId}/photos \
  -F "photos=@photo1.jpg" \
  -F "photos=@photo2.jpg"
```

## Development

### Building

```bash
# Build TypeScript
npm run build

# Type checking
npm run lint
```

### Testing

### 🚀 Interactive Instruction Tester (Recommended)

Test instructions interactively with a beautiful CLI interface:

```bash
npm run test:cli
```

**Features**:
- ✨ Colorized, formatted output
- 🔄 Interactive mode - test multiple instructions quickly
- 📋 Shows parsed preferences in readable format
- 💡 Built-in examples (`examples` command)
- 🎯 Perfect for rapid testing and iteration

**Example**:
```
📸 Instruction > Create a vacation album, chronological order

✅ Parsed Preferences:
📋 Context:
   Album Type: vacation
🗂️  Organization:
   Method: chronological
   Order: ascending
...
```

### Phase 1 Testing

Before moving to Phase 2, test Phase 1 functionality:

```bash
# Interactive instruction tester (recommended)
npm run test:cli

# Quick test (single instruction)
npm run test:quick "your instruction here"

# Comprehensive Phase 1 tests
npm run test:phase1

# Test API endpoints
npm run test:api

# Test instruction parser programmatically
npm run test:parser
```

See [PHASE1_TESTING.md](./PHASE1_TESTING.md) for detailed testing guide.

### Test Data

Add test photos to `test-photos/` directory for photo upload testing.
See `test-data/sample-instructions.md` for instruction examples.

## Next Steps

- [ ] Integrate database (PostgreSQL) for persistent storage
- [ ] Implement PDF generation for album export
- [ ] Add web view generation (HTML/CSS)
- [ ] Enhance NLP with ML models (spaCy/Transformers)
- [ ] Improve photo analysis with deep learning models
- [ ] Add frontend UI (React/Next.js)
- [ ] Implement cloud storage integration (S3)
- [ ] Add authentication and user management
- [ ] Set up CI/CD pipeline

## License

TBD


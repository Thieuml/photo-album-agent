#!/bin/bash

# API Testing Script with curl
# Comprehensive API endpoint testing

API_URL="${API_URL:-http://localhost:3000}"

echo "🧪 API Testing - Photo Album Agent"
echo "==================================="
echo "API URL: $API_URL"
echo ""

# Test 1: Health Check
echo "1. Testing Health Check..."
curl -s "$API_URL/health" | jq '.' || echo "Response received"
echo ""

# Test 2: Create Album
echo "2. Testing Album Creation..."
ALBUM_RESPONSE=$(curl -s -X POST "$API_URL/api/albums" \
    -H "Content-Type: application/json" \
    -d '{
        "title": "Test Vacation Album",
        "instructions": "Create a vacation album with landscapes in large format, organized chronologically"
    }')

echo "$ALBUM_RESPONSE" | jq '.' || echo "$ALBUM_RESPONSE"

ALBUM_ID=$(echo "$ALBUM_RESPONSE" | jq -r '.album.id // empty')

if [ -z "$ALBUM_ID" ] || [ "$ALBUM_ID" = "null" ]; then
    echo "❌ Failed to create album"
    exit 1
fi

echo "✅ Album created: $ALBUM_ID"
echo ""

# Test 3: Get Album Status
echo "3. Testing Album Status..."
curl -s "$API_URL/api/albums/$ALBUM_ID" | jq '.'
echo ""

# Test 4: Upload Photos (if test photos exist)
if [ -d "test-photos" ] && [ "$(ls -A test-photos/*.jpg test-photos/*.jpeg test-photos/*.png 2>/dev/null)" ]; then
    echo "4. Testing Photo Upload..."
    
    # Upload first 3 photos
    PHOTOS=$(find test-photos -type f \( -name "*.jpg" -o -name "*.jpeg" -o -name "*.png" \) | head -n3)
    
    for photo in $PHOTOS; do
        echo "Uploading: $(basename $photo)"
        curl -s -X POST "$API_URL/api/albums/$ALBUM_ID/photos" \
            -F "photos=@$photo" | jq '.total // .error'
    done
    echo ""
else
    echo "4. ⚠️  Skipping photo upload (no test photos found)"
    echo ""
fi

# Test 5: Wait and Check Status Again
echo "5. Waiting 2 seconds, then checking status..."
sleep 2
curl -s "$API_URL/api/albums/$ALBUM_ID" | jq '.album | {status, progress, currentStep}'
echo ""

# Test 6: Get Album Preview (if ready)
echo "6. Testing Album Preview..."
PREVIEW_RESPONSE=$(curl -s "$API_URL/api/albums/$ALBUM_ID/preview")
PREVIEW_STATUS=$(echo "$PREVIEW_RESPONSE" | jq -r '.album.status // .error // "unknown"')

if [ "$PREVIEW_STATUS" = "ready" ]; then
    echo "$PREVIEW_RESPONSE" | jq '.album.pages | length'
    echo "✅ Album preview available"
else
    echo "⚠️  Album not ready yet (status: $PREVIEW_STATUS)"
fi
echo ""

# Test 7: Test Complex Instructions
echo "7. Testing Complex Instruction Parsing..."
COMPLEX_ALBUM=$(curl -s -X POST "$API_URL/api/albums" \
    -H "Content-Type: application/json" \
    -d '{
        "title": "Complex Test",
        "instructions": "Create a minimal, elegant wedding album. Emphasize portraits, less food photos. Organize chronologically within locations. Make it feel like a journey."
    }')

echo "$COMPLEX_ALBUM" | jq '.album.id // .error'
echo ""

echo "✅ API Testing Complete!"


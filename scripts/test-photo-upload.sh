#!/bin/bash

# Photo Upload Test Script
# Tests uploading photos to an album

set -e

API_URL="${API_URL:-http://localhost:3000}"

echo "🧪 Photo Upload Test"
echo "===================="
echo "API URL: $API_URL"
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Check if API is running
echo "1. Checking API health..."
if curl -s "$API_URL/health" > /dev/null 2>&1; then
    echo -e "${GREEN}✅ API is running${NC}"
else
    echo -e "${RED}❌ API is not running${NC}"
    echo "Please start the API: npm run dev"
    exit 1
fi
echo ""

# Create an album first
echo "2. Creating test album..."
ALBUM_RESPONSE=$(curl -s -X POST "$API_URL/api/albums" \
    -H "Content-Type: application/json" \
    -d '{
        "title": "Test Photo Upload Album",
        "instructions": "Create a vacation album, chronological order"
    }')

ALBUM_ID=$(echo "$ALBUM_RESPONSE" | grep -o '"id":"[^"]*' | cut -d'"' -f4 || echo "")

if [ -z "$ALBUM_ID" ]; then
    echo -e "${RED}❌ Failed to create album${NC}"
    echo "Response: $ALBUM_RESPONSE"
    exit 1
fi

echo -e "${GREEN}✅ Album created: $ALBUM_ID${NC}"
echo ""

# Check for test photos
echo "3. Looking for test photos..."
PHOTO_DIRS=("test-photos" "test-data/photos" "photos" ".")
PHOTOS_FOUND=""

for dir in "${PHOTO_DIRS[@]}"; do
    if [ -d "$dir" ]; then
        PHOTOS=$(find "$dir" -type f \( -name "*.jpg" -o -name "*.jpeg" -o -name "*.png" -o -name "*.heic" \) 2>/dev/null | head -2)
        if [ -n "$PHOTOS" ]; then
            PHOTOS_FOUND="$PHOTOS"
            echo -e "${GREEN}✅ Found photos in $dir${NC}"
            break
        fi
    fi
done

if [ -z "$PHOTOS_FOUND" ]; then
    echo -e "${YELLOW}⚠️  No test photos found${NC}"
    echo ""
    echo "Please add 1-2 test photos to one of these directories:"
    for dir in "${PHOTO_DIRS[@]}"; do
        echo "  - $dir/"
    done
    echo ""
    echo "Supported formats: .jpg, .jpeg, .png, .heic"
    echo ""
    echo "You can also specify photos manually:"
    echo "  $0 /path/to/photo1.jpg /path/to/photo2.jpg"
    exit 1
fi

# Use provided photos or found photos
if [ $# -gt 0 ]; then
    PHOTOS="$@"
else
    PHOTOS="$PHOTOS_FOUND"
fi

echo ""
echo "4. Uploading photos..."
echo "---------------------"

PHOTO_COUNT=0
for photo in $PHOTOS; do
    if [ ! -f "$photo" ]; then
        echo -e "${YELLOW}⚠️  Skipping: $photo (not found)${NC}"
        continue
    fi
    
    echo "Uploading: $(basename "$photo")"
    
    UPLOAD_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$API_URL/api/albums/$ALBUM_ID/photos" \
        -F "photos=@$photo")
    
    HTTP_CODE=$(echo "$UPLOAD_RESPONSE" | tail -n1)
    RESPONSE_BODY=$(echo "$UPLOAD_RESPONSE" | head -n-1)
    
    if [ "$HTTP_CODE" -eq 201 ] || [ "$HTTP_CODE" -eq 200 ]; then
        echo -e "${GREEN}✅ Uploaded successfully${NC}"
        PHOTO_COUNT=$((PHOTO_COUNT + 1))
        
        # Show photo info if available
        PHOTO_ID=$(echo "$RESPONSE_BODY" | grep -o '"id":"[^"]*' | cut -d'"' -f4 | head -1)
        if [ -n "$PHOTO_ID" ]; then
            echo "   Photo ID: $PHOTO_ID"
        fi
    else
        echo -e "${RED}❌ Upload failed (HTTP $HTTP_CODE)${NC}"
        echo "   Response: $RESPONSE_BODY"
    fi
    echo ""
done

if [ $PHOTO_COUNT -eq 0 ]; then
    echo -e "${RED}❌ No photos were uploaded${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Successfully uploaded $PHOTO_COUNT photo(s)${NC}"
echo ""

# Check album status
echo "5. Checking album status..."
ALBUM_STATUS=$(curl -s "$API_URL/api/albums/$ALBUM_ID")
echo "$ALBUM_STATUS" | grep -o '"status":"[^"]*' | cut -d'"' -f4 || echo "Status: unknown"
echo ""

# Show album preview if ready
echo "6. Getting album preview..."
PREVIEW=$(curl -s "$API_URL/api/albums/$ALBUM_ID/preview")
PAGES=$(echo "$PREVIEW" | grep -o '"pages":\[[^]]*\]' | grep -o '\[.*\]' || echo "[]")
PAGE_COUNT=$(echo "$PAGES" | grep -o '{' | wc -l || echo "0")

if [ "$PAGE_COUNT" -gt 0 ]; then
    echo -e "${GREEN}✅ Album has $PAGE_COUNT page(s)${NC}"
else
    echo -e "${YELLOW}⚠️  Album not ready yet (may need processing)${NC}"
fi

echo ""
echo "=========================================="
echo -e "${GREEN}✅ Photo Upload Test Complete!${NC}"
echo "=========================================="
echo ""
echo "Album ID: $ALBUM_ID"
echo "Photos uploaded: $PHOTO_COUNT"
echo ""
echo "View album: curl $API_URL/api/albums/$ALBUM_ID"
echo "Preview: curl $API_URL/api/albums/$ALBUM_ID/preview"


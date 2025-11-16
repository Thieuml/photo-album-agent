#!/bin/bash

# Phase 1 Testing Script
# Tests the basic functionality of the Photo Album Agent API

set -e

API_URL="${API_URL:-http://localhost:3000}"
PYTHON_SERVICE_URL="${PYTHON_SERVICE_URL:-http://localhost:8000}"

echo "🧪 Phase 1 Testing - Photo Album Agent"
echo "========================================"
echo "API URL: $API_URL"
echo "Python Service URL: $PYTHON_SERVICE_URL"
echo ""

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Test counter
TESTS_PASSED=0
TESTS_FAILED=0

test_result() {
    if [ $1 -eq 0 ]; then
        echo -e "${GREEN}✅ PASS${NC}: $2"
        ((TESTS_PASSED++))
    else
        echo -e "${RED}❌ FAIL${NC}: $2"
        ((TESTS_FAILED++))
    fi
}

# Test 1: Health Check
echo "Test 1: Health Check"
echo "-------------------"
response=$(curl -s -w "\n%{http_code}" "$API_URL/health")
http_code=$(echo "$response" | tail -n1)
body=$(echo "$response" | head -n-1)

if [ "$http_code" -eq 200 ]; then
    test_result 0 "API health check"
else
    test_result 1 "API health check (got $http_code)"
fi
echo ""

# Test 2: Create Album - Simple Instructions
echo "Test 2: Create Album - Simple Instructions"
echo "-------------------------------------------"
album_response=$(curl -s -X POST "$API_URL/api/albums" \
    -H "Content-Type: application/json" \
    -d '{
        "title": "Test Album",
        "instructions": "Create a vacation album, chronological order"
    }')

album_id=$(echo "$album_response" | grep -o '"id":"[^"]*' | cut -d'"' -f4)

if [ -n "$album_id" ]; then
    test_result 0 "Album creation"
    echo "Album ID: $album_id"
else
    test_result 1 "Album creation"
    echo "Response: $album_response"
fi
echo ""

# Test 3: Check Album Status
if [ -n "$album_id" ]; then
    echo "Test 3: Check Album Status"
    echo "-------------------------"
    status_response=$(curl -s "$API_URL/api/albums/$album_id")
    status=$(echo "$status_response" | grep -o '"status":"[^"]*' | cut -d'"' -f4)
    
    if [ "$status" = "processing" ] || [ "$status" = "ready" ]; then
        test_result 0 "Album status check"
    else
        test_result 1 "Album status check (got: $status)"
    fi
    echo ""
fi

# Test 4: Instruction Parser - Complex Instructions
echo "Test 4: Instruction Parser - Complex Instructions"
echo "------------------------------------------------"
complex_album=$(curl -s -X POST "$API_URL/api/albums" \
    -H "Content-Type: application/json" \
    -d '{
        "title": "La Reunion Trip",
        "instructions": "Create an album for my 2-week trip on La Reunion island, please put beautiful landscape pictures in big format and do some fun patchwork of photos with people. Try to include at least one photo with my kids for each of the main place we visited. Do it in chronological order"
    }')

complex_album_id=$(echo "$complex_album" | grep -o '"id":"[^"]*' | cut -d'"' -f4)

if [ -n "$complex_album_id" ]; then
    test_result 0 "Complex instruction parsing"
    echo "Album ID: $complex_album_id"
else
    test_result 1 "Complex instruction parsing"
fi
echo ""

# Test 5: Python Service Health Check (if available)
echo "Test 5: Python ML Service Health Check"
echo "--------------------------------------"
python_health=$(curl -s -w "\n%{http_code}" "$PYTHON_SERVICE_URL/health" || echo "000")
python_http_code=$(echo "$python_health" | tail -n1)

if [ "$python_http_code" -eq 200 ]; then
    test_result 0 "Python service health check"
    PYTHON_SERVICE_AVAILABLE=true
else
    echo -e "${YELLOW}⚠️  WARNING${NC}: Python service not available (this is OK for Phase 1 testing)"
    PYTHON_SERVICE_AVAILABLE=false
fi
echo ""

# Test 6: Photo Upload (if we have test photos)
if [ -d "test-photos" ] && [ "$(ls -A test-photos/*.jpg test-photos/*.jpeg test-photos/*.png 2>/dev/null)" ]; then
    echo "Test 6: Photo Upload"
    echo "-------------------"
    
    if [ -n "$album_id" ]; then
        # Upload first photo found
        first_photo=$(find test-photos -type f \( -name "*.jpg" -o -name "*.jpeg" -o -name "*.png" \) | head -n1)
        
        if [ -n "$first_photo" ]; then
            upload_response=$(curl -s -w "\n%{http_code}" -X POST "$API_URL/api/albums/$album_id/photos" \
                -F "photos=@$first_photo")
            
            upload_http_code=$(echo "$upload_response" | tail -n1)
            
            if [ "$upload_http_code" -eq 201 ]; then
                test_result 0 "Photo upload"
            else
                test_result 1 "Photo upload (got $upload_http_code)"
            fi
        fi
    fi
    echo ""
else
    echo -e "${YELLOW}⚠️  SKIP${NC}: Photo upload test (no test photos in test-photos/)"
    echo ""
fi

# Summary
echo "========================================"
echo "Test Summary"
echo "========================================"
echo -e "${GREEN}Passed: $TESTS_PASSED${NC}"
echo -e "${RED}Failed: $TESTS_FAILED${NC}"
echo ""

if [ $TESTS_FAILED -eq 0 ]; then
    echo -e "${GREEN}✅ All tests passed!${NC}"
    exit 0
else
    echo -e "${RED}❌ Some tests failed${NC}"
    exit 1
fi


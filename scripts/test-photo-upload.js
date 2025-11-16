#!/usr/bin/env node

/**
 * Photo Upload Test Script
 * Tests uploading photos to an album via API
 * 
 * Usage:
 *   node scripts/test-photo-upload.js
 *   node scripts/test-photo-upload.js /path/to/photo1.jpg /path/to/photo2.jpg
 */

const axios = require('axios');
const fs = require('fs');
const path = require('path');
const FormData = require('form-data');

const API_URL = process.env.API_URL || 'http://localhost:3000';

// Colors
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
};

function colorize(text, color) {
  return `${colors[color]}${text}${colors.reset}`;
}

async function checkAPI() {
  try {
    const response = await axios.get(`${API_URL}/health`);
    console.log(colorize('✅ API is running', 'green'));
    return true;
  } catch (error) {
    console.log(colorize('❌ API is not running', 'red'));
    console.log('Please start the API: npm run dev');
    return false;
  }
}

async function createAlbum() {
  try {
    const response = await axios.post(`${API_URL}/api/albums`, {
      title: 'Test Photo Upload Album',
      instructions: 'Create a vacation album, chronological order',
    });
    
    const albumId = response.data.album?.id || response.data.id;
    console.log(colorize(`✅ Album created: ${albumId}`, 'green'));
    return albumId;
  } catch (error) {
    console.log(colorize('❌ Failed to create album', 'red'));
    console.error(error.response?.data || error.message);
    throw error;
  }
}

function findTestPhotos() {
  const photoDirs = ['test-photos', 'test-data/photos', 'photos', '.'];
  const extensions = ['.jpg', '.jpeg', '.png', '.heic'];
  
  for (const dir of photoDirs) {
    if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) {
      continue;
    }
    
    const files = fs.readdirSync(dir);
    const photos = files
      .filter(file => extensions.some(ext => file.toLowerCase().endsWith(ext)))
      .map(file => path.join(dir, file));
    
    if (photos.length > 0) {
      console.log(colorize(`✅ Found ${photos.length} photo(s) in ${dir}/`, 'green'));
      return photos;
    }
  }
  
  return [];
}

async function uploadPhoto(albumId, photoPath) {
  try {
    if (!fs.existsSync(photoPath)) {
      throw new Error(`Photo not found: ${photoPath}`);
    }
    
    const formData = new FormData();
    formData.append('photos', fs.createReadStream(photoPath));
    
    const response = await axios.post(
      `${API_URL}/api/albums/${albumId}/photos`,
      formData,
      {
        headers: formData.getHeaders(),
        maxContentLength: Infinity,
        maxBodyLength: Infinity,
      }
    );
    
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data || error.message,
      status: error.response?.status,
    };
  }
}

async function getAlbumStatus(albumId) {
  try {
    const response = await axios.get(`${API_URL}/api/albums/${albumId}`);
    return response.data.album || response.data;
  } catch (error) {
    console.error('Error getting album status:', error.message);
    return null;
  }
}

async function main() {
  console.log(colorize('🧪 Photo Upload Test', 'cyan'));
  console.log('='.repeat(50));
  console.log(`API URL: ${API_URL}\n`);
  
  // Check API
  console.log('1. Checking API health...');
  const apiRunning = await checkAPI();
  if (!apiRunning) {
    process.exit(1);
  }
  console.log('');
  
  // Create album
  console.log('2. Creating test album...');
  const albumId = await createAlbum();
  console.log('');
  
  // Find photos
  console.log('3. Looking for test photos...');
  const providedPhotos = process.argv.slice(2);
  let photos = providedPhotos.length > 0 ? providedPhotos : findTestPhotos();
  
  if (photos.length === 0) {
    console.log(colorize('⚠️  No test photos found', 'yellow'));
    console.log('');
    console.log('Please add 1-2 test photos to one of these directories:');
    console.log('  - test-photos/');
    console.log('  - test-data/photos/');
    console.log('  - photos/');
    console.log('');
    console.log('Or specify photos manually:');
    console.log('  node scripts/test-photo-upload.js /path/to/photo1.jpg /path/to/photo2.jpg');
    console.log('');
    console.log('Supported formats: .jpg, .jpeg, .png, .heic');
    process.exit(1);
  }
  
  console.log(`Found ${photos.length} photo(s) to upload\n`);
  
  // Upload photos
  console.log('4. Uploading photos...');
  console.log('-'.repeat(50));
  
  let uploadedCount = 0;
  for (const photo of photos) {
    console.log(`Uploading: ${path.basename(photo)}`);
    
    const result = await uploadPhoto(albumId, photo);
    
    if (result.success) {
      console.log(colorize('✅ Uploaded successfully', 'green'));
      if (result.data?.photos?.[0]?.id) {
        console.log(`   Photo ID: ${result.data.photos[0].id}`);
      }
      uploadedCount++;
    } else {
      console.log(colorize(`❌ Upload failed (HTTP ${result.status || 'unknown'})`, 'red'));
      console.log(`   Error: ${JSON.stringify(result.error)}`);
    }
    console.log('');
  }
  
  if (uploadedCount === 0) {
    console.log(colorize('❌ No photos were uploaded', 'red'));
    process.exit(1);
  }
  
  console.log(colorize(`✅ Successfully uploaded ${uploadedCount} photo(s)`, 'green'));
  console.log('');
  
  // Check album status
  console.log('5. Checking album status...');
  const album = await getAlbumStatus(albumId);
  if (album) {
    console.log(`Status: ${album.status || 'unknown'}`);
    console.log(`Progress: ${album.progress || 0}%`);
    if (album.photos) {
      console.log(`Total photos: ${album.photos.length}`);
    }
  }
  console.log('');
  
  // Get preview
  console.log('6. Getting album preview...');
  try {
    const previewResponse = await axios.get(`${API_URL}/api/albums/${albumId}/preview`);
    const preview = previewResponse.data.album || previewResponse.data;
    const pageCount = preview.pages?.length || 0;
    
    if (pageCount > 0) {
      console.log(colorize(`✅ Album has ${pageCount} page(s)`, 'green'));
    } else {
      console.log(colorize('⚠️  Album not ready yet (may need processing)', 'yellow'));
    }
  } catch (error) {
    console.log(colorize('⚠️  Could not get preview', 'yellow'));
  }
  
  console.log('');
  console.log('='.repeat(50));
  console.log(colorize('✅ Photo Upload Test Complete!', 'green'));
  console.log('='.repeat(50));
  console.log('');
  console.log(`Album ID: ${albumId}`);
  console.log(`Photos uploaded: ${uploadedCount}`);
  console.log('');
  console.log(`View album: curl ${API_URL}/api/albums/${albumId}`);
  console.log(`Preview: curl ${API_URL}/api/albums/${albumId}/preview`);
}

main().catch((error) => {
  console.error(colorize('Fatal error:', 'red'), error);
  process.exit(1);
});


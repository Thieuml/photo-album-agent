# Viewing Albums

## Web Interface

The easiest way to view your albums is through the web interface:

**Open in your browser:**
```
http://localhost:3001
```

### Features

- 📸 **Album Viewer**: Visual interface to browse albums
- 🖼️ **Photo Gallery**: View all photos in the album
- 📄 **Page Preview**: See album pages and layouts
- 📊 **Album Info**: Status, progress, and metadata

### Usage

1. **Start the API server:**
   ```bash
   npm run dev
   # Or on a specific port:
   PORT=3001 npm run dev
   ```

2. **Open the web interface:**
   ```
   http://localhost:3001
   ```

3. **Enter Album ID:**
   - Paste your album ID in the input field
   - Click "Load Album"
   - Or use URL parameter: `http://localhost:3001?albumId=YOUR_ALBUM_ID`

### Example Album ID

From your recent test:
```
254bc6ac-829f-478c-8da7-cfe912f7ae02
```

## API Endpoints

You can also view albums via API:

### Get Album
```bash
curl http://localhost:3001/api/albums/ALBUM_ID
```

### Get Album Preview
```bash
curl http://localhost:3001/api/albums/ALBUM_ID/preview
```

### View Photos
Photos are served at:
```
http://localhost:3001/uploads/FILENAME
```

## Troubleshooting

### "Cannot GET /"
- Make sure the API server is running: `npm run dev`
- Check the port (default: 3000, or check your terminal)
- The web interface is at `http://localhost:PORT/`

### Photos Not Showing
- Photos are stored in the `uploads/` directory
- Make sure photos were uploaded successfully
- Check browser console for errors

### Album Not Found
- Verify the Album ID is correct
- Check that the album exists: `curl http://localhost:3001/api/albums/ALBUM_ID`

---

**Happy Viewing! 📸**


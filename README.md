# ToeLoad Tracker - Railway Safety Tool

A mobile-friendly web application for railway track maintainers to enter, validate, store, and review toe load readings.

## Features

✅ **Input & Validation**
- Enter toe load measurements with contextual information
- Instant validation (Optimal: 1500-2000 kg, Low: 800-1499 kg, Critical: 0-799 kg)
- Auto-capture date, time, and GPS coordinates

✅ **Logbook Management**
- View all measurements in a sortable table
- Search and filter entries
- Delete individual entries
- Export to CSV or PDF

✅ **Dynamic Analysis**
- Upload CSV files with time-series data
- Visualize measurements on interactive charts
- Calculate min, max, and average values

✅ **Daily Reports**
- Generate summary reports for today's measurements
- View statistics (total, optimal, low, critical counts)
- Export reports as PDF

✅ **Offline Support**
- Works completely offline (PWA)
- All data stored locally in browser
- No backend or internet required

✅ **Mobile-First Design**
- Responsive layout for all screen sizes
- Large touch targets (44x44px minimum)
- Light and dark themes

## Quick Start

### Option 1: Open Locally

1. Open `index.html` in your web browser
2. That's it! The app works entirely in your browser

### Option 2: Run with Local Server

```bash
# Using Python
python -m http.server 8000

# Using Node.js
npx http-server

# Then open http://localhost:8000
```

### Option 3: Deploy to Web

Upload all files to any web hosting service:
- GitHub Pages
- Netlify
- Vercel
- Any static hosting

## Usage Guide

### Adding a Measurement

1. Navigate to the **Input** tab
2. Enter the toe load value in kg
3. Select clip condition (New, Medium, Worn)
4. Select measurement mode (Static or Dynamic)
5. Add optional notes
6. Click "Validate Toe Load"
7. The measurement is automatically saved

### Viewing the Logbook

1. Navigate to the **Logbook** tab
2. Use the search box to find specific entries
3. Filter by clip condition or mode
4. Click column headers to sort
5. Click "Delete" to remove an entry
6. Export to CSV or PDF

### Dynamic Analysis

1. Navigate to the **Dynamic** tab
2. Click "Upload CSV File"
3. Select a CSV with `timestamp` and `toeLoad` columns
4. View the chart and statistics

### Generating Reports

1. Navigate to the **Report** tab
2. Click "Generate Today's Report"
3. View summary statistics
4. Export as PDF if needed

## CSV Format for Dynamic Mode

Your CSV file should have these columns:

```csv
timestamp,toeLoad
2024-11-30T10:00:00,1750
2024-11-30T10:00:01,1755
2024-11-30T10:00:02,1760
```

## Browser Compatibility

- ✅ Chrome/Edge (recommended)
- ✅ Firefox
- ✅ Safari
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)

## Data Storage

- All data is stored in your browser's localStorage
- Data persists across sessions
- No data is sent to any server
- Clear browser data to reset the app

## Offline Usage

The app works completely offline:

1. Visit the website once while online
2. The app will be cached
3. You can then use it without internet
4. Install as PWA for app-like experience

## Technology Stack

- **Frontend:** HTML5, CSS3, JavaScript (ES6+)
- **Charts:** Chart.js
- **PDF Export:** jsPDF + jsPDF-AutoTable
- **Storage:** localStorage API
- **PWA:** Service Workers

## Color Palette

- **Steel Grey:** #5A5A5A
- **Track Brown:** #8B5E3C
- **Signal Blue:** #1A4D8F
- **Optimal Green:** #4CAF50
- **Low Yellow:** #FFC107
- **Critical Red:** #F44336

## License

This project is designed for railway track maintainers.

## Support

For issues or questions, please refer to the documentation or contact your system administrator.

---

**Designed for Railway Track Maintainers.**

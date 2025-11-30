# Design Document

## Overview

The ToeLoad Tracker is a client-side web application built with vanilla HTML, CSS, and JavaScript. The architecture follows a modular design pattern with clear separation between data management, business logic, and presentation layers. All data persistence uses the browser's localStorage API, enabling offline functionality without backend dependencies. The application implements a single-page architecture with dynamic view switching and responsive mobile-first design.

## Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     User Interface Layer                 │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌─────────┐ │
│  │  Input   │  │ Logbook  │  │ Dynamic  │  │ Report  │ │
│  │   Form   │  │   View   │  │   View   │  │  View   │ │
│  └──────────┘  └──────────┘  └──────────┘  └─────────┘ │
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────┐
│                   Business Logic Layer                   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │  Validation  │  │   Export     │  │   Chart      │  │
│  │   Service    │  │   Service    │  │   Service    │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────┐
│                    Data Access Layer                     │
│  ┌──────────────────────────────────────────────────┐   │
│  │           Storage Manager (localStorage)         │   │
│  └──────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
```

### Component Responsibilities

**UI Layer:**
- Renders views and handles user interactions
- Manages form state and input validation
- Coordinates view transitions
- Applies theme styling

**Business Logic Layer:**
- Validates toe load measurements against safety thresholds
- Generates CSV and PDF exports
- Processes dynamic measurement data
- Renders charts using Chart.js library
- Calculates statistics (min, max, average)

**Data Access Layer:**
- Abstracts localStorage operations
- Manages data serialization/deserialization
- Handles CRUD operations for measurement entries
- Manages theme and settings persistence

## Components and Interfaces

### 1. Storage Manager

**Purpose:** Centralized interface for all localStorage operations

**Interface:**
```javascript
class StorageManager {
  // Save a new measurement entry
  saveEntry(entry: MeasurementEntry): void
  
  // Retrieve all entries
  getAllEntries(): MeasurementEntry[]
  
  // Delete entry by ID
  deleteEntry(id: string): void
  
  // Get entries filtered by date
  getEntriesByDate(date: Date): MeasurementEntry[]
  
  // Save theme preference
  saveTheme(theme: 'light' | 'dark'): void
  
  // Get theme preference
  getTheme(): 'light' | 'dark'
  
  // Clear all data (for testing/reset)
  clearAll(): void
}
```

### 2. Validation Service

**Purpose:** Validates toe load measurements and determines safety status

**Interface:**
```javascript
class ValidationService {
  // Validate toe load and return status
  validateToeLoad(toeLoad: number): ValidationResult
  
  // Validate form inputs
  validateFormData(formData: FormData): ValidationErrors
}

interface ValidationResult {
  status: 'optimal' | 'low' | 'critical'
  message: string
  color: string
}
```

### 3. Export Service

**Purpose:** Generates CSV and PDF exports of measurement data

**Interface:**
```javascript
class ExportService {
  // Export entries to CSV
  exportToCSV(entries: MeasurementEntry[], filename: string): void
  
  // Export entries to PDF
  exportToPDF(entries: MeasurementEntry[], filename: string): void
  
  // Generate report PDF
  generateReportPDF(report: DailyReport): void
}
```

### 4. Chart Service

**Purpose:** Renders dynamic measurement visualizations

**Interface:**
```javascript
class ChartService {
  // Initialize chart with canvas element
  initialize(canvasElement: HTMLCanvasElement): void
  
  // Render time-series data
  renderTimeSeriesChart(data: DynamicMeasurement[]): void
  
  // Calculate statistics
  calculateStats(data: DynamicMeasurement[]): ChartStats
  
  // Destroy chart instance
  destroy(): void
}

interface ChartStats {
  max: number
  min: number
  average: number
}
```

### 5. UI Controller

**Purpose:** Manages view rendering and user interactions

**Interface:**
```javascript
class UIController {
  // Initialize application
  init(): void
  
  // Show specific view
  showView(viewName: string): void
  
  // Render logbook table
  renderLogbook(entries: MeasurementEntry[]): void
  
  // Apply theme
  applyTheme(theme: 'light' | 'dark'): void
  
  // Show validation result
  showValidationResult(result: ValidationResult): void
}
```

### 6. GPS Service

**Purpose:** Handles geolocation functionality

**Interface:**
```javascript
class GPSService {
  // Request location permission and get coordinates
  getCurrentPosition(): Promise<Coordinates>
  
  // Check if geolocation is supported
  isSupported(): boolean
}

interface Coordinates {
  latitude: number
  longitude: number
}
```

## Data Models

### MeasurementEntry

```javascript
interface MeasurementEntry {
  id: string              // UUID
  timestamp: number       // Unix timestamp
  toeLoad: number         // kg
  clipCondition: 'New' | 'Medium' | 'Worn'
  mode: 'Static' | 'Dynamic'
  gps: Coordinates | null
  notes: string
  validationStatus: 'optimal' | 'low' | 'critical'
}
```

### DynamicMeasurement

```javascript
interface DynamicMeasurement {
  timestamp: number       // Unix timestamp (1-second intervals)
  toeLoad: number         // kg
}
```

### DailyReport

```javascript
interface DailyReport {
  date: string
  totalEntries: number
  optimalCount: number
  lowCount: number
  criticalCount: number
  averageToeLoad: number
  dynamicChart: string | null  // Base64 encoded chart image
}
```


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property Reflection

After analyzing all acceptance criteria, several properties can be consolidated to avoid redundancy:
- Properties 2.1, 2.2, and 2.3 (validation ranges) can be combined into a single comprehensive validation property
- Properties 8.2, 8.3, and 8.4 (statistics calculations) can be combined into a single statistics property
- Properties 9.2 and 9.3 (report statistics) can be combined into a single report generation property
- Theme persistence (11.2) already covers theme restoration (11.3)

### Core Properties

**Property 1: Entry timestamp assignment**
*For any* new measurement entry created, the entry should have a timestamp within 1 second of the current time.
**Validates: Requirements 1.2**

**Property 2: Numeric input validation**
*For any* input string, the toe load input field should accept it if and only if it represents a valid non-negative number.
**Validates: Requirements 1.4**

**Property 3: Validation range classification**
*For any* toe load value, the validation service should return "optimal" for values in [1500, 2000], "low" for values in [800, 1499], and "critical" for values in [0, 799].
**Validates: Requirements 2.1, 2.2, 2.3**

**Property 4: Validation result color matching**
*For any* validation result, the displayed color should be green for "optimal", yellow for "low", and red for "critical".
**Validates: Requirements 2.4**

**Property 5: Entry field completeness**
*For any* measurement entry saved to localStorage, the entry should contain all required fields: id, timestamp, toeLoad, clipCondition, mode, gps, notes, and validationStatus.
**Validates: Requirements 3.1**

**Property 6: Chronological ordering**
*For any* set of measurement entries with different timestamps, when retrieved from storage, they should be ordered by timestamp in descending order (newest first).
**Validates: Requirements 3.3, 4.4**

**Property 7: Storage round-trip integrity**
*For any* measurement entry, serializing it to localStorage and then deserializing it should produce an equivalent entry with all field values preserved.
**Validates: Requirements 3.4**

**Property 8: Delete operation correctness**
*For any* measurement entry in storage, after deleting that entry by ID, subsequent retrieval operations should not return that entry.
**Validates: Requirements 4.3**

**Property 9: Search result relevance**
*For any* search term and set of entries, all returned results should contain the search term (case-insensitive) in at least one of their fields.
**Validates: Requirements 5.1**

**Property 10: Filter result matching**
*For any* filter criteria and set of entries, all returned results should match the specified filter criteria exactly.
**Validates: Requirements 5.2**

**Property 11: Sort order correctness**
*For any* column and sort direction, the returned entries should be ordered by that column's values in the specified direction (ascending or descending).
**Validates: Requirements 5.3**

**Property 12: Filter clearing restoration**
*For any* set of entries, after applying filters and then clearing them, the displayed entries should match the complete unfiltered set.
**Validates: Requirements 5.5**

**Property 13: CSV export completeness**
*For any* set of measurement entries, the generated CSV should contain rows for all entries with all fields (date, time, toeLoad, clipCondition, mode, gps, notes) properly formatted.
**Validates: Requirements 6.1, 6.3**

**Property 14: Filtered export accuracy**
*For any* active filter and set of entries, the exported data should contain only the entries that match the filter criteria.
**Validates: Requirements 6.5**

**Property 15: CSV parsing validation**
*For any* CSV file with timestamp and toeLoad columns, the parser should accept rows where both values are valid and reject rows with invalid data.
**Validates: Requirements 7.2, 7.3**

**Property 16: CSV error reporting**
*For any* invalid CSV data, the parser should return an error message that identifies the specific validation issue (missing field, invalid format, etc.).
**Validates: Requirements 7.4**

**Property 17: Dynamic data storage**
*For any* successfully parsed CSV data, all time-series measurements should be stored in the correct format for chart rendering.
**Validates: Requirements 7.5**

**Property 18: Statistics calculation accuracy**
*For any* set of dynamic measurements, the calculated maximum should equal the largest value, the minimum should equal the smallest value, and the average should equal the sum divided by the count.
**Validates: Requirements 8.2, 8.3, 8.4**

**Property 19: Daily report filtering**
*For any* set of entries spanning multiple days, the generated daily report should include only entries from the current day.
**Validates: Requirements 9.1**

**Property 20: Report statistics accuracy**
*For any* set of entries, the report should correctly count total entries, optimal entries (1500-2000 kg), low entries (800-1499 kg), critical entries (0-799 kg), and calculate the correct average toe load.
**Validates: Requirements 9.2, 9.3**

**Property 21: Touch target sizing**
*For any* interactive button element, the computed dimensions should be at least 44x44 pixels.
**Validates: Requirements 10.2**

**Property 22: Theme switching**
*For any* theme toggle action, the application should switch from light to dark or dark to light, and the UI should reflect the new theme immediately.
**Validates: Requirements 11.1**

**Property 23: Theme persistence round-trip**
*For any* theme selection (light or dark), after saving to localStorage and retrieving it, the retrieved theme should match the saved theme.
**Validates: Requirements 11.2**

## Error Handling

### Input Validation Errors

**Toe Load Input:**
- Empty or non-numeric values: Display "Please enter a valid numeric toe load value"
- Negative values: Display "Toe load must be a positive value"
- Values > 3000 kg: Display warning "Unusually high toe load value - please verify"

**CSV Upload:**
- File format errors: "Invalid CSV format - please check file structure"
- Missing required columns: "CSV must contain 'timestamp' and 'toeLoad' columns"
- Invalid timestamp format: "Invalid timestamp at row X - expected ISO 8601 format"
- Invalid toe load value: "Invalid toe load value at row X - must be numeric"

### Storage Errors

**localStorage Full:**
- Catch QuotaExceededError
- Display: "Storage limit reached - please export and clear old entries"
- Offer option to export all data before clearing

**localStorage Unavailable:**
- Detect if localStorage is disabled or unavailable
- Display: "Browser storage is disabled - data cannot be saved"
- Suggest enabling cookies/storage in browser settings

### GPS Errors

**Permission Denied:**
- Display: "Location access denied - GPS coordinates will not be recorded"
- Continue with entry creation without GPS data

**Position Unavailable:**
- Display: "Unable to determine location - GPS coordinates will not be recorded"
- Set GPS field to null and continue

**Timeout:**
- After 10 seconds, display: "Location request timed out"
- Continue without GPS data

### Export Errors

**CSV Generation:**
- Catch serialization errors
- Display: "Failed to generate CSV - please try again"

**PDF Generation:**
- Catch rendering errors
- Display: "Failed to generate PDF - please try again"
- Log error details to console for debugging

### General Error Handling Strategy

1. **Graceful Degradation:** Non-critical features (GPS, charts) should fail silently with user notification
2. **User Feedback:** All errors should display clear, actionable messages
3. **Data Preservation:** Never lose user data - always save what's possible even if some fields fail
4. **Retry Options:** Provide retry buttons for transient failures
5. **Console Logging:** Log detailed error information to console for debugging

## Testing Strategy

### Unit Testing

The application will use **Vitest** as the testing framework for unit tests. Unit tests will focus on:

**Core Business Logic:**
- Validation service: Test specific examples of toe load classification (e.g., 1750 kg → optimal, 1000 kg → low, 500 kg → critical)
- Statistics calculations: Test with known datasets (e.g., [100, 200, 300] → min=100, max=300, avg=200)
- Date filtering: Test report generation with entries from different dates

**Data Operations:**
- Storage manager CRUD operations with specific test entries
- CSV parsing with sample valid and invalid files
- Export generation with known datasets

**Edge Cases:**
- Empty logbook display
- Out-of-range toe load values (negative, > 3000 kg)
- Malformed CSV data
- localStorage quota exceeded scenarios

**Error Handling:**
- GPS permission denied
- Invalid form inputs
- Storage unavailable

Unit tests will be co-located with source files using the `.test.js` suffix.

### Property-Based Testing

The application will use **fast-check** as the property-based testing library. Property-based tests will verify universal properties across randomly generated inputs:

**Configuration:**
- Each property test will run a minimum of 100 iterations
- Tests will use fast-check's built-in generators and custom generators for domain-specific types

**Test Tagging:**
Each property-based test will include a comment tag in this format:
```javascript
// Feature: toeload-tracker, Property X: [property description]
```

**Property Test Coverage:**

1. **Property 1-2:** Input validation and timestamp generation
   - Generate random entry data and verify timestamps and numeric validation

2. **Property 3-4:** Validation logic
   - Generate random toe load values across all ranges
   - Verify correct classification and color assignment

3. **Property 5-8:** Data persistence
   - Generate random entries
   - Test storage, retrieval, ordering, and deletion

4. **Property 9-12:** Search, filter, and sort
   - Generate random entry sets and search/filter criteria
   - Verify result correctness

5. **Property 13-14:** Export functionality
   - Generate random entry sets
   - Verify CSV completeness and filtered exports

6. **Property 15-17:** CSV parsing
   - Generate random valid and invalid CSV data
   - Verify parsing and error handling

7. **Property 18:** Statistics calculations
   - Generate random time-series data
   - Verify min, max, and average calculations

8. **Property 19-20:** Report generation
   - Generate random entries across multiple days
   - Verify filtering and statistics

9. **Property 21-23:** UI properties
   - Verify button sizing, theme switching, and persistence

**Custom Generators:**

```javascript
// Generate random measurement entries
const arbMeasurementEntry = fc.record({
  toeLoad: fc.integer({ min: 0, max: 3000 }),
  clipCondition: fc.constantFrom('New', 'Medium', 'Worn'),
  mode: fc.constantFrom('Static', 'Dynamic'),
  notes: fc.string({ maxLength: 200 })
});

// Generate random time-series data
const arbDynamicMeasurement = fc.array(
  fc.record({
    timestamp: fc.integer({ min: 0, max: Date.now() }),
    toeLoad: fc.integer({ min: 0, max: 3000 })
  }),
  { minLength: 10, maxLength: 100 }
);
```

### Integration Testing

While the focus is on unit and property-based tests, key integration points will be tested:

- Form submission → validation → storage → logbook display flow
- CSV upload → parsing → chart rendering flow
- Filter application → export flow

### Testing Approach

1. **Implementation First:** Implement features before writing corresponding tests
2. **Property Tests for Core Logic:** Use property-based testing for validation, calculations, and data operations
3. **Unit Tests for Specific Cases:** Use unit tests for edge cases, error conditions, and specific examples
4. **Manual Testing:** Mobile responsiveness, theme switching, and PWA functionality will require manual testing

## Technology Stack

### Core Technologies
- **HTML5:** Semantic markup, form validation attributes
- **CSS3:** Flexbox/Grid for layout, CSS custom properties for theming, media queries for responsive design
- **JavaScript (ES6+):** Vanilla JS with modules, async/await for async operations

### External Libraries

**Chart.js (v4.x):**
- Purpose: Render dynamic measurement line charts
- Justification: Lightweight, well-documented, supports responsive charts
- CDN: https://cdn.jsdelivr.net/npm/chart.js

**jsPDF (v2.x):**
- Purpose: Generate PDF exports and reports
- Justification: Client-side PDF generation, no server required
- CDN: https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js

**jsPDF-AutoTable:**
- Purpose: Generate tables in PDF documents
- Justification: Simplifies table formatting in PDFs
- CDN: https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.5.31/jspdf.plugin.autotable.min.js

**Vitest:**
- Purpose: Unit testing framework
- Justification: Fast, modern, excellent DX
- Installation: npm install -D vitest

**fast-check:**
- Purpose: Property-based testing
- Justification: Mature library, excellent TypeScript support, comprehensive generators
- Installation: npm install -D fast-check

### Browser APIs
- **localStorage:** Data persistence
- **Geolocation API:** GPS coordinates
- **File API:** CSV file upload
- **Blob API:** File download generation
- **Service Worker API:** PWA offline functionality

### PWA Configuration

**manifest.json:**
```json
{
  "name": "ToeLoad Tracker",
  "short_name": "ToeLoad",
  "description": "Railway Safety Tool for Track Maintainers",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#5A5A5A",
  "theme_color": "#1A4D8F",
  "icons": [
    {
      "src": "icon-192.png",
      "sizes": "192x192",
      "type": "image/png"
    },
    {
      "src": "icon-512.png",
      "sizes": "512x512",
      "type": "image/png"
    }
  ]
}
```

**Service Worker Strategy:**
- Cache-first for static assets (HTML, CSS, JS, icons)
- Network-first for dynamic data (not applicable - all data is local)
- Offline fallback page

## File Structure

```
toeload-tracker/
├── index.html                 # Main HTML file
├── manifest.json             # PWA manifest
├── sw.js                     # Service worker
├── css/
│   ├── styles.css           # Main styles
│   ├── themes.css           # Light/dark theme definitions
│   └── mobile.css           # Mobile-specific styles
├── js/
│   ├── app.js               # Application initialization
│   ├── storage.js           # StorageManager class
│   ├── validation.js        # ValidationService class
│   ├── export.js            # ExportService class
│   ├── chart.js             # ChartService class
│   ├── ui.js                # UIController class
│   ├── gps.js               # GPSService class
│   └── utils.js             # Utility functions
├── tests/
│   ├── validation.test.js   # Unit tests for validation
│   ├── storage.test.js      # Unit tests for storage
│   ├── export.test.js       # Unit tests for export
│   ├── properties.test.js   # Property-based tests
│   └── generators.js        # Custom fast-check generators
├── assets/
│   ├── icon-192.png         # PWA icon
│   └── icon-512.png         # PWA icon
└── README.md                # Documentation
```

## Implementation Notes

### localStorage Schema

**Key Structure:**
- `toeload_entries`: Array of MeasurementEntry objects
- `toeload_theme`: String ('light' | 'dark')
- `toeload_version`: String (for future migrations)

**Data Migration:**
- Check version on load
- Implement migration functions for schema changes
- Preserve user data during migrations

### Performance Optimizations

**Logbook Rendering:**
- Implement virtual scrolling for large datasets (>100 entries)
- Debounce search/filter operations (300ms delay)
- Use document fragments for batch DOM updates

**Chart Rendering:**
- Limit dynamic data points to 1000 for performance
- Downsample data if CSV contains >1000 points
- Destroy and recreate chart instances to prevent memory leaks

**localStorage Access:**
- Cache parsed entries in memory during session
- Only write to localStorage on changes
- Batch multiple operations when possible

### Mobile Considerations

**Touch Interactions:**
- Minimum 44x44px touch targets
- Swipe gestures for delete actions
- Pull-to-refresh for logbook

**Keyboard Handling:**
- Numeric keyboard for toe load input
- Appropriate input types (number, text, etc.)
- Auto-focus next field on Enter

**Viewport:**
- Prevent zoom on input focus
- Use viewport meta tag: `width=device-width, initial-scale=1, maximum-scale=1`

### Accessibility

**ARIA Labels:**
- Label all form inputs
- Provide aria-live regions for validation messages
- Use semantic HTML elements

**Keyboard Navigation:**
- Tab order follows logical flow
- Enter key submits forms
- Escape key closes modals

**Color Contrast:**
- Ensure WCAG AA compliance (4.5:1 for normal text)
- Don't rely solely on color for validation status
- Include icons with color indicators

### Security Considerations

**Input Sanitization:**
- Escape user input before rendering in DOM
- Validate all numeric inputs
- Limit string lengths to prevent storage abuse

**XSS Prevention:**
- Use textContent instead of innerHTML for user data
- Sanitize CSV data before parsing
- Validate file types on upload

**Data Privacy:**
- All data stays local (no server transmission)
- GPS coordinates only captured with permission
- Clear data option for user privacy

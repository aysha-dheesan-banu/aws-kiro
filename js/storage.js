// StorageManager - Handles all localStorage operations
export class StorageManager {
    constructor() {
        this.ENTRIES_KEY = 'toeload_entries';
        this.THEME_KEY = 'toeload_theme';
        this.VERSION_KEY = 'toeload_version';
        this.VERSION = '1.0.0';
        
        this._initializeStorage();
    }

    _initializeStorage() {
        // Check if storage is available
        if (!this._isStorageAvailable()) {
            console.error('localStorage is not available');
            return;
        }

        // Initialize version if not set
        if (!localStorage.getItem(this.VERSION_KEY)) {
            localStorage.setItem(this.VERSION_KEY, this.VERSION);
        }

        // Initialize entries array if not set
        if (!localStorage.getItem(this.ENTRIES_KEY)) {
            localStorage.setItem(this.ENTRIES_KEY, JSON.stringify([]));
        }
    }

    _isStorageAvailable() {
        try {
            const test = '__storage_test__';
            localStorage.setItem(test, test);
            localStorage.removeItem(test);
            return true;
        } catch (e) {
            return false;
        }
    }

    /**
     * Save a new measurement entry
     * @param {Object} entry - MeasurementEntry object
     */
    saveEntry(entry) {
        try {
            const entries = this.getAllEntries();
            entries.push(entry);
            localStorage.setItem(this.ENTRIES_KEY, JSON.stringify(entries));
            return true;
        } catch (e) {
            if (e.name === 'QuotaExceededError') {
                throw new Error('Storage limit reached. Please export and clear old entries.');
            }
            throw new Error('Failed to save entry: ' + e.message);
        }
    }

    /**
     * Retrieve all entries, sorted by timestamp (newest first)
     * @returns {Array} Array of MeasurementEntry objects
     */
    getAllEntries() {
        try {
            const data = localStorage.getItem(this.ENTRIES_KEY);
            if (!data) return [];
            
            const entries = JSON.parse(data);
            // Sort by timestamp descending (newest first)
            return entries.sort((a, b) => b.timestamp - a.timestamp);
        } catch (e) {
            console.error('Failed to retrieve entries:', e);
            return [];
        }
    }

    /**
     * Delete entry by ID
     * @param {string} id - Entry ID to delete
     */
    deleteEntry(id) {
        try {
            const entries = this.getAllEntries();
            const filtered = entries.filter(entry => entry.id !== id);
            localStorage.setItem(this.ENTRIES_KEY, JSON.stringify(filtered));
            return true;
        } catch (e) {
            console.error('Failed to delete entry:', e);
            return false;
        }
    }

    /**
     * Get entries filtered by date
     * @param {Date} date - Date to filter by
     * @returns {Array} Filtered entries
     */
    getEntriesByDate(date) {
        const entries = this.getAllEntries();
        const targetDate = new Date(date);
        targetDate.setHours(0, 0, 0, 0);
        
        return entries.filter(entry => {
            const entryDate = new Date(entry.timestamp);
            entryDate.setHours(0, 0, 0, 0);
            return entryDate.getTime() === targetDate.getTime();
        });
    }

    /**
     * Save theme preference
     * @param {string} theme - 'light' or 'dark'
     */
    saveTheme(theme) {
        try {
            localStorage.setItem(this.THEME_KEY, theme);
        } catch (e) {
            console.error('Failed to save theme:', e);
        }
    }

    /**
     * Get theme preference
     * @returns {string} 'light' or 'dark'
     */
    getTheme() {
        return localStorage.getItem(this.THEME_KEY) || 'light';
    }

    /**
     * Clear all data (for testing/reset)
     */
    clearAll() {
        try {
            localStorage.removeItem(this.ENTRIES_KEY);
            localStorage.removeItem(this.THEME_KEY);
            this._initializeStorage();
        } catch (e) {
            console.error('Failed to clear storage:', e);
        }
    }

    /**
     * Get storage usage information
     * @returns {Object} Storage stats
     */
    getStorageInfo() {
        const entries = this.getAllEntries();
        const dataSize = new Blob([localStorage.getItem(this.ENTRIES_KEY)]).size;
        
        return {
            entryCount: entries.length,
            dataSizeKB: (dataSize / 1024).toFixed(2),
            estimatedLimit: '5-10 MB (browser dependent)'
        };
    }
}

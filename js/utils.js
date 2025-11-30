// Utility functions

/**
 * Generate a UUID v4
 * @returns {string} UUID
 */
export function generateUUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        const r = Math.random() * 16 | 0;
        const v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}

/**
 * Format date for display
 * @param {number} timestamp - Unix timestamp
 * @returns {string} Formatted date
 */
export function formatDate(timestamp) {
    const date = new Date(timestamp);
    return date.toLocaleDateString();
}

/**
 * Format time for display
 * @param {number} timestamp - Unix timestamp
 * @returns {string} Formatted time
 */
export function formatTime(timestamp) {
    const date = new Date(timestamp);
    return date.toLocaleTimeString();
}

/**
 * Format datetime for display
 * @param {number} timestamp - Unix timestamp
 * @returns {string} Formatted datetime
 */
export function formatDateTime(timestamp) {
    const date = new Date(timestamp);
    return date.toLocaleString();
}

/**
 * Debounce function
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in ms
 * @returns {Function} Debounced function
 */
export function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Show toast notification
 * @param {string} message - Message to display
 * @param {string} type - Type: 'success', 'error', 'info'
 */
export function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    if (!toast) return;

    toast.textContent = message;
    toast.className = `toast ${type}`;
    toast.classList.remove('hidden');

    setTimeout(() => {
        toast.classList.add('hidden');
    }, 3000);
}

/**
 * Parse CSV text
 * @param {string} csvText - CSV content
 * @returns {Array} Array of objects
 */
export function parseCSV(csvText) {
    const lines = csvText.trim().split('\n');
    if (lines.length < 2) {
        throw new Error('CSV file is empty or invalid');
    }

    // Parse header
    const headers = lines[0].split(',').map(h => h.trim());
    
    // Parse rows
    const data = [];
    for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(',').map(v => v.trim());
        const row = {};
        
        headers.forEach((header, index) => {
            row[header] = values[index];
        });
        
        data.push(row);
    }

    return data;
}

/**
 * Validate CSV data for dynamic measurements
 * @param {Array} data - Parsed CSV data
 * @returns {Object} Validation result
 */
export function validateDynamicCSV(data) {
    const errors = [];
    
    // Check if data exists
    if (!data || data.length === 0) {
        return { valid: false, errors: ['CSV file is empty'] };
    }

    // Check for required columns
    const firstRow = data[0];
    if (!firstRow.timestamp && !firstRow.time) {
        errors.push('CSV must contain a "timestamp" or "time" column');
    }
    if (!firstRow.toeLoad && !firstRow.load) {
        errors.push('CSV must contain a "toeLoad" or "load" column');
    }

    if (errors.length > 0) {
        return { valid: false, errors };
    }

    // Validate each row
    const validData = [];
    data.forEach((row, index) => {
        const timestamp = row.timestamp || row.time;
        const toeLoad = row.toeLoad || row.load;

        // Validate timestamp
        const ts = Date.parse(timestamp);
        if (isNaN(ts)) {
            errors.push(`Invalid timestamp at row ${index + 2}: ${timestamp}`);
            return;
        }

        // Validate toe load
        const load = parseFloat(toeLoad);
        if (isNaN(load)) {
            errors.push(`Invalid toe load value at row ${index + 2}: ${toeLoad}`);
            return;
        }

        validData.push({
            timestamp: ts,
            toeLoad: load
        });
    });

    return {
        valid: errors.length === 0,
        errors,
        data: validData
    };
}

/**
 * Check if date is today
 * @param {number} timestamp - Unix timestamp
 * @returns {boolean}
 */
export function isToday(timestamp) {
    const date = new Date(timestamp);
    const today = new Date();
    return date.toDateString() === today.toDateString();
}

/**
 * Escape HTML to prevent XSS
 * @param {string} text - Text to escape
 * @returns {string} Escaped text
 */
export function escapeHTML(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

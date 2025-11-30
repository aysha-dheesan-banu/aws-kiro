// ValidationService - Handles toe load validation and form validation
export class ValidationService {
    constructor() {
        this.OPTIMAL_MIN = 1500;
        this.OPTIMAL_MAX = 2000;
        this.LOW_MIN = 800;
        this.LOW_MAX = 1499;
        this.CRITICAL_MIN = 0;
        this.CRITICAL_MAX = 799;
    }

    /**
     * Validate toe load and return status
     * @param {number} toeLoad - Toe load value in kg
     * @returns {Object} ValidationResult with status, message, and color
     */
    validateToeLoad(toeLoad) {
        // Check if input is a valid number
        if (typeof toeLoad !== 'number' || isNaN(toeLoad)) {
            return {
                status: 'error',
                message: 'Please enter a valid numeric toe load value',
                color: '#999'
            };
        }

        // Check for negative values
        if (toeLoad < 0) {
            return {
                status: 'error',
                message: 'Toe load must be a positive value',
                color: '#999'
            };
        }

        // Check for unusually high values
        if (toeLoad > 3000) {
            return {
                status: 'warning',
                message: 'Unusually high toe load value - please verify',
                color: '#FF9800'
            };
        }

        // Optimal range: 1500-2000 kg
        if (toeLoad >= this.OPTIMAL_MIN && toeLoad <= this.OPTIMAL_MAX) {
            return {
                status: 'optimal',
                message: 'Toe load optimal',
                color: '#4CAF50'
            };
        }

        // Low range: 800-1499 kg
        if (toeLoad >= this.LOW_MIN && toeLoad <= this.LOW_MAX) {
            return {
                status: 'low',
                message: 'Toe load low',
                color: '#FFC107'
            };
        }

        // Critical range: 0-799 kg
        if (toeLoad >= this.CRITICAL_MIN && toeLoad <= this.CRITICAL_MAX) {
            return {
                status: 'critical',
                message: 'Critical toe load',
                color: '#F44336'
            };
        }

        // Values between 2001-3000 (not in defined ranges)
        return {
            status: 'high',
            message: 'Toe load above optimal range',
            color: '#FF9800'
        };
    }

    /**
     * Validate form data
     * @param {FormData} formData - Form data to validate
     * @returns {Object} Validation errors or null if valid
     */
    validateFormData(formData) {
        const errors = {};

        // Validate toe load
        const toeLoad = formData.get('toeLoad');
        if (!toeLoad || toeLoad.trim() === '') {
            errors.toeLoad = 'Toe load is required';
        } else if (isNaN(parseFloat(toeLoad))) {
            errors.toeLoad = 'Toe load must be a number';
        } else if (parseFloat(toeLoad) < 0) {
            errors.toeLoad = 'Toe load must be positive';
        }

        // Validate clip condition
        const clipCondition = formData.get('clipCondition');
        if (!clipCondition || clipCondition === '') {
            errors.clipCondition = 'Clip condition is required';
        } else if (!['New', 'Medium', 'Worn'].includes(clipCondition)) {
            errors.clipCondition = 'Invalid clip condition';
        }

        // Validate measurement mode
        const mode = formData.get('mode');
        if (!mode || mode === '') {
            errors.mode = 'Measurement mode is required';
        } else if (!['Static', 'Dynamic'].includes(mode)) {
            errors.mode = 'Invalid measurement mode';
        }

        // Notes are optional, but limit length
        const notes = formData.get('notes') || '';
        if (notes.length > 500) {
            errors.notes = 'Notes must be less than 500 characters';
        }

        return Object.keys(errors).length > 0 ? errors : null;
    }

    /**
     * Validate numeric input (for real-time validation)
     * @param {string} input - Input string to validate
     * @returns {boolean} True if valid number
     */
    isValidNumericInput(input) {
        if (!input || input.trim() === '') return false;
        const num = parseFloat(input);
        return !isNaN(num) && num >= 0;
    }

    /**
     * Get status color for a given status
     * @param {string} status - Status string
     * @returns {string} Color hex code
     */
    getStatusColor(status) {
        const colors = {
            'optimal': '#4CAF50',
            'low': '#FFC107',
            'critical': '#F44336',
            'warning': '#FF9800',
            'error': '#999'
        };
        return colors[status] || '#999';
    }
}

// GPSService - Handles geolocation functionality
export class GPSService {
    constructor() {
        this.timeout = 10000; // 10 seconds
    }

    /**
     * Check if geolocation is supported
     * @returns {boolean}
     */
    isSupported() {
        return 'geolocation' in navigator;
    }

    /**
     * Get current position
     * @returns {Promise<Object>} Coordinates object or null
     */
    async getCurrentPosition() {
        if (!this.isSupported()) {
            return {
                success: false,
                error: 'Geolocation is not supported by this browser',
                coordinates: null
            };
        }

        return new Promise((resolve) => {
            const options = {
                enableHighAccuracy: true,
                timeout: this.timeout,
                maximumAge: 0
            };

            navigator.geolocation.getCurrentPosition(
                // Success callback
                (position) => {
                    resolve({
                        success: true,
                        coordinates: {
                            latitude: position.coords.latitude,
                            longitude: position.coords.longitude
                        },
                        error: null
                    });
                },
                // Error callback
                (error) => {
                    let errorMessage = '';
                    switch (error.code) {
                        case error.PERMISSION_DENIED:
                            errorMessage = 'Location access denied';
                            break;
                        case error.POSITION_UNAVAILABLE:
                            errorMessage = 'Unable to determine location';
                            break;
                        case error.TIMEOUT:
                            errorMessage = 'Location request timed out';
                            break;
                        default:
                            errorMessage = 'Unknown error occurred';
                    }
                    
                    resolve({
                        success: false,
                        error: errorMessage,
                        coordinates: null
                    });
                },
                options
            );
        });
    }

    /**
     * Format coordinates for display
     * @param {Object} coordinates - Coordinates object
     * @returns {string} Formatted string
     */
    formatCoordinates(coordinates) {
        if (!coordinates) return 'N/A';
        return `${coordinates.latitude.toFixed(6)}, ${coordinates.longitude.toFixed(6)}`;
    }
}

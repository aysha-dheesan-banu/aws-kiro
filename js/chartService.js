// ChartService - Handles Chart.js visualization
export class ChartService {
    constructor() {
        this.chart = null;
        this.canvas = null;
    }

    /**
     * Initialize chart with canvas element
     * @param {HTMLCanvasElement} canvasElement
     */
    initialize(canvasElement) {
        this.canvas = canvasElement;
        this.destroy(); // Clean up any existing chart
    }

    /**
     * Render time-series chart
     * @param {Array} data - Array of {timestamp, toeLoad} objects
     */
    renderTimeSeriesChart(data) {
        if (!this.canvas) {
            throw new Error('Chart not initialized. Call initialize() first.');
        }

        if (!data || data.length === 0) {
            throw new Error('No data to display');
        }

        // Destroy existing chart
        this.destroy();

        // Prepare data for Chart.js
        const labels = data.map(d => new Date(d.timestamp).toLocaleTimeString());
        const values = data.map(d => d.toeLoad);

        // Create chart
        const ctx = this.canvas.getContext('2d');
        this.chart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Toe Load (kg)',
                    data: values,
                    borderColor: '#1A4D8F', // Signal Blue
                    backgroundColor: 'rgba(26, 77, 143, 0.1)',
                    borderWidth: 2,
                    tension: 0.1,
                    pointRadius: 2,
                    pointHoverRadius: 5
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    title: {
                        display: true,
                        text: 'Dynamic Toe Load Measurements',
                        font: { size: 16 }
                    },
                    legend: {
                        display: true,
                        position: 'top'
                    }
                },
                scales: {
                    x: {
                        title: {
                            display: true,
                            text: 'Time'
                        },
                        ticks: {
                            maxRotation: 45,
                            minRotation: 45,
                            autoSkip: true,
                            maxTicksLimit: 20
                        }
                    },
                    y: {
                        title: {
                            display: true,
                            text: 'Toe Load (kg)'
                        },
                        beginAtZero: true
                    }
                }
            }
        });

        return this.chart;
    }

    /**
     * Calculate statistics from data
     * @param {Array} data - Array of {timestamp, toeLoad} objects
     * @returns {Object} Statistics object
     */
    calculateStats(data) {
        if (!data || data.length === 0) {
            return { max: 0, min: 0, average: 0 };
        }

        const values = data.map(d => d.toeLoad);
        const max = Math.max(...values);
        const min = Math.min(...values);
        const sum = values.reduce((acc, val) => acc + val, 0);
        const average = sum / values.length;

        return {
            max: max,
            min: min,
            average: parseFloat(average.toFixed(2))
        };
    }

    /**
     * Destroy chart instance
     */
    destroy() {
        if (this.chart) {
            this.chart.destroy();
            this.chart = null;
        }
    }

    /**
     * Get chart as base64 image
     * @returns {string} Base64 encoded image
     */
    getChartImage() {
        if (!this.chart) return null;
        return this.canvas.toDataURL('image/png');
    }
}

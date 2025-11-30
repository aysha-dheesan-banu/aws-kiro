// Main application file
import { StorageManager } from './storage.js';
import { ValidationService } from './validation.js';
import { GPSService } from './gps.js';
import { ExportService } from './export.js';
import { ChartService } from './chartService.js';
import { generateUUID, formatDate, formatTime, debounce, showToast, parseCSV, validateDynamicCSV, escapeHTML } from './utils.js';

class ToeLoadApp {
    constructor() {
        this.storage = new StorageManager();
        this.validation = new ValidationService();
        this.gps = new GPSService();
        this.export = new ExportService();
        this.chart = new ChartService();
        
        this.currentView = 'input';
        this.currentGPS = null;
        this.filteredEntries = [];
        this.sortColumn = null;
        this.sortDirection = 'desc';
        this.dynamicData = null;
        
        this.init();
    }

    init() {
        // Apply saved theme
        this.applyTheme(this.storage.getTheme());
        
        // Initialize views
        this.initNavigation();
        this.initInputForm();
        this.initLogbook();
        this.initDynamic();
        this.initReport();
        this.initThemeToggle();
        
        // Update datetime display
        this.updateDateTime();
        setInterval(() => this.updateDateTime(), 1000);
        
        // Request GPS on load
        this.requestGPS();
        
        // Register service worker for PWA
        this.registerServiceWorker();
    }

    // Navigation
    initNavigation() {
        const navButtons = document.querySelectorAll('.nav-btn');
        navButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const view = btn.dataset.view;
                this.showView(view);
            });
        });
    }

    showView(viewName) {
        // Hide all views
        document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
        document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
        
        // Show selected view
        document.getElementById(`${viewName}-view`).classList.add('active');
        document.querySelector(`[data-view="${viewName}"]`).classList.add('active');
        
        this.currentView = viewName;
        
        // Refresh view-specific data
        if (viewName === 'logbook') {
            this.renderLogbook();
        }
    }

    // Input Form
    initInputForm() {
        const form = document.getElementById('measurement-form');
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleFormSubmit();
        });
    }

    async handleFormSubmit() {
        const form = document.getElementById('measurement-form');
        const formData = new FormData(form);
        
        // Validate form
        const errors = this.validation.validateFormData(formData);
        if (errors) {
            showToast('Please fill in all required fields', 'error');
            return;
        }

        // Get toe load and validate
        const toeLoad = parseFloat(formData.get('toeLoad'));
        const validationResult = this.validation.validateToeLoad(toeLoad);
        
        // Show validation result
        this.showValidationResult(validationResult);
        
        // Create entry
        const entry = {
            id: generateUUID(),
            timestamp: Date.now(),
            toeLoad: toeLoad,
            clipCondition: formData.get('clipCondition'),
            mode: formData.get('mode'),
            gps: this.currentGPS,
            notes: formData.get('notes') || '',
            validationStatus: validationResult.status
        };

        // Save entry
        try {
            this.storage.saveEntry(entry);
            showToast('Measurement saved successfully!', 'success');
            
            // Reset form
            form.reset();
            this.requestGPS(); // Request new GPS for next entry
            
            // Hide validation result after 3 seconds
            setTimeout(() => {
                document.getElementById('validation-result').classList.add('hidden');
            }, 3000);
        } catch (e) {
            showToast(e.message, 'error');
        }
    }

    showValidationResult(result) {
        const resultDiv = document.getElementById('validation-result');
        resultDiv.textContent = result.message;
        resultDiv.style.backgroundColor = result.color;
        resultDiv.style.color = '#fff';
        resultDiv.classList.remove('hidden');
    }

    updateDateTime() {
        const now = new Date();
        document.getElementById('current-datetime').textContent = now.toLocaleString();
    }

    async requestGPS() {
        const statusEl = document.getElementById('gps-status');
        statusEl.textContent = 'Requesting location...';
        
        const result = await this.gps.getCurrentPosition();
        
        if (result.success) {
            this.currentGPS = result.coordinates;
            statusEl.textContent = this.gps.formatCoordinates(result.coordinates);
        } else {
            this.currentGPS = null;
            statusEl.textContent = result.error + ' - GPS will not be recorded';
        }
    }

    // Logbook
    initLogbook() {
        // Search
        const searchInput = document.getElementById('search-input');
        searchInput.addEventListener('input', debounce(() => {
            this.renderLogbook();
        }, 300));

        // Filters
        document.getElementById('filter-clip').addEventListener('change', () => this.renderLogbook());
        document.getElementById('filter-mode').addEventListener('change', () => this.renderLogbook());
        document.getElementById('clear-filters').addEventListener('click', () => this.clearFilters());

        // Sort
        document.querySelectorAll('th[data-sort]').forEach(th => {
            th.addEventListener('click', () => {
                const column = th.dataset.sort;
                this.sortLogbook(column);
            });
        });

        // Export
        document.getElementById('export-csv').addEventListener('click', () => this.exportCSV());
        document.getElementById('export-pdf').addEventListener('click', () => this.exportPDF());
    }

    renderLogbook() {
        let entries = this.storage.getAllEntries();
        
        // Apply search
        const searchTerm = document.getElementById('search-input').value.toLowerCase();
        if (searchTerm) {
            entries = entries.filter(entry => {
                return (
                    entry.toeLoad.toString().includes(searchTerm) ||
                    entry.clipCondition.toLowerCase().includes(searchTerm) ||
                    entry.mode.toLowerCase().includes(searchTerm) ||
                    entry.notes.toLowerCase().includes(searchTerm) ||
                    entry.validationStatus.toLowerCase().includes(searchTerm) ||
                    formatDate(entry.timestamp).includes(searchTerm) ||
                    formatTime(entry.timestamp).includes(searchTerm)
                );
            });
        }

        // Apply filters
        const filterClip = document.getElementById('filter-clip').value;
        const filterMode = document.getElementById('filter-mode').value;
        
        if (filterClip) {
            entries = entries.filter(e => e.clipCondition === filterClip);
        }
        if (filterMode) {
            entries = entries.filter(e => e.mode === filterMode);
        }

        // Store filtered entries for export
        this.filteredEntries = entries;

        // Render table
        const tbody = document.getElementById('logbook-tbody');
        const emptyState = document.getElementById('empty-logbook');
        
        if (entries.length === 0) {
            tbody.innerHTML = '';
            emptyState.classList.remove('hidden');
        } else {
            emptyState.classList.add('hidden');
            tbody.innerHTML = entries.map(entry => this.createLogbookRow(entry)).join('');
            
            // Add delete handlers
            tbody.querySelectorAll('.btn-delete').forEach(btn => {
                btn.addEventListener('click', () => {
                    const id = btn.dataset.id;
                    this.deleteEntry(id);
                });
            });
        }
    }

    createLogbookRow(entry) {
        const statusClass = entry.validationStatus;
        const statusColor = this.validation.getStatusColor(entry.validationStatus);
        const gpsText = entry.gps ? this.gps.formatCoordinates(entry.gps) : 'N/A';
        
        return `
            <tr>
                <td>${formatDate(entry.timestamp)}</td>
                <td>${formatTime(entry.timestamp)}</td>
                <td>${entry.toeLoad}</td>
                <td>${entry.clipCondition}</td>
                <td>${entry.mode}</td>
                <td class="gps-cell">${gpsText}</td>
                <td class="notes-cell">${escapeHTML(entry.notes)}</td>
                <td><span class="status-badge" style="background-color: ${statusColor}">${entry.validationStatus}</span></td>
                <td><button class="btn-delete" data-id="${entry.id}">Delete</button></td>
            </tr>
        `;
    }

    deleteEntry(id) {
        if (confirm('Are you sure you want to delete this entry?')) {
            this.storage.deleteEntry(id);
            this.renderLogbook();
            showToast('Entry deleted', 'info');
        }
    }

    sortLogbook(column) {
        if (this.sortColumn === column) {
            this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
        } else {
            this.sortColumn = column;
            this.sortDirection = 'asc';
        }

        let entries = this.filteredEntries.length > 0 ? this.filteredEntries : this.storage.getAllEntries();
        
        entries.sort((a, b) => {
            let aVal, bVal;
            
            if (column === 'date' || column === 'time') {
                aVal = a.timestamp;
                bVal = b.timestamp;
            } else {
                aVal = a[column];
                bVal = b[column];
            }

            if (typeof aVal === 'string') {
                aVal = aVal.toLowerCase();
                bVal = bVal.toLowerCase();
            }

            if (this.sortDirection === 'asc') {
                return aVal > bVal ? 1 : -1;
            } else {
                return aVal < bVal ? 1 : -1;
            }
        });

        this.filteredEntries = entries;
        this.renderLogbook();
    }

    clearFilters() {
        document.getElementById('search-input').value = '';
        document.getElementById('filter-clip').value = '';
        document.getElementById('filter-mode').value = '';
        this.filteredEntries = [];
        this.renderLogbook();
    }

    exportCSV() {
        try {
            const entries = this.filteredEntries.length > 0 ? this.filteredEntries : this.storage.getAllEntries();
            if (entries.length === 0) {
                showToast('No entries to export', 'error');
                return;
            }
            this.export.exportToCSV(entries);
            showToast('CSV exported successfully', 'success');
        } catch (e) {
            showToast(e.message, 'error');
        }
    }

    exportPDF() {
        try {
            const entries = this.filteredEntries.length > 0 ? this.filteredEntries : this.storage.getAllEntries();
            if (entries.length === 0) {
                showToast('No entries to export', 'error');
                return;
            }
            this.export.exportToPDF(entries);
            showToast('PDF exported successfully', 'success');
        } catch (e) {
            showToast(e.message, 'error');
        }
    }

    // Dynamic View
    initDynamic() {
        const fileInput = document.getElementById('csv-upload');
        fileInput.addEventListener('change', (e) => {
            this.handleCSVUpload(e.target.files[0]);
        });
    }

    async handleCSVUpload(file) {
        if (!file) return;

        const errorDiv = document.getElementById('csv-error');
        const contentDiv = document.getElementById('dynamic-content');
        
        errorDiv.classList.add('hidden');
        contentDiv.classList.add('hidden');

        try {
            const text = await file.text();
            const parsed = parseCSV(text);
            const validation = validateDynamicCSV(parsed);

            if (!validation.valid) {
                errorDiv.textContent = validation.errors.join('; ');
                errorDiv.classList.remove('hidden');
                return;
            }

            // Store and render data
            this.dynamicData = validation.data;
            this.renderDynamicChart();
            contentDiv.classList.remove('hidden');
            showToast('CSV loaded successfully', 'success');
        } catch (e) {
            errorDiv.textContent = 'Failed to parse CSV: ' + e.message;
            errorDiv.classList.remove('hidden');
        }
    }

    renderDynamicChart() {
        if (!this.dynamicData) return;

        // Calculate stats
        const stats = this.chart.calculateStats(this.dynamicData);
        document.getElementById('stat-max').textContent = `${stats.max} kg`;
        document.getElementById('stat-min').textContent = `${stats.min} kg`;
        document.getElementById('stat-avg').textContent = `${stats.average} kg`;

        // Render chart
        const canvas = document.getElementById('dynamic-chart');
        this.chart.initialize(canvas);
        this.chart.renderTimeSeriesChart(this.dynamicData);
    }

    // Report View
    initReport() {
        document.getElementById('generate-report').addEventListener('click', () => {
            this.generateReport();
        });

        document.getElementById('export-report-pdf').addEventListener('click', () => {
            this.exportReportPDF();
        });
    }

    generateReport() {
        const today = new Date();
        const entries = this.storage.getEntriesByDate(today);

        const reportContent = document.getElementById('report-content');
        const reportEmpty = document.getElementById('report-empty');

        if (entries.length === 0) {
            reportContent.classList.add('hidden');
            reportEmpty.classList.remove('hidden');
            return;
        }

        reportEmpty.classList.add('hidden');
        reportContent.classList.remove('hidden');

        // Calculate statistics
        const total = entries.length;
        const optimal = entries.filter(e => e.validationStatus === 'optimal').length;
        const low = entries.filter(e => e.validationStatus === 'low').length;
        const critical = entries.filter(e => e.validationStatus === 'critical').length;
        const avgLoad = entries.reduce((sum, e) => sum + e.toeLoad, 0) / total;

        // Update display
        document.getElementById('report-date').textContent = today.toLocaleDateString();
        document.getElementById('report-total').textContent = total;
        document.getElementById('report-optimal').textContent = optimal;
        document.getElementById('report-low').textContent = low;
        document.getElementById('report-critical').textContent = critical;
        document.getElementById('report-average').textContent = `${avgLoad.toFixed(2)} kg`;

        this.currentReport = {
            date: today.toLocaleDateString(),
            totalEntries: total,
            optimalCount: optimal,
            lowCount: low,
            criticalCount: critical,
            averageToeLoad: avgLoad,
            dynamicChart: null
        };
    }

    exportReportPDF() {
        if (!this.currentReport) {
            showToast('Please generate a report first', 'error');
            return;
        }

        try {
            this.export.generateReportPDF(this.currentReport);
            showToast('Report PDF exported successfully', 'success');
        } catch (e) {
            showToast(e.message, 'error');
        }
    }

    // Theme
    initThemeToggle() {
        const toggle = document.getElementById('theme-toggle');
        toggle.addEventListener('click', () => {
            const currentTheme = this.storage.getTheme();
            const newTheme = currentTheme === 'light' ? 'dark' : 'light';
            this.applyTheme(newTheme);
            this.storage.saveTheme(newTheme);
        });
    }

    applyTheme(theme) {
        document.body.className = `${theme}-theme`;
        const icon = document.querySelector('.theme-icon');
        icon.textContent = theme === 'light' ? '🌙' : '☀️';
    }

    // Service Worker
    registerServiceWorker() {
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('/sw.js')
                .then(() => console.log('Service Worker registered'))
                .catch(err => console.log('Service Worker registration failed:', err));
        }
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.app = new ToeLoadApp();
});

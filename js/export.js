// ExportService - Handles CSV and PDF exports
export class ExportService {
    constructor() {
        this.appName = 'ToeLoad Tracker';
    }

    /**
     * Export entries to CSV
     * @param {Array} entries - Array of measurement entries
     * @param {string} filename - Optional filename
     */
    exportToCSV(entries, filename = null) {
        if (!entries || entries.length === 0) {
            throw new Error('No entries to export');
        }

        try {
            // CSV headers
            const headers = ['Date', 'Time', 'Toe Load (kg)', 'Clip Condition', 'Mode', 'GPS', 'Notes', 'Status'];
            
            // Convert entries to CSV rows
            const rows = entries.map(entry => {
                const date = new Date(entry.timestamp);
                const gps = entry.gps ? 
                    `"${entry.gps.latitude.toFixed(6)}, ${entry.gps.longitude.toFixed(6)}"` : 
                    'N/A';
                const notes = entry.notes ? `"${entry.notes.replace(/"/g, '""')}"` : '';
                
                return [
                    date.toLocaleDateString(),
                    date.toLocaleTimeString(),
                    entry.toeLoad,
                    entry.clipCondition,
                    entry.mode,
                    gps,
                    notes,
                    entry.validationStatus
                ].join(',');
            });

            // Combine headers and rows
            const csv = [headers.join(','), ...rows].join('\n');

            // Create blob and download
            const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
            const link = document.createElement('a');
            const url = URL.createObjectURL(blob);
            
            link.setAttribute('href', url);
            link.setAttribute('download', filename || this._generateFilename('csv'));
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            return true;
        } catch (e) {
            console.error('CSV export failed:', e);
            throw new Error('Failed to generate CSV: ' + e.message);
        }
    }

    /**
     * Export entries to PDF
     * @param {Array} entries - Array of measurement entries
     * @param {string} filename - Optional filename
     */
    exportToPDF(entries, filename = null) {
        if (!entries || entries.length === 0) {
            throw new Error('No entries to export');
        }

        try {
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF();

            // Add title
            doc.setFontSize(18);
            doc.text(this.appName, 14, 20);
            doc.setFontSize(12);
            doc.text('Measurement Log Export', 14, 28);
            doc.setFontSize(10);
            doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 35);

            // Prepare table data
            const tableData = entries.map(entry => {
                const date = new Date(entry.timestamp);
                const gps = entry.gps ? 
                    `${entry.gps.latitude.toFixed(4)}, ${entry.gps.longitude.toFixed(4)}` : 
                    'N/A';
                
                return [
                    date.toLocaleDateString(),
                    date.toLocaleTimeString(),
                    entry.toeLoad,
                    entry.clipCondition,
                    entry.mode,
                    gps,
                    entry.notes || '',
                    entry.validationStatus
                ];
            });

            // Add table
            doc.autoTable({
                head: [['Date', 'Time', 'Toe Load', 'Clip', 'Mode', 'GPS', 'Notes', 'Status']],
                body: tableData,
                startY: 40,
                styles: { fontSize: 8 },
                headStyles: { fillColor: [26, 77, 143] }, // Signal Blue
                columnStyles: {
                    6: { cellWidth: 30 } // Notes column wider
                }
            });

            // Save PDF
            doc.save(filename || this._generateFilename('pdf'));
            return true;
        } catch (e) {
            console.error('PDF export failed:', e);
            throw new Error('Failed to generate PDF: ' + e.message);
        }
    }

    /**
     * Generate report PDF
     * @param {Object} report - Daily report object
     */
    generateReportPDF(report) {
        try {
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF();

            // Title
            doc.setFontSize(20);
            doc.text(this.appName, 14, 20);
            doc.setFontSize(16);
            doc.text('Daily Report', 14, 30);
            doc.setFontSize(12);
            doc.text(`Date: ${report.date}`, 14, 40);

            // Statistics
            doc.setFontSize(14);
            doc.text('Summary Statistics', 14, 55);
            doc.setFontSize(11);
            
            const stats = [
                `Total Entries: ${report.totalEntries}`,
                `Optimal (1500-2000 kg): ${report.optimalCount}`,
                `Low (800-1499 kg): ${report.lowCount}`,
                `Critical (0-799 kg): ${report.criticalCount}`,
                `Average Toe Load: ${report.averageToeLoad.toFixed(2)} kg`
            ];

            let yPos = 65;
            stats.forEach(stat => {
                doc.text(stat, 20, yPos);
                yPos += 8;
            });

            // Add chart if available
            if (report.dynamicChart) {
                doc.addPage();
                doc.setFontSize(14);
                doc.text('Dynamic Measurements Chart', 14, 20);
                doc.addImage(report.dynamicChart, 'PNG', 14, 30, 180, 100);
            }

            // Save
            doc.save(`toeload-report-${report.date}.pdf`);
            return true;
        } catch (e) {
            console.error('Report PDF generation failed:', e);
            throw new Error('Failed to generate report PDF: ' + e.message);
        }
    }

    /**
     * Generate filename with current date
     * @param {string} extension - File extension
     * @returns {string} Filename
     */
    _generateFilename(extension) {
        const date = new Date();
        const dateStr = date.toISOString().split('T')[0];
        return `toeload-export-${dateStr}.${extension}`;
    }
}

/* ============================================================
   LaundryFlow — pricing.js
   Perhitungan estimasi harga & render tabel harga simulasi
   ============================================================ */
(function (window) {
    'use strict';

    /**
     * Hitung estimasi total = harga layanan × berat.
     * Mengembalikan 0 jika layanan tidak valid atau berat ≤ 0.
     */
    function calculatePrice(serviceId, weight) {
        const service = window.LFServices.getById(serviceId);
        const w = parseFloat(weight) || 0;
        if (!service || w <= 0) return 0;
        return Math.round(service.price * w);
    }

    function renderTable() {
        const tbody = document.getElementById('pricing-table-body');
        if (!tbody) return;

        const services = window.LFServices.getAll();
        const E = window.LFUtils.escapeHtml;

        tbody.innerHTML = services.map(s => (
            '<tr>' +
                '<td data-label="Layanan">' + E(s.name) + '</td>' +
                '<td data-label="Satuan">' + E(s.unit) + '</td>' +
                '<td data-label="Harga Simulasi">' +
                    window.LFUtils.formatCurrency(s.price) +
                '</td>' +
                '<td data-label="Keterangan">' + E(s.desc) + '</td>' +
            '</tr>'
        )).join('');
    }

    window.LFPricing = { calculatePrice, renderTable };
})(window);
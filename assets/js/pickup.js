/* ============================================================
   LaundryFlow — pickup.js
   Simulasi pencarian pesanan berdasarkan nomor antrean
   ============================================================ */
(function (window) {
    'use strict';

    function search(queueNumber) {
        const q = String(queueNumber || '').trim().toUpperCase();
        if (!q) return null;
        const orders = window.LFStorage.get(window.LFStorage.KEYS.ORDERS, []);
        return orders.find(o =>
            String(o.queueNumber || '').toUpperCase() === q
        ) || null;
    }

    function renderResult(order, searched) {
        const el = document.getElementById('pickup-result');
        if (!el) return;

        const E = window.LFUtils.escapeHtml;

        if (!searched) {
            el.innerHTML = '<p class="empty-state">Belum ada pencarian.</p>';
            return;
        }

        if (!order) {
            el.innerHTML =
                '<p class="empty-state">Tidak ditemukan pesanan dengan nomor antrean ' +
                    '<strong>' + E(searched) + '</strong>.' +
                '</p>' +
                '<p class="form-note">' +
                    'HANYA CONTOH / SIMULASI DEMO. Tidak ada konfirmasi pengambilan nyata.' +
                '</p>';
            return;
        }

        el.innerHTML =
            '<div class="order-row">' +
                '<span class="order-row-queue">' + E(order.queueNumber) + '</span>' +
                '<div class="order-row-main">' +
                    '<span class="order-row-name">' + E(order.customerName) + '</span>' +
                    '<span class="order-row-meta">' +
                        E(order.serviceName) + ' • ' +
                        window.LFUtils.formatNumber(order.weight) + ' ' + E(order.serviceUnit) +
                        ' • ' + window.LFUtils.formatDate(order.orderDate) +
                    '</span>' +
                '</div>' +
                '<span class="order-row-price">' +
                    window.LFUtils.formatCurrency(order.totalPrice) +
                '</span>' +
            '</div>' +
            '<p class="form-note">' +
                'HANYA CONTOH / SIMULASI DEMO. Data di atas ditampilkan untuk pratinjau. ' +
                'Sistem ini tidak mengonfirmasi bahwa cucian sudah benar-benar diambil.' +
            '</p>';
    }

    function init() {
        const form = document.getElementById('pickup-form');
        const input = document.getElementById('pickup-queue-input');
        if (!form || !input) return;

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const q = input.value.trim();
            if (!q) {
                renderResult(null, '');
                return;
            }
            const found = search(q);
            renderResult(found, q);
        });
    }

    window.LFPickup = { search, renderResult, init };
})(window);
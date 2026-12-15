/* ============================================================
   LaundryFlow — customers.js
   Agregasi pelanggan dari pesanan (tanpa storage terpisah)
   ============================================================ */
(function (window) {
    'use strict';

    /**
     * Mengagregasi pelanggan berdasarkan nomor telepon (fallback nama)
     * dari daftar order yang tersimpan. Hasil diurutkan berdasarkan
     * jumlah pesanan terbanyak.
     */
    function aggregate() {
        const orders = window.LFStorage.get(window.LFStorage.KEYS.ORDERS, []);
        const map = new Map();

        orders.forEach(o => {
            const key = String(o.customerPhone || o.customerName || '')
                .trim().toLowerCase();
            if (!key) return;

            if (!map.has(key)) {
                map.set(key, {
                    name: o.customerName || '-',
                    phone: o.customerPhone || '-',
                    orderCount: 0,
                    totalSpent: 0,
                    lastOrderDate: o.orderDate || ''
                });
            }
            const c = map.get(key);
            c.orderCount += 1;
            c.totalSpent += Number(o.totalPrice) || 0;
            if (o.orderDate && o.orderDate > c.lastOrderDate) {
                c.lastOrderDate = o.orderDate;
            }
        });

        return Array.from(map.values()).sort((a, b) => b.orderCount - a.orderCount);
    }

    function renderList() {
        const list = document.getElementById('customers-list');
        if (!list) return;

        const customers = aggregate();
        if (!customers.length) {
            list.innerHTML = '<p class="empty-state">Belum ada data pelanggan.</p>';
            return;
        }

        const E = window.LFUtils.escapeHtml;

        list.innerHTML = customers.map(c => {
            const initials = String(c.name).trim().split(/\s+/)
                .slice(0, 2)
                .map(w => w.charAt(0))
                .join('')
                .toUpperCase() || '?';

            return (
                '<div class="customer-row">' +
                    '<div class="customer-avatar">' + E(initials) + '</div>' +
                    '<div class="customer-main">' +
                        '<span class="customer-name">' + E(c.name) + '</span>' +
                        '<span class="customer-phone">' + E(c.phone) + '</span>' +
                    '</div>' +
                    '<span class="customer-meta">' +
                        c.orderCount + 'x • ' + window.LFUtils.formatCurrency(c.totalSpent) +
                    '</span>' +
                '</div>'
            );
        }).join('');
    }

    window.LFCustomers = { aggregate, renderList };
})(window);
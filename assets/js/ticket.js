/* ============================================================
   LaundryFlow — ticket.js
   Pratinjau Tiket Pelanggan & Label Internal Laundry
   ============================================================ */
(function (window) {
    'use strict';

    function getOrders() {
        return window.LFStorage.get(window.LFStorage.KEYS.ORDERS, []);
    }

    function findOrder(id) {
        return getOrders().find(o => o.id === id) || null;
    }

    function renderSelect() {
        const select = document.getElementById('ticket-order-select');
        if (!select) return;

        const orders = getOrders();
        const E = window.LFUtils.escapeHtml;
        const current = select.value;

        if (!orders.length) {
            select.innerHTML = '<option value="">— Belum ada pesanan —</option>';
            renderPreview('');
            return;
        }

        const sorted = orders.slice().sort(
            (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
        );

        select.innerHTML = '<option value="">— Pilih pesanan —</option>' +
            sorted.map(o => (
                '<option value="' + E(o.id) + '">' +
                    E(o.queueNumber) + ' — ' + E(o.customerName) +
                '</option>'
            )).join('');

        // Pertahankan pilihan bila masih ada; jika tidak, auto-pilih terbaru
        const stillExists = sorted.some(o => o.id === current);
        select.value = stillExists ? current : sorted[0].id;

        renderPreview(select.value);
    }

    function renderCustomerTicket(order) {
        const E = window.LFUtils.escapeHtml;
        return (
            '<div class="ticket-customer">' +
                '<div class="ticket-customer-header">' +
                    '<div class="ticket-brand">' +
                        '<img src="assets/img/logo.png" alt="LaundryFlow">' +
                        '<span class="ticket-brand-name">LaundryFlow</span>' +
                    '</div>' +
                    '<span class="ticket-type-label">Tiket Pelanggan</span>' +
                '</div>' +
                '<div class="ticket-customer-queue">' +
                    '<span class="ticket-customer-queue-label">Nomor Antrean</span>' +
                    '<div class="ticket-customer-queue-number">' + E(order.queueNumber) + '</div>' +
                '</div>' +
                '<div class="ticket-customer-body">' +
                    '<div class="ticket-field">' +
                        '<span class="ticket-field-label">Nama</span>' +
                        '<span class="ticket-field-value">' + E(order.customerName) + '</span>' +
                    '</div>' +
                    '<div class="ticket-field">' +
                        '<span class="ticket-field-label">WhatsApp</span>' +
                        '<span class="ticket-field-value">' + E(order.customerPhone) + '</span>' +
                    '</div>' +
                    '<div class="ticket-field">' +
                        '<span class="ticket-field-label">Layanan</span>' +
                        '<span class="ticket-field-value">' + E(order.serviceName) + '</span>' +
                    '</div>' +
                    '<div class="ticket-field">' +
                        '<span class="ticket-field-label">Berat</span>' +
                        '<span class="ticket-field-value">' +
                            window.LFUtils.formatNumber(order.weight) + ' ' + E(order.serviceUnit) +
                        '</span>' +
                    '</div>' +
                    '<div class="ticket-field">' +
                        '<span class="ticket-field-label">Tgl Terima</span>' +
                        '<span class="ticket-field-value">' +
                            window.LFUtils.formatDate(order.orderDate) +
                        '</span>' +
                    '</div>' +
                '</div>' +
                '<div class="ticket-customer-price">' +
                    '<span class="ticket-customer-price-label">Estimasi Harga</span>' +
                    '<span class="ticket-customer-price-value">' +
                        window.LFUtils.formatCurrency(order.totalPrice) +
                    '</span>' +
                '</div>' +
                '<div class="ticket-customer-note">' +
                    '<strong>Penting:</strong> Bawa tiket ini saat pengambilan cucian. ' +
                    'Nomor antrean wajib sama dengan label internal laundry.' +
                '</div>' +
            '</div>'
        );
    }

    function renderInternalLabel(order) {
        const E = window.LFUtils.escapeHtml;
        return (
            '<div class="label-internal">' +
                '<div class="label-header">' +
                    '<div class="label-brand">' +
                        '<img src="assets/img/logo.png" alt="LaundryFlow">' +
                        '<span>LaundryFlow</span>' +
                    '</div>' +
                    '<span class="label-type-tag">Label Internal</span>' +
                '</div>' +
                '<div class="label-queue">' +
                    '<div class="label-queue-number">' + E(order.queueNumber) + '</div>' +
                '</div>' +
                '<div class="label-body">' +
                    '<div class="label-field">' +
                        '<span class="label-field-label">Nama</span>' +
                        '<span class="label-field-value">' + E(order.customerName) + '</span>' +
                    '</div>' +
                    '<div class="label-field">' +
                        '<span class="label-field-label">Layanan</span>' +
                        '<span class="label-field-value">' + E(order.serviceName) + '</span>' +
                    '</div>' +
                    '<div class="label-field">' +
                        '<span class="label-field-label">Berat</span>' +
                        '<span class="label-field-value">' +
                            window.LFUtils.formatNumber(order.weight) + ' ' + E(order.serviceUnit) +
                        '</span>' +
                    '</div>' +
                '</div>' +
                '<div class="label-footer">Cocokkan dengan tiket pelanggan</div>' +
            '</div>'
        );
    }

    function renderPreview(orderId) {
        const ticketEl = document.getElementById('ticket-preview');
        const labelEl = document.getElementById('label-preview');
        if (!ticketEl || !labelEl) return;

        if (!orderId) {
            ticketEl.innerHTML = '<p class="empty-state">Pilih pesanan untuk melihat pratinjau tiket.</p>';
            labelEl.innerHTML = '<p class="empty-state">Pilih pesanan untuk melihat pratinjau label.</p>';
            return;
        }

        const order = findOrder(orderId);
        if (!order) {
            ticketEl.innerHTML = '<p class="empty-state">Pesanan tidak ditemukan.</p>';
            labelEl.innerHTML = '<p class="empty-state">Pesanan tidak ditemukan.</p>';
            return;
        }

        ticketEl.innerHTML = renderCustomerTicket(order);
        labelEl.innerHTML = renderInternalLabel(order);
    }

    function init() {
        const select = document.getElementById('ticket-order-select');
        if (!select) return;

        renderSelect();
        select.addEventListener('change', () => renderPreview(select.value));
    }

    window.LFTicket = { renderSelect, renderPreview, init };
})(window);
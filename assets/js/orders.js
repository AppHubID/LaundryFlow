/* ============================================================
   LaundryFlow — orders.js
   Form pencatatan pesanan + daftar pesanan demo
   ============================================================ */
(function (window) {
    'use strict';

    function getOrders() {
        return window.LFStorage.get(window.LFStorage.KEYS.ORDERS, []);
    }

    function saveOrders(orders) {
        window.LFStorage.set(window.LFStorage.KEYS.ORDERS, orders);
    }

    /**
     * Buat pesanan baru lengkap dengan nomor antrean otomatis.
     * Mengembalikan objek order yang baru dibuat.
     */
    function createOrder(data) {
        const orders = getOrders();
        const queueNumber = window.LFQueue.generateNext();
        const service = window.LFServices.getById(data.serviceId);
        const weight = parseFloat(data.weight) || 0;
        const totalPrice = service ? Math.round(service.price * weight) : 0;

        const order = {
            id: window.LFUtils.uid(),
            queueNumber: queueNumber,
            customerName: String(data.customerName || '').trim(),
            customerPhone: String(data.customerPhone || '').trim(),
            serviceId: data.serviceId,
            serviceName: service ? service.name : '-',
            serviceUnit: service ? service.unit : '-',
            pricePerUnit: service ? service.price : 0,
            weight: weight,
            totalPrice: totalPrice,
            orderDate: data.orderDate || window.LFUtils.todayISO(),
            notes: String(data.notes || '').trim(),
            createdAt: new Date().toISOString()
        };

        orders.push(order);
        saveOrders(orders);
        return order;
    }

    function deleteOrder(id) {
        const orders = getOrders().filter(o => o.id !== id);
        saveOrders(orders);
    }

    function renderList() {
        const list = document.getElementById('orders-list');
        if (!list) return;

        const orders = getOrders();
        if (!orders.length) {
            list.innerHTML = '<p class="empty-state">Belum ada pesanan.</p>';
            return;
        }

        const E = window.LFUtils.escapeHtml;
        const sorted = orders.slice().sort(
            (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
        );

        list.innerHTML = sorted.map(o => (
            '<div class="order-row" data-id="' + E(o.id) + '">' +
                '<span class="order-row-queue">' + E(o.queueNumber) + '</span>' +
                '<div class="order-row-main">' +
                    '<span class="order-row-name">' + E(o.customerName) + '</span>' +
                    '<span class="order-row-meta">' +
                        E(o.serviceName) + ' • ' +
                        window.LFUtils.formatNumber(o.weight) + ' ' + E(o.serviceUnit) + ' • ' +
                        window.LFUtils.formatDate(o.orderDate) +
                    '</span>' +
                '</div>' +
                '<span class="order-row-price">' +
                    window.LFUtils.formatCurrency(o.totalPrice) +
                '</span>' +
                '<div class="order-row-actions">' +
                    '<button type="button" class="icon-btn" data-action="delete" ' +
                        'data-id="' + E(o.id) + '" aria-label="Hapus pesanan">' +
                        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
                        'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ' +
                        'aria-hidden="true">' +
                        '<polyline points="3 6 5 6 21 6"></polyline>' +
                        '<path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path>' +
                        '<path d="M10 11v6"></path><path d="M14 11v6"></path>' +
                        '</svg>' +
                    '</button>' +
                '</div>' +
            '</div>'
        )).join('');
    }

    function validateForm(form) {
        if (!form.customerName.value.trim()) {
            window.LFUtils.toast('Nama pelanggan wajib diisi.', 'error');
            form.customerName.focus();
            return false;
        }
        if (!form.customerPhone.value.trim()) {
            window.LFUtils.toast('Nomor WhatsApp wajib diisi.', 'error');
            form.customerPhone.focus();
            return false;
        }
        if (!form.serviceId.value) {
            window.LFUtils.toast('Jenis layanan wajib dipilih.', 'error');
            form.serviceId.focus();
            return false;
        }
        const w = parseFloat(form.weight.value);
        if (!w || w <= 0) {
            window.LFUtils.toast('Berat pakaian harus lebih dari 0.', 'error');
            form.weight.focus();
            return false;
        }
        if (!form.orderDate.value) {
            window.LFUtils.toast('Tanggal penerimaan wajib diisi.', 'error');
            form.orderDate.focus();
            return false;
        }
        return true;
    }

    function init() {
        const form = document.getElementById('order-form');
        if (!form) return;

        // Isi dropdown layanan
        window.LFServices.renderSelect(document.getElementById('service-select'));

        // Set tanggal default = hari ini
        const dateInput = document.getElementById('order-date');
        if (dateInput && !dateInput.value) {
            dateInput.value = window.LFUtils.todayISO();
        }

        // Perbarui estimasi harga setiap input berubah
        function updateEstimate() {
            const serviceId = form.serviceId.value;
            const weight = form.weight.value;
            const price = window.LFPricing.calculatePrice(serviceId, weight);
            const display = document.getElementById('estimated-price-value');
            if (display) display.textContent = window.LFUtils.formatCurrency(price);
        }

        form.addEventListener('input', updateEstimate);
        form.addEventListener('change', updateEstimate);
        updateEstimate();

        // Submit
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            if (!validateForm(form)) return;
            try {
                createOrder({
                    customerName: form.customerName.value,
                    customerPhone: form.customerPhone.value,
                    serviceId: form.serviceId.value,
                    weight: form.weight.value,
                    orderDate: form.orderDate.value,
                    notes: form.notes.value
                });
                form.reset();
                if (dateInput) dateInput.value = window.LFUtils.todayISO();
                updateEstimate();
                window.dispatchEvent(new CustomEvent('lf:data-changed'));
                window.LFUtils.toast('Pesanan demo tersimpan.');
            } catch (err) {
                console.error(err);
                window.LFUtils.toast('Gagal menyimpan pesanan.', 'error');
            }
        });

        // Reset → perbaiki tanggal & estimasi
        form.addEventListener('reset', () => {
            setTimeout(() => {
                if (dateInput) dateInput.value = window.LFUtils.todayISO();
                updateEstimate();
            }, 0);
        });

        // Event delegation untuk tombol hapus
        const list = document.getElementById('orders-list');
        if (list) {
            list.addEventListener('click', (e) => {
                const btn = e.target.closest('button[data-action="delete"]');
                if (!btn) return;
                const id = btn.getAttribute('data-id');
                if (!id) return;
                if (window.confirm('Hapus pesanan demo ini?')) {
                    deleteOrder(id);
                    window.dispatchEvent(new CustomEvent('lf:data-changed'));
                    window.LFUtils.toast('Pesanan dihapus.');
                }
            });
        }
    }

    window.LFOrders = { getOrders, createOrder, deleteOrder, renderList, init };
})(window);
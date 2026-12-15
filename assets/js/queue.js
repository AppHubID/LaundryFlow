/* ============================================================
   LaundryFlow — queue.js
   Penomoran antrean otomatis (LF-XXXX) — unik per pesanan
   ============================================================ */
(function (window) {
    'use strict';

    const PREFIX = 'LF-';
    const PAD = 4;

    function getCounter() {
        return Number(window.LFStorage.get(window.LFStorage.KEYS.QUEUE_COUNTER, 0)) || 0;
    }

    function setCounter(n) {
        window.LFStorage.set(window.LFStorage.KEYS.QUEUE_COUNTER, n);
    }

    function format(n) {
        return PREFIX + String(n).padStart(PAD, '0');
    }

    /**
     * Mengintip nomor antrean berikutnya tanpa mengubah counter.
     * Nilai = max(counter tersimpan, nomor antrean tertinggi di order) + 1
     * sehingga tidak akan pernah bertabrakan meski counter korup.
     */
    function peekNext() {
        const orders = window.LFStorage.get(window.LFStorage.KEYS.ORDERS, []);
        let maxExisting = 0;
        orders.forEach(o => {
            if (o && typeof o.queueNumber === 'string' && o.queueNumber.indexOf(PREFIX) === 0) {
                const n = parseInt(o.queueNumber.slice(PREFIX.length), 10);
                if (!isNaN(n) && n > maxExisting) maxExisting = n;
            }
        });
        const counter = getCounter();
        return Math.max(maxExisting, counter) + 1;
    }

    /** Menghasilkan nomor antrean berikutnya & menaikkan counter. */
    function generateNext() {
        const next = peekNext();
        setCounter(next);
        return format(next);
    }

    function renderNextDisplay() {
        const el = document.getElementById('next-queue-number');
        if (!el) return;
        el.textContent = format(peekNext());
    }

    function renderList() {
        const list = document.getElementById('queue-list');
        if (!list) return;

        const orders = window.LFStorage.get(window.LFStorage.KEYS.ORDERS, []);
        if (!orders.length) {
            list.innerHTML = '<p class="empty-state">Belum ada antrean.</p>';
            return;
        }

        const E = window.LFUtils.escapeHtml;
        const sorted = orders.slice().sort(
            (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
        );

        list.innerHTML = sorted.map(o => (
            '<div class="queue-row">' +
                '<span class="queue-row-number">' + E(o.queueNumber) + '</span>' +
                '<span class="queue-row-main">' + E(o.customerName) +
                    ' • ' + E(o.serviceName) +
                    ' • ' + window.LFUtils.formatDate(o.orderDate) +
                '</span>' +
            '</div>'
        )).join('');
    }

    function init() {
        const btn = document.getElementById('generate-queue-btn');
        if (btn) {
            btn.addEventListener('click', () => {
                const next = format(peekNext());
                window.LFUtils.toast(
                    'Nomor antrean berikutnya: ' + next + ' — otomatis dibuat saat pesanan baru dicatat.'
                );
                renderNextDisplay();
            });
        }
        renderNextDisplay();
        renderList();
    }

    window.LFQueue = {
        peekNext,
        generateNext,
        renderNextDisplay,
        renderList,
        format,
        init
    };
})(window);
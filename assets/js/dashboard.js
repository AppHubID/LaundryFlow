/* ============================================================
   LaundryFlow — dashboard.js
   Ringkasan statistik, statistik layanan, pesanan terbaru, grafik
   ============================================================ */
(function (window) {
    'use strict';

    let chartInstance = null;

    function computeStats() {
        const orders = window.LFStorage.get(window.LFStorage.KEYS.ORDERS, []);
        return {
            totalOrders: orders.length,
            totalWeight: orders.reduce((s, o) => s + (Number(o.weight) || 0), 0),
            totalRevenue: orders.reduce((s, o) => s + (Number(o.totalPrice) || 0), 0),
            pending: orders.length
        };
    }

    function renderStats() {
        const s = computeStats();
        const set = (id, txt) => {
            const el = document.getElementById(id);
            if (el) el.textContent = txt;
        };
        set('stat-orders', String(s.totalOrders));
        set('stat-weight', window.LFUtils.formatNumber(s.totalWeight));
        set('stat-revenue', window.LFUtils.formatCurrency(s.totalRevenue));
        set('stat-pending', String(s.pending));
    }

    function renderServiceStats() {
        const el = document.getElementById('service-stats-list');
        if (!el) return;

        const orders = window.LFStorage.get(window.LFStorage.KEYS.ORDERS, []);
        if (!orders.length) {
            el.innerHTML = '<p class="empty-state">Belum ada data layanan.</p>';
            return;
        }

        const counts = new Map();
        orders.forEach(o => {
            const key = o.serviceName || '-';
            counts.set(key, (counts.get(key) || 0) + 1);
        });
        const max = Math.max(...counts.values());
        const E = window.LFUtils.escapeHtml;

        el.innerHTML = Array.from(counts.entries())
            .sort((a, b) => b[1] - a[1])
            .map(([name, count]) => {
                const pct = Math.round((count / max) * 100);
                return (
                    '<div class="service-stat-row">' +
                        '<span class="service-stat-name">' + E(name) + '</span>' +
                        '<span class="service-stat-bar"><span style="width:' + pct + '%"></span></span>' +
                        '<span class="service-stat-count">' + count + 'x</span>' +
                    '</div>'
                );
            }).join('');
    }

    function renderRecentOrders() {
        const el = document.getElementById('recent-orders-list');
        if (!el) return;

        const orders = window.LFStorage.get(window.LFStorage.KEYS.ORDERS, []);
        if (!orders.length) {
            el.innerHTML = '<p class="empty-state">Belum ada pesanan demo.</p>';
            return;
        }

        const E = window.LFUtils.escapeHtml;
        const sorted = orders.slice()
            .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
            .slice(0, 5);

        el.innerHTML = sorted.map(o => (
            '<div class="recent-order-row">' +
                '<span class="recent-order-queue">' + E(o.queueNumber) + '</span>' +
                '<div class="recent-order-main">' +
                    '<div class="recent-order-name">' + E(o.customerName) + '</div>' +
                    '<div class="recent-order-meta">' +
                        E(o.serviceName) + ' • ' +
                        window.LFUtils.formatNumber(o.weight) + ' ' + E(o.serviceUnit) +
                    '</div>' +
                '</div>' +
                '<span class="recent-order-price">' +
                    window.LFUtils.formatCurrency(o.totalPrice) +
                '</span>' +
            '</div>'
        )).join('');
    }

    /**
     * Data grafik 7 hari terakhir: jumlah pesanan per hari berdasarkan orderDate.
     */
    function getChartData() {
        const orders = window.LFStorage.get(window.LFStorage.KEYS.ORDERS, []);
        const days = [];
        const today = new Date();

        for (let i = 6; i >= 0; i--) {
            const d = new Date(today);
            d.setDate(today.getDate() - i);
            const key = d.getFullYear() + '-' +
                        String(d.getMonth() + 1).padStart(2, '0') + '-' +
                        String(d.getDate()).padStart(2, '0');
            days.push({
                key: key,
                label: d.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric' }),
                count: 0
            });
        }

        orders.forEach(o => {
            if (!o.orderDate) return;
            const day = days.find(d => d.key === o.orderDate);
            if (day) day.count += 1;
        });

        return {
            labels: days.map(d => d.label),
            values: days.map(d => d.count)
        };
    }

    function renderChart() {
        const canvas = document.getElementById('dashboard-chart');
        if (!canvas) return;
        if (!window.Chart) return; // Chart.js belum / gagal dimuat

        const wrap = canvas.parentElement;
        if (wrap && !wrap.style.height) wrap.style.height = '260px';

        if (chartInstance) {
            try { chartInstance.destroy(); } catch (e) {}
            chartInstance = null;
        }

        const data = getChartData();

        chartInstance = new window.Chart(canvas, {
            type: 'bar',
            data: {
                labels: data.labels,
                datasets: [{
                    label: 'Jumlah Pesanan',
                    data: data.values,
                    backgroundColor: 'rgba(18, 179, 199, 0.72)',
                    borderColor: '#0e9aac',
                    borderWidth: 1,
                    borderRadius: 6,
                    borderSkipped: false,
                    maxBarThickness: 36
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: '#0a1f44',
                        padding: 10,
                        titleFont: { size: 12, weight: '600' },
                        bodyFont: { size: 12 }
                    }
                },
                scales: {
                    x: {
                        grid: { display: false },
                        ticks: { color: '#5a6b85', font: { size: 11 } }
                    },
                    y: {
                        beginAtZero: true,
                        ticks: { precision: 0, color: '#5a6b85', font: { size: 11 } },
                        grid: { color: '#eef3fa' }
                    }
                }
            }
        });
    }

    function render() {
        renderStats();
        renderServiceStats();
        renderRecentOrders();
        renderChart();
    }

    function init() {
        render();
    }

    window.LFDashboard = { render, init, getChartData };
})(window);
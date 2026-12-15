/* ============================================================
   LaundryFlow — reports.js
   Laporan simulasi: statistik + ringkasan layanan + grafik
   ============================================================ */
(function (window) {
    'use strict';

    let chartInstance = null;

    function computeStats() {
        const orders = window.LFStorage.get(window.LFStorage.KEYS.ORDERS, []);
        return {
            totalOrders: orders.length,
            totalWeight: orders.reduce((s, o) => s + (Number(o.weight) || 0), 0),
            totalRevenue: orders.reduce((s, o) => s + (Number(o.totalPrice) || 0), 0)
        };
    }

    function renderStats() {
        const s = computeStats();
        const set = (id, txt) => {
            const el = document.getElementById(id);
            if (el) el.textContent = txt;
        };
        set('report-orders', String(s.totalOrders));
        set('report-weight', window.LFUtils.formatNumber(s.totalWeight));
        set('report-revenue', window.LFUtils.formatCurrency(s.totalRevenue));
    }

    function renderServiceSummary() {
        const el = document.getElementById('report-service-summary');
        if (!el) return;

        const orders = window.LFStorage.get(window.LFStorage.KEYS.ORDERS, []);
        if (!orders.length) {
            el.innerHTML = '<p class="empty-state">Belum ada data layanan.</p>';
            return;
        }

        const map = new Map();
        orders.forEach(o => {
            const key = o.serviceName || '-';
            if (!map.has(key)) map.set(key, { count: 0, weight: 0, revenue: 0 });
            const item = map.get(key);
            item.count += 1;
            item.weight += Number(o.weight) || 0;
            item.revenue += Number(o.totalPrice) || 0;
        });

        const E = window.LFUtils.escapeHtml;
        el.innerHTML = Array.from(map.entries())
            .sort((a, b) => b[1].count - a[1].count)
            .map(([name, d]) => (
                '<div class="service-stat-row">' +
                    '<span class="service-stat-name">' + E(name) + '</span>' +
                    '<span class="service-stat-count">' +
                        d.count + 'x • ' +
                        window.LFUtils.formatNumber(d.weight) + ' kg • ' +
                        window.LFUtils.formatCurrency(d.revenue) +
                    '</span>' +
                '</div>'
            )).join('');
    }

    function renderChart() {
        const canvas = document.getElementById('report-chart');
        if (!canvas) return;
        if (!window.Chart) return;

        const wrap = canvas.parentElement;
        if (wrap && !wrap.style.height) wrap.style.height = '260px';

        if (chartInstance) {
            try { chartInstance.destroy(); } catch (e) {}
            chartInstance = null;
        }

        const data = window.LFDashboard.getChartData();

        chartInstance = new window.Chart(canvas, {
            type: 'line',
            data: {
                labels: data.labels,
                datasets: [{
                    label: 'Jumlah Pesanan',
                    data: data.values,
                    borderColor: '#12b3c7',
                    backgroundColor: 'rgba(18, 179, 199, 0.15)',
                    fill: true,
                    tension: 0.35,
                    pointBackgroundColor: '#0e9aac',
                    pointRadius: 4,
                    pointHoverRadius: 6,
                    borderWidth: 2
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
        renderServiceSummary();
        renderChart();
    }

    function init() {
        render();
    }

    window.LFReports = { render, init };
})(window);
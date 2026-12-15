/* ============================================================
   LaundryFlow — app.js
   Inisialisasi aplikasi, routing hash, sidebar mobile, sinkronisasi
   ============================================================ */
(function (window) {
    'use strict';

    const VALID_PAGES = [
        'dashboard', 'orders', 'queue', 'customers', 'services',
        'pricing', 'ticket', 'pickup', 'payments', 'reports', 'settings'
    ];

    /* ---------- Navigasi hash ---------- */
    function getPageFromHash() {
        const hash = String(window.location.hash || '').replace('#', '').trim();
        return VALID_PAGES.indexOf(hash) !== -1 ? hash : 'dashboard';
    }

    function showPage(page) {
        if (VALID_PAGES.indexOf(page) === -1) page = 'dashboard';

        document.querySelectorAll('.page-section').forEach(sec => {
            sec.hidden = sec.dataset.page !== page;
        });

        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.toggle('active', item.dataset.page === page);
        });

        refreshPage(page);
        closeSidebar();
        try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { window.scrollTo(0, 0); }
    }

    function refreshPage(page) {
        const map = {
            dashboard: () => window.LFDashboard && window.LFDashboard.render(),
            orders:    () => window.LFOrders && window.LFOrders.renderList(),
            queue:     () => {
                if (window.LFQueue) {
                    window.LFQueue.renderNextDisplay();
                    window.LFQueue.renderList();
                }
            },
            customers: () => window.LFCustomers && window.LFCustomers.renderList(),
            services:  () => window.LFServices && window.LFServices.renderGrid(),
            pricing:   () => window.LFPricing && window.LFPricing.renderTable(),
            ticket:    () => window.LFTicket && window.LFTicket.renderSelect(),
            pickup:    () => {},
            payments:  () => window.LFPayments && window.LFPayments.init(),
            reports:   () => window.LFReports && window.LFReports.render(),
            settings:  () => window.LFSettings && window.LFSettings.init()
        };
        const fn = map[page];
        if (!fn) return;
        try { fn(); } catch (e) { console.warn('[LFApp] refresh fail:', page, e); }
    }

    function handleHashChange() {
        showPage(getPageFromHash());
    }

    /* ---------- Sidebar mobile ---------- */
    function openSidebar() {
        const s = document.getElementById('sidebar');
        const o = document.getElementById('sidebarOverlay');
        if (s) s.classList.add('open');
        if (o) o.classList.add('show');
    }
    function closeSidebar() {
        const s = document.getElementById('sidebar');
        const o = document.getElementById('sidebarOverlay');
        if (s) s.classList.remove('open');
        if (o) o.classList.remove('show');
    }

    function initSidebar() {
        const toggle = document.getElementById('menuToggle');
        const overlay = document.getElementById('sidebarOverlay');
        if (toggle) toggle.addEventListener('click', openSidebar);
        if (overlay) overlay.addEventListener('click', closeSidebar);
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', () => setTimeout(closeSidebar, 60));
        });
    }

    /* ---------- Chart.js loader (async via CDN) ---------- */
    function loadChartJs() {
        if (window.Chart) {
            window.dispatchEvent(new CustomEvent('lf:chart-ready'));
            return;
        }
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js';
        script.async = true;
        script.onload = () => {
            window.dispatchEvent(new CustomEvent('lf:chart-ready'));
        };
        script.onerror = () => {
            console.warn('[LaundryFlow] Chart.js gagal dimuat. Grafik tidak akan ditampilkan.');
        };
        document.head.appendChild(script);
    }

    /* ---------- Event lintas modul ---------- */
    function initDataListeners() {
        window.addEventListener('lf:data-changed', () => {
            const refreshers = [
                () => window.LFDashboard && window.LFDashboard.render(),
                () => window.LFOrders && window.LFOrders.renderList(),
                () => window.LFQueue && window.LFQueue.renderNextDisplay(),
                () => window.LFQueue && window.LFQueue.renderList(),
                () => window.LFCustomers && window.LFCustomers.renderList(),
                () => window.LFTicket && window.LFTicket.renderSelect(),
                () => window.LFReports && window.LFReports.render()
            ];
            refreshers.forEach(fn => {
                try { fn(); } catch (e) { console.warn('[LFApp] data-changed refresh fail:', e); }
            });
        });

        window.addEventListener('lf:chart-ready', () => {
            try { window.LFDashboard && window.LFDashboard.render(); } catch (e) {}
            try { window.LFReports && window.LFReports.render(); } catch (e) {}
        });
    }

    /* ---------- Bootstrapping ---------- */
    function init() {
        if (window.LFProtection) window.LFProtection.init();
        initSidebar();
        loadChartJs();

        // Init modul-modul form
        if (window.LFOrders)   window.LFOrders.init();
        if (window.LFQueue)    window.LFQueue.init();
        if (window.LFTicket)   window.LFTicket.init();
        if (window.LFPickup)   window.LFPickup.init();
        if (window.LFPayments) window.LFPayments.init();
        if (window.LFSettings) window.LFSettings.init();

        // Listener cross-module
        initDataListeners();

        // Tampilkan halaman sesuai hash (default: dashboard)
        handleHashChange();
        window.addEventListener('hashchange', handleHashChange);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    window.LFApp = { showPage, refreshPage, init };
})(window);
/* ============================================================
   LaundryFlow — storage.js
   Pembungkus LocalStorage + util umum (LFStorage & LFUtils)
   ============================================================ */
(function (window) {
    'use strict';

    const KEYS = {
        ORDERS: 'lf_orders_v1',
        SERVICES: 'lf_services_v1',
        SETTINGS: 'lf_settings_v1',
        QUEUE_COUNTER: 'lf_queue_counter_v1',
        WELCOME_SHOWN: 'lf_welcome_shown_v1'
    };

    /* ---------- LFStorage ---------- */
    const LFStorage = {
        KEYS,

        get(key, fallback) {
            try {
                const raw = window.localStorage.getItem(key);
                if (raw === null) return fallback;
                return JSON.parse(raw);
            } catch (e) {
                console.warn('[LFStorage] Gagal membaca', key, e);
                return fallback;
            }
        },

        set(key, value) {
            try {
                window.localStorage.setItem(key, JSON.stringify(value));
                return true;
            } catch (e) {
                console.warn('[LFStorage] Gagal menyimpan', key, e);
                return false;
            }
        },

        remove(key) {
            try {
                window.localStorage.removeItem(key);
                return true;
            } catch (e) {
                return false;
            }
        },

        clearDemo() {
            [KEYS.ORDERS, KEYS.SERVICES, KEYS.SETTINGS, KEYS.QUEUE_COUNTER]
                .forEach(k => this.remove(k));
        }
    };

    /* ---------- LFUtils ---------- */
    const LFUtils = {
        escapeHtml(str) {
            return String(str == null ? '' : str).replace(/[&<>"']/g, c => ({
                '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
            })[c]);
        },

        formatNumber(n) {
            return Number(n || 0).toLocaleString('id-ID');
        },

        formatCurrency(n) {
            return 'Rp ' + Number(n || 0).toLocaleString('id-ID');
        },

        formatDate(iso) {
            if (!iso) return '-';
            const d = new Date(iso);
            if (isNaN(d)) return String(iso);
            const dd = String(d.getDate()).padStart(2, '0');
            const mm = String(d.getMonth() + 1).padStart(2, '0');
            const yyyy = d.getFullYear();
            return dd + '/' + mm + '/' + yyyy;
        },

        todayISO() {
            const d = new Date();
            const dd = String(d.getDate()).padStart(2, '0');
            const mm = String(d.getMonth() + 1).padStart(2, '0');
            const yyyy = d.getFullYear();
            return yyyy + '-' + mm + '-' + dd;
        },

        uid() {
            return 'o_' + Date.now().toString(36) + '_' +
                   Math.random().toString(36).slice(2, 8);
        },

        toast(message, type) {
            let container = document.getElementById('lf-toast-container');
            if (!container) {
                container = document.createElement('div');
                container.id = 'lf-toast-container';
                container.style.cssText =
                    'position:fixed;top:52px;left:50%;transform:translateX(-50%);' +
                    'z-index:5000;display:flex;flex-direction:column;gap:8px;' +
                    'pointer-events:none;align-items:center;';
                document.body.appendChild(container);
            }
            const toast = document.createElement('div');
            toast.textContent = message;
            toast.style.cssText =
                'background:' + (type === 'error' ? '#d9534f' : '#0a1f44') + ';' +
                'color:#fff;padding:10px 18px;border-radius:10px;font-size:13px;' +
                'font-weight:600;box-shadow:0 8px 24px rgba(0,0,0,.18);' +
                'opacity:0;transition:opacity .25s ease;max-width:80vw;text-align:center;';
            container.appendChild(toast);
            requestAnimationFrame(() => { toast.style.opacity = '1'; });
            setTimeout(() => {
                toast.style.opacity = '0';
                setTimeout(() => toast.remove(), 320);
            }, 2400);
        }
    };

    window.LFStorage = LFStorage;
    window.LFUtils = LFUtils;
})(window);
/* ============================================================
   LaundryFlow — settings.js
   Pengaturan informasi usaha + reset data demo
   ============================================================ */
(function (window) {
    'use strict';

    const DEFAULTS = {
        shopName: '',
        shopAddress: '',
        shopPhone: '',
        shopCurrency: 'IDR'
    };

    function getSettings() {
        const stored = window.LFStorage.get(window.LFStorage.KEYS.SETTINGS, null);
        return Object.assign({}, DEFAULTS, stored || {});
    }

    function saveSettings(data) {
        const merged = Object.assign({}, getSettings(), data);
        window.LFStorage.set(window.LFStorage.KEYS.SETTINGS, merged);
        return merged;
    }

    function loadIntoForm() {
        const s = getSettings();
        const f = document.getElementById('settings-form');
        if (!f) return;
        if (f.shopName) f.shopName.value = s.shopName || '';
        if (f.shopAddress) f.shopAddress.value = s.shopAddress || '';
        if (f.shopPhone) f.shopPhone.value = s.shopPhone || '';
        if (f.shopCurrency) f.shopCurrency.value = s.shopCurrency || 'IDR';
    }

    function init() {
        const form = document.getElementById('settings-form');
        if (form) {
            loadIntoForm();
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                saveSettings({
                    shopName: form.shopName.value.trim(),
                    shopAddress: form.shopAddress.value.trim(),
                    shopPhone: form.shopPhone.value.trim(),
                    shopCurrency: form.shopCurrency.value
                });
                window.LFUtils.toast('Pengaturan tersimpan.');
            });
        }

        const resetBtn = document.getElementById('reset-data-btn');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                if (!window.confirm(
                    'Yakin ingin menghapus semua data demo (pesanan, antrean, pelanggan, pengaturan)? ' +
                    'Tindakan ini tidak bisa dibatalkan.'
                )) return;
                window.LFStorage.clearDemo();
                window.LFUtils.toast('Data demo dihapus. Memuat ulang...');
                setTimeout(() => window.location.reload(), 650);
            });
        }
    }

    window.LFSettings = { getSettings, saveSettings, init };
})(window);
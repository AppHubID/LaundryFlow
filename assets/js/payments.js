/* ============================================================
   LaundryFlow — payments.js
   Modul pembayaran hanya berupa pratinjau terkunci
   ============================================================ */
(function (window) {
    'use strict';

    function init() {
        // Versi demo: seluruh UI pembayaran sudah statis terkunci di HTML.
        // File ini hanya memastikan tidak ada aksi tambahan yang berjalan
        // (tidak ada handler transaksi, tidak ada integrasi payment gateway).
        const card = document.getElementById('payment-locked');
        if (!card) return;
        // Tidak ada aksi lanjutan — konten terkunci dibiarkan apa adanya.
    }

    window.LFPayments = { init };
})(window);
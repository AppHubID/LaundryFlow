/* ============================================================
   LaundryFlow — protection.js
   Modal selamat datang + modal AppHub Nusantara
   ============================================================ */
(function (window) {
    'use strict';

    function initWelcomeModal() {
        const modal = document.getElementById('welcomeModal');
        const closeBtn = document.getElementById('welcomeCloseBtn');
        if (!modal) return;

        const alreadyShown = window.LFStorage.get(window.LFStorage.KEYS.WELCOME_SHOWN, false);

        if (alreadyShown) {
            modal.hidden = true;
            return;
        }

        modal.hidden = false;
        document.body.style.overflow = 'hidden';

        function close() {
            modal.hidden = true;
            document.body.style.overflow = '';
            window.LFStorage.set(window.LFStorage.KEYS.WELCOME_SHOWN, true);
        }

        if (closeBtn) closeBtn.addEventListener('click', close);
        // Klik overlay tidak menutup (wajib tekan tombol "Mulai Demo")
    }

    function initAppHubModal() {
        const modal = document.getElementById('apphubModal');
        const closeBtn = document.getElementById('apphubCloseBtn');
        if (!modal) return;

        function open(e) {
            if (e) e.preventDefault();
            modal.hidden = false;
        }
        function close() {
            modal.hidden = true;
        }

        document.querySelectorAll('[data-apphub]').forEach(el => {
            el.addEventListener('click', open);
        });

        if (closeBtn) closeBtn.addEventListener('click', close);

        modal.addEventListener('click', (e) => {
            if (e.target === modal) close();
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && !modal.hidden) close();
        });
    }

    function init() {
        initWelcomeModal();
        initAppHubModal();
    }

    window.LFProtection = { init };
})(window);
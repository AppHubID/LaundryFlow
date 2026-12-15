/* ============================================================
   LaundryFlow — services.js
   Daftar layanan laundry (seed default + render grid & select)
   ============================================================ */
(function (window) {
    'use strict';

    const DEFAULT_SERVICES = [
        { id: 'cuci-reguler', name: 'Cuci Reguler',   desc: 'Cuci kering lipat, estimasi selesai 2–3 hari kerja.', price: 7000,  unit: 'kg'  },
        { id: 'cuci-express', name: 'Cuci Express',   desc: 'Cuci kilat, estimasi selesai 1 hari kerja.',           price: 12000, unit: 'kg'  },
        { id: 'cuci-setrika', name: 'Cuci dan Setrika', desc: 'Cuci kering + setrika rapi, siap pakai.',            price: 10000, unit: 'kg'  },
        { id: 'setrika-saja', name: 'Setrika Saja',   desc: 'Hanya setrika, tanpa proses cuci.',                    price: 5000,  unit: 'kg'  },
        { id: 'bedcover',     name: 'Laundry Bedcover', desc: 'Bedcover, selimut, atau sprei ukuran besar.',        price: 35000, unit: 'pcs' },
        { id: 'satuan',       name: 'Laundry Satuan', desc: 'Layanan per potong pakaian.',                          price: 5000,  unit: 'pcs' }
    ];

    function getAll() {
        let list = window.LFStorage.get(window.LFStorage.KEYS.SERVICES, null);
        if (!Array.isArray(list) || list.length === 0) {
            list = DEFAULT_SERVICES.map(s => ({ ...s }));
            window.LFStorage.set(window.LFStorage.KEYS.SERVICES, list);
        }
        return list;
    }

    function getById(id) {
        return getAll().find(s => s.id === id) || null;
    }

    function renderGrid() {
        const grid = document.getElementById('services-grid');
        if (!grid) return;

        const services = getAll();
        const E = window.LFUtils.escapeHtml;

        grid.innerHTML = services.map(s => (
            '<article class="service-card">' +
                '<h4 class="service-card-title">' + E(s.name) + '</h4>' +
                '<p class="service-card-desc">' + E(s.desc) + '</p>' +
                '<p class="service-card-price">' +
                    window.LFUtils.formatCurrency(s.price) + ' / ' + E(s.unit) +
                '</p>' +
            '</article>'
        )).join('');
    }

    function renderSelect(selectEl) {
        if (!selectEl) return;
        const services = getAll();
        const E = window.LFUtils.escapeHtml;
        const current = selectEl.value;

        selectEl.innerHTML = '<option value="">— Pilih layanan —</option>' +
            services.map(s => (
                '<option value="' + E(s.id) + '">' +
                    E(s.name) + ' (' + window.LFUtils.formatCurrency(s.price) + '/' + E(s.unit) + ')' +
                '</option>'
            )).join('');

        if (current) selectEl.value = current;
    }

    window.LFServices = { getAll, getById, renderGrid, renderSelect };
})(window);
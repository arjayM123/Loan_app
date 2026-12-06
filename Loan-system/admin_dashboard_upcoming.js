(function () {
    'use strict';

    const totals = document.getElementById('dashboardUpcomingTotals');
    const payments = document.getElementById('dashboardUpcomingPayments');
    if (!totals || !payments) return;

    const url = new URL(window.location.href);
    url.searchParams.set('section', 'upcoming');

    let renderedTotals = totals.innerHTML.trim();
    let renderedPayments = payments.innerHTML.trim();
    let refreshing = false;

    async function refreshUpcomingPayments() {
        if (document.hidden || refreshing) return;
        refreshing = true;
        const controller = new AbortController();
        const timeout = window.setTimeout(() => controller.abort(), 10000);

        try {
            const response = await fetch(url, { cache: 'no-store', signal: controller.signal });
            if (!response.ok) return;

            const upcoming = await response.json();
            if (typeof upcoming?.totals !== 'string' || typeof upcoming?.payments !== 'string') return;

            if (upcoming.totals !== renderedTotals) {
                totals.innerHTML = upcoming.totals;
                renderedTotals = upcoming.totals;
            }

            if (upcoming.payments !== renderedPayments) {
                const scrollLeft = payments.querySelector('.table-responsive')?.scrollLeft ?? 0;
                payments.innerHTML = upcoming.payments;
                const table = payments.querySelector('.table-responsive');
                if (table) table.scrollLeft = scrollLeft;
                renderedPayments = upcoming.payments;
            }
        } catch {
            // Keep the last successful update and retry at the next refresh.
        } finally {
            window.clearTimeout(timeout);
            refreshing = false;
        }
    }

    window.setInterval(refreshUpcomingPayments, 30000);
    document.addEventListener('visibilitychange', refreshUpcomingPayments);
    window.addEventListener('focus', refreshUpcomingPayments);
    window.addEventListener('pageshow', (event) => {
        if (event.persisted) refreshUpcomingPayments();
    });
})();

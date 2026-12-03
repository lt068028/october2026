(() => {
    'use strict';

    const triggers = Array.from(
        document.querySelectorAll('.index2-card-trigger')
    );

    function setExpanded(trigger, expanded) {
        const panelId = trigger.getAttribute('aria-controls');
        const panel = panelId ? document.getElementById(panelId) : null;

        if (!panel) return;

        trigger.setAttribute('aria-expanded', String(expanded));
        panel.hidden = !expanded;

        const action = trigger.querySelector('.index2-card-action');
        if (action) action.textContent = expanded ? '−' : '+';
    }

    triggers.forEach((trigger) => {
        trigger.addEventListener('click', () => {
            const shouldExpand = trigger.getAttribute('aria-expanded') !== 'true';

            triggers.forEach((other) => {
                if (other !== trigger) setExpanded(other, false);
            });

            setExpanded(trigger, shouldExpand);
        });
    });
})();

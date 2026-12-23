// Shared Practice 7 category layout. Measure before spacing; never enlarge the longest badge.
(() => {
    const selector = '.tense-badge, .p71-tense, .p73-tense';
    const segmenter = new Intl.Segmenter('en', { granularity: 'grapheme' });
    function align() {
        observer.disconnect();
        const groups = new Map();
        document.querySelectorAll(selector).forEach(badge => {
            const text = badge.textContent;
            badge._categorySvg ||= badge.querySelector(':scope > svg')?.cloneNode(true) || null;
            badge.classList.remove('practice7-category');
            badge.style.removeProperty('--category-width');
            badge.replaceChildren(
                ...(badge._categorySvg ? [badge._categorySvg.cloneNode(true)] : []),
                document.createTextNode(text)
            );
            const group = badge.closest('.example-box')
                || badge.closest('#drill1List, #drill1Container');
            if (group) {
                if (!groups.has(group)) groups.set(group, []);
                groups.get(group).push(badge);
            }
        });
        const measurements = [];
        groups.forEach(badges => {
            if (new Set(badges.map(b => b.textContent)).size < 2) return;
            measurements.push(badges.map(badge => {
                const segments = [...segmenter.segment(badge.textContent)].map(s => s.segment);
                const icon = badge._categorySvg || segments.shift();
                const letters = segments;
                const probes = [letters.join(''), ...letters].map(text => {
                    const probe = document.createElement('span');
                    probe.style.cssText = 'position:absolute;display:inline-block;width:max-content;visibility:hidden';
                    probe.textContent = text;
                    return probe;
                });
                badge.append(...probes);
                return { badge, icon, letters, probes };
            }));
        });
        // Read every width before changing any badge layout.
        const layouts = measurements.map(group => {
            const badges = group.map(({ badge, icon, letters, probes }) => {
                const natural = badge.getBoundingClientRect().width;
                const [textWidth, ...characterWidths] = probes.map(probe => probe.getBoundingClientRect().width);
                const characterWidth = characterWidths.reduce((sum, width) => sum + width, 0);
                return { badge, icon, letters, natural, textWidth, characterWidth };
            });
            return { badges, width: Math.max(...badges.map(badge => badge.natural)) };
        });
        layouts.forEach(({ badges, width }) => {
            badges.forEach(({ badge, icon, letters, natural, textWidth, characterWidth }) => {
                const mark = icon instanceof SVGElement ? icon.cloneNode(true) : document.createElement('span');
                if (!(icon instanceof SVGElement)) mark.textContent = icon;
                const label = document.createElement('span');
                label.className = 'practice7-category-label';
                // Add at most 3.5px between letters; leave the longest label natural.
                const available = width - natural + textWidth - characterWidth;
                const gap = width - natural < 0.01 ? 0
                    : Math.min(3.5, Math.max(0, available / Math.max(1, letters.length - 1)));
                label.style.columnGap = `${gap}px`;
                if (gap > 0) {
                    letters.forEach(letter => {
                        const span = document.createElement('span');
                        span.textContent = letter;
                        label.append(span);
                    });
                } else {
                    label.textContent = letters.join('');
                }
                badge.replaceChildren(mark, label);
                badge.style.setProperty('--category-width', `${width}px`);
                badge.classList.add('practice7-category');
            });
        });
        observer.observe(document.body, { childList: true, subtree: true, characterData: true });
    }
    const observer = new MutationObserver(records => {
        const relevant = records.some(record =>
            record.target.parentElement?.closest(selector)
            || record.target.matches?.(selector)
            || [...record.addedNodes, ...record.removedNodes].some(node =>
                node.matches?.(selector) || node.querySelector?.(selector)));
        if (relevant) align();
    });
    align();
    document.fonts.ready.then(align);
})();

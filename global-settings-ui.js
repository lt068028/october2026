/* Legacy Global Settings presentation adapter.
 * Keeps page-specific state and handlers while aligning the visible controls
 * with the approved P0.0 / P8.2 icon, label, and tooltip contract.
 */
(() => {
    'use strict';

    const NS = 'http://www.w3.org/2000/svg';
    const SVG = {
        kana: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false" class="p82-setting-icon p00-script-kana-icon"><text x="0" y="0" transform="translate(0.5 18.2) scale(0.62 1)" font-size="20" font-weight="600" font-family="Noto Sans JP,Hiragino Sans,Yu Gothic,sans-serif" fill="currentColor">あ</text><text x="0" y="0" transform="translate(13 21.3) scale(0.7 1)" font-size="15.2" font-weight="600" font-family="Noto Sans JP,Hiragino Sans,Yu Gothic,sans-serif" fill="currentColor">ア</text></svg>',
        kanji: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false" class="p82-setting-icon p00-script-kanji-icon"><text x="0" y="0" transform="translate(0.4 16) scale(0.62 1)" font-size="16" font-weight="600" font-family="Noto Sans JP,Hiragino Sans,Yu Gothic,sans-serif" fill="currentColor">あ</text><text x="0" y="0" transform="translate(9.9 21) scale(0.72 1)" font-size="19.2" font-weight="600" font-family="Noto Sans JP,Hiragino Sans,Yu Gothic,sans-serif" fill="currentColor">漢</text></svg>',
        display: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false" class="p82-setting-icon display-short-text-icon"><path d="M4 14.25v-1.5h9.725v1.5H4Zm0-3v-1.5h16v1.5H4Z" fill="currentColor"/></svg>'
    };
    const SPECS = {
        script: {
            hiragana: ['Hiragana', 'Displays sentences in Hiragana only.', 'kana'],
            kanji: ['With漢字', 'Displays sentences with Kanji and Kana.', 'kanji']
        },
        speech: {
            formal: ['Formal', 'Polite speech for work or unfamiliar people.', 'buildingFilled'],
            informal: ['Informal', 'Plain forms used in writing.', 'editLineHorizontal3Filled'],
            casual: ['Casual', 'Relaxed speech with family and friends.', 'homeFilled']
        },
        vocab: {
            off: ['OFF', 'Hides vocabulary hints.', null],
            hover: ['Hover', 'Shows vocabulary hints on hover.', 'chatHintHalfFilled'],
            paren: ['Display', 'Always shows vocabulary hints.', 'display']
        }
    };

    function svgMarkup(key) {
        if (SVG[key]) return SVG[key];
        return window.FluentIcons.markup(key, 24, 'p82-setting-icon', key === 'playCircle' ? 'regular' : 'filled');
    }

    function iconNode(key) {
        const template = document.createElement('template');
        template.innerHTML = svgMarkup(key).trim();
        return template.content.firstElementChild;
    }

    function tooltip(text, split) {
        const tip = document.createElement('span');
        tip.className = 'custom-tip-box';
        if (!split) {
            tip.textContent = text;
            return tip;
        }
        for (const [label, description] of split) {
            if (tip.childNodes.length) tip.append(document.createElement('br'));
            const line = document.createElement('span');
            line.className = 'tip-line';
            const strong = document.createElement('strong');
            strong.textContent = `${label}:`;
            const body = document.createElement('span');
            body.className = 'tip-description';
            body.textContent = description;
            line.append(strong, body);
            tip.append(line);
        }
        return tip;
    }

    function buttonNeedsUpdate(button, [label, description, icon]) {
        const first = button.firstElementChild;
        const currentIcon = first?.matches('svg.p82-setting-icon') ? first : null;
        const currentLabel = [...button.childNodes].find(node => node.nodeType === Node.TEXT_NODE)?.textContent?.trim();
        const currentTip = button.querySelector(':scope > .custom-tip-box');
        return !currentIcon || currentLabel !== label || currentTip?.textContent.trim() !== description || (icon === null && currentIcon);
    }

    function normalizeButton(button, spec) {
        if (!buttonNeedsUpdate(button, spec)) return;
        const [label, description, icon] = spec;
        const tip = tooltip(description);
        button.replaceChildren(...(icon ? [iconNode(icon)] : []), document.createTextNode(label), tip);
    }

    function normalizeControls() {
        for (const [id, specs] of [['scriptModeControl', SPECS.script], ['speechStyleControl', SPECS.speech], ['hintModeControl', SPECS.vocab]]) {
            document.querySelectorAll(`#${id} button[data-value]`).forEach(button => {
                const spec = specs[button.dataset.value];
                if (spec) normalizeButton(button, spec);
            });
        }

        const autostop = document.getElementById('labelAutoRecord');
        if (autostop) {
            const icon = autostop.firstElementChild;
            const tip = autostop.querySelector(':scope > .custom-tip-box');
            if (!icon?.classList.contains('p82-setting-icon') || !tip?.querySelector('.tip-line') || tip.textContent.replace(/\s/g, '') !== 'ON:Stopsautomaticallyafter2sofsilence.OFF:Usesthestopbutton.') {
                autostop.replaceChildren(
                    iconNode('micFilled'), document.createTextNode('Autostop'),
                    tooltip('', [['ON', 'Stops automatically after 2s of silence.'], ['OFF', 'Uses the stop button.']])
                );
            }
        }
        const autoplay = document.getElementById('labelAutoPlay');
        if (autoplay) {
            const icon = autoplay.firstElementChild;
            const tip = autoplay.querySelector(':scope > .custom-tip-box');
            if (!icon?.classList.contains('p82-setting-icon') || !tip?.querySelector('.tip-line') || tip.textContent.replace(/\s/g, '') !== 'ON:Auto-playsthemodelaudioandyourrecordinginsequenceafterrecording.OFF:UsesthePlaybuttonsseparately.') {
                autoplay.replaceChildren(
                    iconNode('playCircle'), document.createTextNode('Auto-Compare'),
                    tooltip('', [['ON', 'Auto-plays the model audio and your recording in sequence after recording.'], ['OFF', 'Uses the Play buttons separately.']])
                );
                document.getElementById('togglePlaybackMode')?.setAttribute('aria-label', 'Auto-Compare');
            }
        }
    }

    function start() {
        normalizeControls();
        const settings = document.querySelector('.compact-settings');
        if (!settings) return;
        let queued = false;
        new MutationObserver(() => {
            if (queued) return;
            queued = true;
            requestAnimationFrame(() => {
                queued = false;
                normalizeControls();
            });
        }).observe(settings, { childList: true, subtree: true });
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
    else start();
})();

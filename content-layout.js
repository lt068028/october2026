// Content-width layout: presentation only; never changes models, controls or stored data.
(() => {
    let queued = false;
    let exampleChanged = false;
    let fontRevision = 0;
    const callouts = new WeakMap();
    const widths = new WeakMap();
    const fonts = new WeakMap();
    let minimums = new WeakMap();
    const observed = new Set();
    const measureHost = document.createElement('div');
    Object.assign(measureHost.style, {position: 'fixed', left: '0', top: '0', visibility: 'hidden', pointerEvents: 'none', width: 'max-content', minWidth: 'max-content', maxWidth: 'none', contain: 'layout style'});
    const measureRoot = measureHost.attachShadow({mode: 'closed'});
    let measures = new WeakMap();
    let renderedMeasures = new WeakMap();
    let intrinsicCache = new Map();
    let renderedCache = new Map();
    let minimumCache = new Map();
    const CACHE_LIMIT = 4000;
    const textMeasureCanvas = document.createElement('canvas');
    const textMeasureContext = textMeasureCanvas.getContext('2d');
    const IGNORED_INTRINSIC_SELECTOR = '.tooltip-tip,.custom-tip-box,.translation-language-menu';
    const CUE_UNIT_SELECTOR = '.tooltip-wrap,.target-word,.display-cue-unit,.p81-kind,.p81-cue-button-group,.answer-choice,button,select,input,.uebung00-question-marker,.question-indicator';
    const properties = ['display','box-sizing','font-family','font-size','font-weight','font-style','font-variant','line-height','letter-spacing','word-spacing','text-transform','white-space','word-break','overflow-wrap','padding-top','padding-right','padding-bottom','padding-left','border-top-width','border-right-width','border-bottom-width','border-left-width','border-top-style','border-right-style','border-bottom-style','border-left-style','margin-top','margin-right','margin-bottom','margin-left','gap','column-gap','row-gap','align-items','justify-content','flex-direction','flex-wrap','flex-shrink','flex-grow','flex-basis','vertical-align','grid-auto-flow','grid-column','grid-row'];
    function setBoundedCache(cache, key, value) {
        if (cache.size >= CACHE_LIMIT) cache.clear();
        cache.set(key, value);
    }
    function stableScope(element) {
        const host = element.closest('table.recording-table,.example-box');
        if (!host) return '';
        return host.className.replace(/\bcontent-(?:record-grid|example-grid|adaptive-example)\b/g, '').trim();
    }
    function intrinsicKey(element, presentation, style) {
        const inputs = element.querySelectorAll('select,input');
        let inputKey = '';
        for (let i = 0; i < inputs.length; i++) {
            inputKey += (i ? '|' : '') + inputs[i].value + (inputs[i].style.width || '');
        }
        const scope = stableScope(element);
        return (presentation === 'category-inline' ? 'category-inline|' : '')
            + element.tagName + '|' + element.className + '|' + scope + '|'
            + element.innerHTML + '|' + style.font + '|' + style.letterSpacing + '|'
            + style.padding + '|' + style.borderWidth + '|' + style.display + '|'
            + style.minWidth + '|' + (element.style.width || '') + '|' + inputKey + '|' + fontRevision;
    }
    function copyIntrinsicStyles(original, target) {
        const computed = getComputedStyle(original);
        for (let i = 0; i < properties.length; i++) {
            const property = properties[i];
            target.style.setProperty(property, computed.getPropertyValue(property));
        }
        target.style.minWidth = original.matches('button,select,input') ? computed.minWidth : '0';
        target.style.maxWidth = 'none';
        target.style.width = original.style.width ? original.style.width : (original.matches('.p81-kind,.p81-repeat-spacer,.p81-drill-repeat-spacer,.p81-repeat-separator-spacer,.practice7-category,.conversation-role-circle,.p82-question-marker-icon,select.p81-base-select')) ? computed.width : 'auto';
        if (computed.display.includes('grid')) target.style.gridTemplateColumns = computed.gridTemplateColumns.split(/\s+/).map(() => 'max-content').join(' ');
        if (original.matches('select,input')) target.value = original.value;
    }
    function copyIntrinsicSubtree(original, copy) {
        copyIntrinsicStyles(original, copy);
        if (original instanceof SVGElement || original.tagName === 'SELECT') return;
        const origChildren = original.children;
        const copyChildren = copy.children;
        for (let i = origChildren.length - 1; i >= 0; i--) {
            const origChild = origChildren[i];
            const copyChild = copyChildren[i];
            if (!copyChild) continue;
            if (origChild.matches(IGNORED_INTRINSIC_SELECTOR)) {
                copyChild.remove();
                continue;
            }
            copyIntrinsicSubtree(origChild, copyChild);
        }
    }
    function buildIntrinsicCopy(element, presentation, style) {
        const copy = element.cloneNode(true);
        copyIntrinsicSubtree(element, copy);
        Object.assign(copy.style, {position: 'static', width: 'max-content', minWidth: '0', maxWidth: 'none', whiteSpace: 'nowrap', display: style.display.includes('flex') ? 'inline-flex' : style.display.includes('grid') ? 'inline-grid' : 'inline-block', flexWrap: 'nowrap'});
        copy.querySelectorAll('.display-cue-unit, .target-word, .tooltip-wrap').forEach(el => {
            el.style.maxWidth = 'none';
            el.style.whiteSpace = 'nowrap';
        });
        if (presentation === 'category-inline') copy.style.flexDirection = 'column';
        return copy;
    }
    function batchIntrinsic(entries) {
        if (!entries.length) return;
        if (!measureHost.isConnected) document.body.append(measureHost);
        const pending = [];
        const seen = new Map();
        for (let i = 0; i < entries.length; i++) {
            const entry = entries[i];
            const element = entry?.element || entry;
            const presentation = entry?.presentation;
            if (!element || !element.isConnected) continue;
            const style = getComputedStyle(element);
            const key = intrinsicKey(element, presentation, style);
            if (measures.get(element)?.key === key) continue;
            if (intrinsicCache.has(key)) {
                measures.set(element, {key, width: intrinsicCache.get(key)});
                continue;
            }
            const existing = seen.get(key);
            if (existing) {
                existing.elements.push(element);
                continue;
            }
            const copy = buildIntrinsicCopy(element, presentation, style);
            const item = {key, copy, elements: [element]};
            seen.set(key, item);
            pending.push(item);
        }
        if (!pending.length) return;
        const frag = document.createDocumentFragment();
        for (let i = 0; i < pending.length; i++) frag.append(pending[i].copy);
        measureRoot.append(frag);
        for (let i = 0; i < pending.length; i++) {
            const item = pending[i];
            const width = item.copy.getBoundingClientRect().width;
            setBoundedCache(intrinsicCache, item.key, width);
            for (let j = 0; j < item.elements.length; j++) {
                measures.set(item.elements[j], {key: item.key, width});
            }
        }
        measureRoot.replaceChildren();
    }
    function intrinsic(element, presentation, bypassCache = false) {
        const forceBypass = bypassCache === true;
        if (!measureHost.isConnected) document.body.append(measureHost);
        const style = getComputedStyle(element);
        const key = intrinsicKey(element, presentation, style);
        if (!forceBypass) {
            if (measures.get(element)?.key === key) return measures.get(element).width;
            if (intrinsicCache.has(key)) {
                const width = intrinsicCache.get(key);
                measures.set(element, {key, width});
                return width;
            }
        }
        const copy = buildIntrinsicCopy(element, presentation, style);
        measureRoot.append(copy);
        const width = copy.getBoundingClientRect().width;
        copy.remove();
        measures.set(element, {key, width});
        if (!forceBypass) setBoundedCache(intrinsicCache, key, width);
        return width;
    }
    function renderedKey(element, style) {
        const parent = element.parentElement;
        const scope = stableScope(element);
        return element.tagName + '|' + element.className + '|' + (parent?.tagName || '') + '|' + (parent?.className || '') + '|' + scope + '|' + element.innerHTML + '|' + style.font + '|' + style.letterSpacing + '|' + style.padding + '|' + style.borderWidth + '|' + fontRevision;
    }
    function buildRenderedCopy(element) {
        const copy = element.cloneNode(true);
        copy.querySelectorAll(IGNORED_INTRINSIC_SELECTOR).forEach(t => t.remove());
        Object.assign(copy.style,{position:'fixed',left:'-10000px',top:'0',width:'max-content',minWidth:'0',maxWidth:'none',whiteSpace:'nowrap',display:'inline-block',flexWrap:'nowrap'});
        copy.style.setProperty('max-width','none','important');
        copy.style.setProperty('white-space','nowrap','important');
        copy.querySelectorAll('*').forEach(child=>{
            child.style.setProperty('max-width','none','important');
            child.style.setProperty('white-space','nowrap','important');
        });
        return copy;
    }
    function batchRenderedIntrinsic(elements) {
        if (!elements.length) return;
        const pending = [];
        const seen = new Map();
        for (let i = 0; i < elements.length; i++) {
            const element = elements[i];
            if (!element || !element.parentElement) continue;
            const style = getComputedStyle(element);
            const key = renderedKey(element, style);
            if (renderedMeasures.get(element)?.key === key) continue;
            if (renderedCache.has(key)) {
                renderedMeasures.set(element, {key, width: renderedCache.get(key)});
                continue;
            }
            const existing = seen.get(key);
            if (existing) {
                existing.elements.push(element);
                continue;
            }
            const item = {element, key, copy: buildRenderedCopy(element), elements: [element]};
            seen.set(key, item);
            pending.push(item);
        }
        if (!pending.length) return;
        for (let i = 0; i < pending.length; i++) pending[i].element.parentElement.append(pending[i].copy);
        for (let i = 0; i < pending.length; i++) {
            const item = pending[i];
            const bounds = item.copy.getBoundingClientRect();
            const altLines = item.copy.querySelectorAll('.uebung-cue-alt-line');
            let width = bounds.width;
            for (let j = 0; j < altLines.length; j++) {
                width = Math.max(width, altLines[j].getBoundingClientRect().right - bounds.left);
            }
            setBoundedCache(renderedCache, item.key, width);
            for (let j = 0; j < item.elements.length; j++) {
                renderedMeasures.set(item.elements[j], {key: item.key, width});
            }
        }
        for (let i = 0; i < pending.length; i++) pending[i].copy.remove();
    }
    function renderedIntrinsic(element) {
        const style = getComputedStyle(element);
        const key = renderedKey(element, style);
        if (renderedMeasures.get(element)?.key === key) return renderedMeasures.get(element).width;
        if (renderedCache.has(key)) {
            const width = renderedCache.get(key);
            renderedMeasures.set(element, {key, width});
            return width;
        }
        const copy = buildRenderedCopy(element);
        element.parentElement.append(copy);
        const bounds=copy.getBoundingClientRect();
        const width=Math.max(bounds.width,...[...copy.querySelectorAll('.uebung-cue-alt-line')].map(line=>line.getBoundingClientRect().right-bounds.left));
        copy.remove();
        renderedMeasures.set(element, {key, width});
        setBoundedCache(renderedCache, key, width);
        return width;
    }
    function cueUnits(element) {
        return [...element.querySelectorAll(CUE_UNIT_SELECTOR)].filter(unit =>
            !(unit.matches('.target-word') && unit.closest('.tooltip-wrap')) &&
            !(unit.matches('button,.answer-choice') && unit.closest('.p81-cue-button-group'))
        );
    }
    function recordings() {
        const infos = [];
        const groups = new Map();
        const activeTables = [];
        const renderedTargets = [];
        const intrinsicTargets = [];
        document.querySelectorAll('table.recording-table').forEach(table => {
            if (!observed.has(table)) { resize.observe(table); observed.add(table); }
            if (!table.getClientRects().length || getComputedStyle(table).display === 'none') { widths.set(table, 0); return; }
            const cues = [...table.querySelectorAll('td.prompt-label,td.drill-cue-cell')];
            const controls = [...table.querySelectorAll('.recording-controls')].map(e => e.closest('td')).filter(e => e?.querySelector('.recording-actions'));
            if (!cues.length || !controls.length) return;
            const targetPage = table.closest('body.practice00-page[data-practice="0.0"],body.uebung00-page,body.practice82-page,body.practice96-page,body.uebung11-page');
            const numbers = [...table.querySelectorAll('td.drill-number-cell,td.p73-number')];
            activeTables.push({table, cues, controls, targetPage, numbers});
            for (let i = 0; i < numbers.length; i++) intrinsicTargets.push(numbers[i]);
            for (let i = 0; i < cues.length; i++) {
                const cueEl = cues[i];
                if (targetPage) {
                    const units = cueUnits(cueEl);
                    renderedTargets.push(cueEl, ...units);
                    intrinsicTargets.push(cueEl);
                } else {
                    intrinsicTargets.push(cueEl);
                }
            }
            for (let i = 0; i < controls.length; i++) {
                const cell = controls[i];
                const act = cell.querySelector('.recording-actions');
                if (act) intrinsicTargets.push(act);
                if (targetPage) {
                    const result = cell.querySelector('.recording-result');
                    if (result && result.getClientRects().length) {
                        const row = result.querySelector('.result-main-row');
                        const text = row?.querySelector('.result-text');
                        const sttActions = row?.querySelector('.stt-result-actions');
                        if (sttActions && getComputedStyle(sttActions).display !== 'none') intrinsicTargets.push(sttActions);
                        intrinsicTargets.push(text || result);
                    }
                }
            }
        });
        document.querySelectorAll('.prompt-label .recording-actions:has(.p81-cue-button-group) .p81-cue-button-group').forEach(g => intrinsicTargets.push(g));
        batchIntrinsic(intrinsicTargets);
        batchRenderedIntrinsic(renderedTargets);
        for (let i = 0; i < activeTables.length; i++) {
            const {table, cues, controls, targetPage, numbers} = activeTables[i];
            const number = Math.max(0, ...numbers.map(el => intrinsic(el)));
            const cue = Math.max(...cues.map(el => (targetPage ? renderedIntrinsic(el) : intrinsic(el))));
            const actions = Math.max(...controls.map(cell => {
                const s = getComputedStyle(cell);
                return intrinsic(cell.querySelector('.recording-actions')) + parseFloat(s.paddingLeft) + parseFloat(s.paddingRight);
            }));
            const group = targetPage
                ? (table.closest('[data-content-layout-group]') || table.closest('body.practice00-page[data-practice="0.0"] .p81-section,body.uebung00-page .drill-section,body.practice82-page .p81-section,body.uebung11-page .drill-section') || table.parentElement)
                : (table.closest('.practice-qa-section,.p81-section,[id^="drill"][id$="Container"],[id^="task"][id$="Container"],.practice-section') || table.parentElement);
            const info = {
                table, cues, controls, numbers, number, cue, actions,
                shareCueTrack: Boolean(targetPage),
                cueMinimum: targetPage ? Math.max(...cues.map(cueMinimumWidth)) : 0,
                resultMinimum: targetPage ? Math.max(0, ...controls.map(resultMinimumWidth)) : 0
            };
            infos.push(info);
            if (!groups.has(group)) groups.set(group, []);
            groups.get(group).push(info);
            info.group = groups.get(group);
        }
        // The adopted five-page set shares each actual Drill's longest measured
        // cue track, preserving the minimum needed by controls and current STT.
        for (const group of groups.values()) {
            if (!group.some(info => info.shareCueTrack)) continue;
            const number = Math.max(...group.map(info => info.number));
            const available = Math.min(...group.map(info => info.table.clientWidth));
            const gap = Math.max(...group.map(info => {
                const measured = parseFloat(getComputedStyle(info.table).columnGap);
                return Number.isFinite(measured) ? measured : 4;
            }));
            const actions = Math.max(...group.map(info => info.actions));
            const controlsGap = Math.max(...group.map(info => Math.max(0,parseFloat(getComputedStyle(info.controls[0].querySelector('.recording-controls')).columnGap)||0)));
            const cue = Math.max(...group.map(info => info.cue));
            const cueMinimum = Math.max(...group.map(info => info.cueMinimum));
            const resultMinimum = Math.max(...group.map(info => info.resultMinimum));
            const fixed = number + actions + (resultMinimum > 0 ? controlsGap : 0) + (number > 0 ? 2 : 1) * gap + resultMinimum;
            const cueRoom = Math.max(0, available - fixed);
            const inline = cueMinimum <= cueRoom + .25;
            const track = inline ? Math.min(cue, Math.max(cueMinimum, cueRoom)) : cue;
            group.forEach(info => {
                info.groupNumber = number;
                info.available = info.table.clientWidth;
                info.inline = inline;
                info.sharedCueTrack = track;
            });
        }
        // Other page families retain their existing per-table fit decision.
        for (const info of infos.filter(info => !info.shareCueTrack)) {
            const number = Math.max(...info.group.map(i => i.number));
            const available = info.table.clientWidth;
            const measuredGap = parseFloat(getComputedStyle(info.table).columnGap);
            const gap = Number.isFinite(measuredGap) ? measuredGap : 4;
            const room = available - number - info.actions - (number > 0 ? 2 : 1) * gap;
            const currentLayout = info.table.dataset.contentLayout || '';
            const inline = !currentLayout
                ? info.cue <= room + .25
                : (info.cue <= room - 25 ? true : (info.cue > room + .25 ? false : currentLayout === 'inline'));
            info.groupNumber = number;
            info.available = available;
            info.inline = inline;
        }
        // Pass 2: Share the longest cue track only among inline tables in the group.
        return () => {
            for (const info of infos) {
                const {table, cues, controls, numbers, cue, group, groupNumber, available, inline} = info;
                const track = info.sharedCueTrack ?? (inline ? Math.max(cue, ...group.filter(i => i.inline).map(i => i.cue)) : cue);
                table.classList.add('content-record-grid');
                table.dataset.contentLayout = inline ? 'inline' : 'stacked';
                table.dataset.contentNumber = groupNumber > 0 ? 'true' : 'false';
                table.style.setProperty('--content-number-width', groupNumber + 'px');
                table.style.setProperty('--content-cue-width', track + 'px');
                table.querySelectorAll('td[rowspan]').forEach(e => e.style.setProperty('--content-row-span', String(e.rowSpan)));
                numbers.forEach(e => e.dataset.contentCell = 'number');
                cues.forEach(e => e.dataset.contentCell = 'cue');
                controls.forEach(e => e.dataset.contentCell = 'controls');
                table.querySelectorAll('.meaning-change-row > td,.p7-shirt-note > td').forEach(e => e.dataset.contentCell = 'note');
                widths.set(table, available);
            }
        };
    }
    function inlineActions() {
        const items = [];
        document.querySelectorAll('.prompt-label .recording-actions:has(.p81-cue-button-group)').forEach(actions => {
            const group = actions.querySelector('.p81-cue-button-group');
            if (group) items.push({actions, group});
        });
        if (!items.length) return () => {};
        const missing = items.map(i => i.group).filter(g => !measures.has(g));
        if (missing.length) batchIntrinsic(missing);
        const actionWidths = items.map(i => measures.get(i.group)?.width ?? intrinsic(i.group));
        return () => {
            for (let i = 0; i < items.length; i++) {
                items[i].actions.style.setProperty('--content-action-width', actionWidths[i] + 'px');
            }
        };
    }
    function modelMinimum(element) {
        const elStyle = getComputedStyle(element);
        const scope = stableScope(element);
        const key = element.tagName + '|' + element.className + '|' + scope + '|' + element.innerHTML + '|' + elStyle.font + '|' + elStyle.letterSpacing + '|' + fontRevision;
        if (minimums.get(element)?.key === key) return minimums.get(element).width;
        if (minimumCache.has(key)) {
            const width = minimumCache.get(key);
            minimums.set(element, {key, width});
            return width;
        }
        const context = textMeasureContext;
        let width = 0;
        const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) {
            const n = walker.currentNode;
            if (n.parentElement.closest(IGNORED_INTRINSIC_SELECTOR)) continue;
            const style = getComputedStyle(n.parentElement);
            context.font = style.font;
            for (const part of n.textContent.split(/[\s、。？！?!／/]+/).filter(Boolean))
                width = Math.max(width, context.measureText(part).width + Math.max(0, part.length - 1) * (parseFloat(style.letterSpacing) || 0));
        }
        const prefix = element.querySelector(':scope > .p81-degree-cue-prefix'), tail = element.querySelector(':scope > .p81-degree-cue-tail');
        if (prefix && tail) width = Math.max(width, Math.min(intrinsic(prefix), modelMinimum(prefix)) + modelMinimum(tail));
        const exLines = element.querySelectorAll('.p96-ex3-model-line');
        if (exLines.length) {
            exLines.forEach(line => {
                const textNode = line.children[0];
                const badge = line.querySelector('.tense-badge');
                const trans = line.querySelector(':scope > .translation-control');
                const textMin = textNode ? Math.max(modelMinimum(textNode), 80) : 0;
                const badgeW = badge ? intrinsic(badge) : 0;
                const transW = trans && !trans.hidden ? intrinsic(trans) : 0;
                const gapCount = (badgeW > 0 ? 1 : 0) + (transW > 0 ? 1 : 0);
                width = Math.max(width, textMin + badgeW + transW + gapCount * 6);
            });
        } else {
            const directTrans = element.querySelector(':scope > .translation-control:not([hidden])');
            if (directTrans) {
                const transW = intrinsic(directTrans);
                if (transW > 0) width = width > 0 ? width + transW + 8 : transW;
            }
        }
        if (width > 0) width = Math.min(intrinsic(element), width);
        minimums.set(element, {key, width});
        setBoundedCache(minimumCache, key, width);
        return width;
    }
    function cueMinimumWidth(element) {
        const measure = element.closest('body.practice00-page[data-practice="0.0"],body.uebung00-page,body.practice82-page,body.practice96-page,body.uebung11-page') ? renderedIntrinsic : intrinsic;
        const units = cueUnits(element);
        return Math.max(modelMinimum(element), 0, ...units.map(el => measure(el)));
    }
    function resultMinimumWidth(cell) {
        const result=cell.querySelector('.recording-result');
        if(!result||!result.getClientRects().length)return 0;
        const row=result.querySelector('.result-main-row');
        const text=row?.querySelector('.result-text');
        const actions=row?.querySelector('.stt-result-actions');
        const actionsWidth=actions&&getComputedStyle(actions).display!=='none'?intrinsic(actions):0;
        const actionsStyle=actions?getComputedStyle(actions):null;
        const actionSpace=actionsWidth+(actionsStyle?Math.max(0,parseFloat(actionsStyle.marginLeft)||0)+Math.max(0,parseFloat(actionsStyle.marginRight)||0):0);
        const target = text || result;
        const textMin = getComputedStyle(target).whiteSpace === 'nowrap' ? Math.ceil(intrinsic(target)) + 2 : modelMinimum(target);
        return Math.max(textMin, actionSpace);
    }
    function balanceCueTrack(cueWidth,cueMin,modelWidth,modelMin,room){
        if(room<=0)return 0;
        if(cueWidth+modelWidth<=room+.25)return cueWidth;
        if(cueMin+modelMin<=room+.25){
            const total=cueWidth+modelWidth;
            const target=total>0?room*(cueWidth/total):room*0.5;
            const minTrack=Math.min(cueWidth,cueMin);
            const maxTrack=Math.max(minTrack,Math.min(cueWidth,room-modelMin));
            return Math.min(maxTrack,Math.max(minTrack,target));
        }
        return Math.min(cueWidth,room);
    }
    function reserveMeasuredCue(cueWidth,cueMin,modelMin,room){
        if(room<=0)return 0;
        const cueFloor=Math.min(cueWidth,cueMin);
        if(cueFloor+modelMin>room+.25)return Math.min(cueWidth,room);
        return Math.min(cueWidth,Math.max(cueFloor,room-modelMin));
    }
    // Five-cell Examples and their shared Yes/No presentation. Original nodes
    // remain in place so playback closures and accessibility order are retained.
    function examples() {
        const prepared = [];
        const intrinsicTargets = [];
        const renderedTargets = [];
        document.querySelectorAll('.example-box table.drill-example-table,.example-box table.p73-example-table').forEach(table => {
            if (!table.getClientRects().length) return;
            if (!observed.has(table)) { resize.observe(table); observed.add(table); }
            const rows=[];
            table.querySelectorAll('tbody > tr').forEach(tr => {
                const cells=[...tr.children];
                if(cells.length===5) {
                    const combined=cells[4].matches('.practice12-example-model');
                    if(combined) cells[4].dataset.contentFlatten='true';
                    rows.push({owner:tr,label:cells[0],cue:cells[1],arrow:cells[2],audio:combined?cells[4].querySelector('button'):cells[3],model:combined?cells[4].lastElementChild:cells[4]});
                    if(combined) cells[3].dataset.contentEmpty='true';
                } else if(cells.length===4 && table.closest('.uebung00-page,.uebung11-page') && cells[0].matches('.drill-cue-cell') && cells[1].matches('.example-arrow-cell') && cells[2].matches('.example-audio-cell') && cells[3].matches('.example-model-cell')) {
                    rows.push({owner:tr,cue:cells[0],arrow:cells[1],audio:cells[2],model:cells[3]});
                } else if(cells.length===2 && cells[1].querySelector('.practice12-example-answer')) {
                    cells[1].dataset.contentFlatten='true';
                    cells[1].querySelectorAll('.practice12-example-answer').forEach((answer,index)=>{
                        answer.dataset.contentFlatten='true';
                        rows.push({owner:tr,label:index===0?cells[0]:null,audio:answer.querySelector('button'),model:answer.lastElementChild});
                    });
                }
            });
            const valid=rows.filter(r=>r.audio&&r.model);
            if(!valid.length)return;
            const naturalCue=Boolean(table.closest('.uebung00-page,.uebung11-page'));
            prepared.push({table,valid,naturalCue});
            for(const r of valid){
                if(r.label)intrinsicTargets.push(r.label);
                if(r.cue){
                    if(naturalCue){renderedTargets.push(r.cue,...cueUnits(r.cue));intrinsicTargets.push(r.cue);}
                    else intrinsicTargets.push(r.cue);
                }
                if(r.arrow)intrinsicTargets.push(r.arrow);
                if(r.audio)intrinsicTargets.push(r.audio);
                if(r.model)intrinsicTargets.push(r.model);
            }
        });
        batchIntrinsic(intrinsicTargets);
        batchRenderedIntrinsic(renderedTargets);
        for(const {table,valid,naturalCue} of prepared){
            table.classList.add('content-example-grid');
            valid.forEach(r=>['label','cue','arrow','audio','model'].forEach(k=>{if(r[k])r[k].dataset.contentExampleCell='true';}));
            const width=table.clientWidth,measuredGap=parseFloat(getComputedStyle(table).columnGap),gap=Number.isFinite(measuredGap)?measuredGap:4;
            const hasLabel=valid.some(r=>r.label);
            const label=Math.max(0,...valid.map(r=>r.label?intrinsic(r.label):0));
            const cue=Math.max(0,...valid.map(r=>r.cue?(naturalCue?renderedIntrinsic(r.cue):intrinsic(r.cue)):0));
            const arrow=Math.max(0,...valid.map(r=>r.arrow?intrinsic(r.arrow):0));
            const audio=Math.max(...valid.map(r=>intrinsic(r.audio)));
            const cueMinimum=Math.max(0,...valid.map(r=>r.cue?(naturalCue?cueMinimumWidth(r.cue):modelMinimum(r.cue)):0));
            const modelMax=Math.max(...valid.map(r=>intrinsic(r.model)));
            const modelMin=Math.max(...valid.map(r=>modelMinimum(r.model)));
            const essential=(hasLabel?label:0)+cueMinimum+arrow+audio+gap*(hasLabel?4:3);
            const compact=hasLabel&&essential>width+.25;
            const keepLabel=hasLabel&&!compact;
            const cueRoom=Math.max(0,width-audio-arrow-gap*(hasLabel?4:3)-(keepLabel?label:0));
            const cueTrack=naturalCue?reserveMeasuredCue(cue,cueMinimum,modelMin,cueRoom):balanceCueTrack(cue,cueMinimum,modelMax,modelMin,cueRoom);
            const cueCol=hasLabel?2:1,arrowCol=cueCol+1,audioCol=arrowCol+1,modelCol=audioCol+1;
            const tracks=[...(hasLabel?[compact?'0px':label+'px']:[]),cueTrack+'px',arrow+'px',audio+'px','minmax(0,1fr)'];
            table.classList.add('content-example-grid');
            table.style.setProperty('grid-template-columns',tracks.join(' '),'important');
            table.dataset.contentExample=compact?'label-above':'inline';
            let line=1,owner=null;
            function place(e,column,row,span=1){if(!e)return;e.dataset.contentExampleCell='true';e.style.setProperty('grid-column',column,'important');e.style.setProperty('grid-row',row+' / span '+span,'important');}
            for(const r of valid){
                if(owner!==r.owner){owner=r.owner;line=1;owner.dataset.contentExampleOwner='true';}
                if(compact&&r.label){place(r.label,'1 / -1',line++);}
                else place(r.label,hasLabel?'1':null,line);
                place(r.cue,String(cueCol),line);place(r.arrow,String(arrowCol),line);place(r.audio,String(audioCol),line);
                const modelWidth=modelMinimum(r.model);
                const remaining=width-(keepLabel?label:0)-cueTrack-arrow-audio-gap*(hasLabel?4:3);
                const inline=modelWidth<=remaining+.25;
                const belowColumn=intrinsic(r.model)>width-(compact||!hasLabel?0:label)-gap+.25?'1 / -1':`${cueCol} / -1`;
                place(r.model,inline?String(modelCol):belowColumn,inline?line:line+1);
                r.model.dataset.contentModel=inline?'inline':'below';
                line+=inline?1:2;
            }
            widths.set(table,width);
        }
    }
    function adaptiveExample(root,entries,premeasured=null,deferWrites=false) {
        // A decorative role image still represents a non-empty labelled role.
        const labelHasContent=label=>Boolean(label&&(label.textContent.trim()||label.querySelector('.conversation-role-icon[aria-label]')));
        const rows=entries.filter(e=>e.audio&&e.model);if(!rows.length)return () => {};
        if(!observed.has(root)){resize.observe(root);observed.add(root);}
        const rootClientWidth=premeasured?premeasured.clientWidth:root.clientWidth;
        const style=premeasured?null:getComputedStyle(root);
        const width=premeasured?premeasured.innerWidth:(rootClientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight));
        const gap=premeasured?premeasured.gap:(parseFloat(style.columnGap)||4);
        const maximum=(key,fn=intrinsic)=>Math.max(0,...rows.map(r=>r[key]?fn(r[key]):0));
        const labelWidth=maximum('label'),naturalCue=Boolean(root.closest('.practice00-page'));
        const templatePage=Boolean(root.closest('body.practice00-page[data-practice="0.0"]'));
        const cueWidth=maximum('cue',templatePage?renderedIntrinsic:intrinsic),cueMin=maximum('cue',templatePage?cueMinimumWidth:modelMinimum),arrowWidth=maximum('arrow');
        const isPractice82=Boolean(root.closest('.practice82-page')||document.body.classList.contains('practice82-page'));
        const audioWidth=isPractice82?Math.max(maximum('audio'),46.8):maximum('audio');
        const modelWidth=maximum('model'),modelMin=maximum('model',modelMinimum);
        const categories=entries.filter(e=>e.category).map(e=>e.category),categoryWidth=Math.max(0,...categories.map(e=>intrinsic(e,'category-inline')));
        let hasLabel=labelWidth>0,hasArrow=arrowWidth>0,hasCategory=categoryWidth>0;
        const required=()=> (hasCategory?categoryWidth+gap:0)+(hasLabel?labelWidth+gap:0)+cueMin+(hasArrow?arrowWidth+gap:0)+audioWidth+gap;
        if(required()>width+.25)hasCategory=false;
        if(required()>width+.25)hasLabel=false;
        const cueAbove=required()>width+.25;
        const fixed=(hasCategory?categoryWidth+gap:0)+(hasLabel?labelWidth+gap:0)+(hasArrow?arrowWidth+gap:0)+audioWidth+gap;
        const cueTrack=cueAbove?0:(naturalCue?reserveMeasuredCue(cueWidth,cueMin,modelMin,Math.max(0,width-fixed)):balanceCueTrack(cueWidth,cueMin,modelWidth,modelMin,Math.max(0,width-fixed)));
        const modelRoom=width-fixed-cueTrack-gap;
        const rowModelMins=new Map(rows.map(r=>[r.model,modelMinimum(r.model)]));
        const rowModelIntrinsics=new Map(rows.map(r=>[r.model,intrinsic(r.model)]));
        const hasModelTrack=!cueAbove&&rows.some(r=>rowModelMins.get(r.model)<=modelRoom+.25);
        const tracks=[];let catCol,labelCol,arrowCol;
        if(hasCategory){catCol=tracks.length+1;tracks.push(categoryWidth+'px');}
        if(hasLabel){labelCol=tracks.length+1;tracks.push(labelWidth+'px');}
        const cueCol=tracks.length+1;tracks.push(cueTrack+'px');
        if(hasArrow){arrowCol=tracks.length+1;tracks.push(arrowWidth+'px');}
        const audioCol=tracks.length+1;tracks.push(hasModelTrack?audioWidth+'px':`minmax(${audioWidth}px,1fr)`);
        const modelCol=tracks.length+1;if(hasModelTrack)tracks.push('minmax(0,1fr)');
        const apply = () => {
            root.classList.add('content-adaptive-example');
            rows.forEach(r=>['label','cue','arrow','audio','model'].forEach(k=>{if(r[k])r[k].dataset.contentAdaptiveCell=k;}));
            const previousTracks=root.style.gridTemplateColumns;
            root.style.setProperty('grid-template-columns',tracks.join(' '),'important');
            if(previousTracks!==root.style.gridTemplateColumns)exampleChanged=true;
            categories.forEach(e=>e.dataset.contentCategory=hasCategory?'inline':'above');
            root.dataset.contentAdaptive=cueAbove?'cue-above':hasLabel?'inline':'label-above';
            function place(e,column,row,span=1){if(!e)return;const nextRow=row+' / span '+span;if(e.style.gridColumn!==column||e.style.gridRow!==nextRow)exampleChanged=true;e.dataset.contentAdaptiveBox='true';e.style.setProperty('grid-column',column,'important');e.style.setProperty('grid-row',row+' / span '+span,'important');}
            let line=1,category=null,categoryStart=0;
            function finishCategory(){if(category&&hasCategory)place(category,String(catCol),categoryStart,line-categoryStart);}
            for(const entry of entries){
                if(entry.header){place(entry.header,cueCol+' / -1',line++);continue;}
                if(entry.divider){finishCategory();category=null;place(entry.divider,'1 / -1',line++);continue;}
                if(entry.category){finishCategory();category=entry.category;categoryStart=line;if(!hasCategory)place(category,'1 / -1',line++);continue;}
                if(entry.full){place(entry.full,'1 / -1',line++);continue;}
                const outerLine=line;
                if(entry.owner){
                    const owner=entry.owner,nextRow=outerLine+' / span 1';
                    if(owner.style.gridColumn!=='1 / -1'||owner.style.gridRow!==nextRow)exampleChanged=true;
                    owner.style.setProperty('grid-column','1 / -1','important');owner.style.setProperty('grid-row',nextRow,'important');
                    line=1;
                }
                if(entry.introOnly){if(!hasLabel&&labelHasContent(entry.label))place(entry.label,'1 / -1',line++);else place(entry.label,String(labelCol||1),line);place(entry.before,cueCol+' / -1',line++);line=outerLine+1;continue;}
                const r=entry;if(!r.audio||!r.model)continue;
                if(r.before&&r.before.textContent.trim()){if(!hasLabel&&labelHasContent(r.label))place(r.label,'1 / -1',line++);else place(r.label,String(labelCol||1),line);place(r.before,cueCol+' / -1',line++);}
                else if(!hasLabel&&labelHasContent(r.label))place(r.label,'1 / -1',line++);
                else place(r.label,hasLabel?String(labelCol):'1',line);
                if(cueAbove&&r.cue){place(r.cue,'1 / -1',line++);}
                else place(r.cue,String(cueCol),line);
                place(r.arrow,String(arrowCol||cueCol),line);place(r.audio,String(audioCol),line);
                const remaining=hasModelTrack?modelRoom:-1;
                const inline=hasModelTrack&&rowModelMins.get(r.model)<=remaining+.25;
                const offset=(hasCategory?categoryWidth+gap:0)+(hasLabel?labelWidth+gap:0);
                const start=rowModelIntrinsics.get(r.model)>width-offset+.25?(hasCategory?catCol+1:1):cueCol;
                place(r.model,inline?String(modelCol):start+' / -1',inline?line:line+1);
                r.model.dataset.contentModel=inline?'inline':'below';line=entry.owner?outerLine+1:line+(inline?1:2);
            }
            finishCategory();widths.set(root,rootClientWidth);
        };
        if(deferWrites)return {apply,cueTrack:cueAbove?width:cueTrack};
        apply();
        return {apply:()=>{},cueTrack:cueAbove?width:cueTrack};
    }
    function modernExamples(){
        const prepared = [];
        const intrinsicTargets = [];
        const renderedTargets = [];
        document.querySelectorAll('.p81-example').forEach(root=>{
            // The approved p82 concept adapter owns its 6px translation anchor.
            if(root.querySelector('.p82-concept-label'))return;
            const entries=[];
            const templatePage=Boolean(root.closest('body.practice00-page[data-practice="0.0"]'));
            for(const child of root.children){
                if(child.matches('.p83-example-header-row')){child.dataset.contentAdaptiveFlatten='true';child.querySelectorAll('[class*="spacer-col"]').forEach(e=>e.dataset.contentAdaptiveEmpty='true');entries.push({header:child.querySelector('.p83-example-header-cue')});}
                else if(child.matches('.p83-example-category')){entries.push({category:child});intrinsicTargets.push({element:child,presentation:'category-inline'});}
                else if(child.matches('.p83-example-divider'))entries.push({divider:child});
                else if(child.matches('.p81-example-row')){
                    child.dataset.contentAdaptiveOwner='true';
                    const entry={owner:child,label:child.querySelector(':scope > .example-label-title'),cue:child.querySelector(':scope > .p81-example-cue'),arrow:child.querySelector(':scope > .p81-arrow'),audio:child.querySelector(':scope > button'),model:child.querySelector(':scope > .p81-model-cell, :scope > .p81-model')};
                    entries.push(entry);
                    if(entry.label)intrinsicTargets.push(entry.label);
                    if(entry.cue){
                        if(templatePage){renderedTargets.push(entry.cue,...cueUnits(entry.cue));intrinsicTargets.push(entry.cue);}
                        else intrinsicTargets.push(entry.cue);
                        const degPrefix=entry.cue.querySelector(':scope > .p81-degree-cue-prefix');
                        const degTail=entry.cue.querySelector(':scope > .p81-degree-cue-tail');
                        if(degPrefix)intrinsicTargets.push(degPrefix);
                        if(degTail)intrinsicTargets.push(degTail);
                    }
                    if(entry.arrow)intrinsicTargets.push(entry.arrow);
                    if(entry.audio)intrinsicTargets.push(entry.audio);
                    if(entry.model){
                        intrinsicTargets.push(entry.model);
                        const directTrans=entry.model.querySelector(':scope > .translation-control:not([hidden])');
                        if(directTrans)intrinsicTargets.push(directTrans);
                        entry.model.querySelectorAll('.p96-ex3-model-line').forEach(line=>{
                            if(line.children[0])intrinsicTargets.push(line.children[0]);
                            const badge=line.querySelector('.tense-badge');
                            if(badge)intrinsicTargets.push(badge);
                            const trans=line.querySelector(':scope > .translation-control');
                            if(trans&&!trans.hidden)intrinsicTargets.push(trans);
                        });
                    }
                }
            }
            const style=getComputedStyle(root);
            const clientWidth=root.clientWidth;
            const innerWidth=clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight);
            const gap=parseFloat(style.columnGap)||4;
            prepared.push({root,entries,premeasured:{clientWidth,innerWidth,gap}});
        });
        batchIntrinsic(intrinsicTargets);
        batchRenderedIntrinsic(renderedTargets);
        const plans = prepared.map(({root,entries,premeasured}) => {
            const res = adaptiveExample(root,entries,premeasured,true);
            let degreePlan = null;
            if(root.matches('.p81-degree-example')){
                const cues=[...root.querySelectorAll('.p81-example-cue')];
                const prefixWidth=Math.max(...cues.map(c=>measures.get(c.querySelector('.p81-degree-cue-prefix'))?.width ?? intrinsic(c.querySelector('.p81-degree-cue-prefix'))));
                const tailWidth=Math.max(...cues.map(c=>measures.get(c.querySelector('.p81-degree-cue-tail'))?.width ?? intrinsic(c.querySelector('.p81-degree-cue-tail'))));
                const cueWidth=res.cueTrack || Math.min(...cues.map(c=>c.clientWidth));
                degreePlan={state:prefixWidth+tailWidth>cueWidth+.25?'stacked':'inline',tailWidth};
            }
            return {root,apply:res.apply,degreePlan};
        });
        return () => {
            for(const {root,apply,degreePlan} of plans){
                apply();
                if(degreePlan){
                    if(root.dataset.contentDegree!==degreePlan.state)exampleChanged=true;
                    root.dataset.contentDegree=degreePlan.state;
                    root.style.setProperty('--content-degree-tail',degreePlan.tailWidth+'px');
                }
            }
            const p83Prefixes=[];
            for(const {root} of plans){
                const prefix=root.querySelector('.p83-header-prefix'),cue=root.querySelector('.p81-example-cue'),targets=cue?.querySelectorAll('.target-word');
                if(prefix&&targets?.length>1)p83Prefixes.push({prefix,cue,targets});
            }
            const p83Widths=p83Prefixes.map(({cue,targets})=>{
                const r=cue.getBoundingClientRect(),t=targets[1].getBoundingClientRect();
                return (Math.abs(t.y-targets[0].getBoundingClientRect().y)<2?Math.max(0,t.x-r.x):0)+'px';
            });
            p83Prefixes.forEach(({prefix},i)=>{prefix.style.width=p83Widths[i];});
        };
    }
    function sceneExamples(){
        document.querySelectorAll('.p21-which-models,.p2x-price-example,.p2x-food-example,.p23-conversation-models').forEach(root=>{
            const entries=[];
            for(const child of root.children){
                if(child.matches('.p2x-picture')){entries.push({full:child});continue;}
                if(child.matches('.p21-which-model-line')){
                    if(!child.querySelector('.p21-which-cue')){entries.push({full:child});continue;}
                    child.dataset.contentAdaptiveOwner='true';const c=[...child.children];entries.push({owner:child,label:c[0],cue:c[1],arrow:c[2],audio:c[3],model:c[4]});
                } else if(child.matches('.p22-conversation-line')){
                    child.dataset.contentAdaptiveOwner='true';child.querySelector('.p22-cue-arrow').dataset.contentAdaptiveFlatten='true';
                    entries.push({owner:child,label:child.firstElementChild,cue:child.querySelector('.p22-example-cue'),arrow:child.querySelector('.p22-example-arrow'),audio:child.querySelector(':scope > button'),model:child.querySelector(':scope > .lesson2-translated-model') || child.lastElementChild});
                } else if(child.matches('.p21-model-line')){
                    child.dataset.contentAdaptiveOwner='true';const label=child.querySelector('.p23-model-speaker'),before=child.querySelector('.p23-model-intro');
                    const audio=child.querySelector('.p23-example-audio');
                    if(audio)entries.push({owner:child,label,before,cue:child.querySelector('.p23-example-cue'),audio,model:child.querySelector('.p23-model-answer')});
                    else if(before?.textContent.trim())entries.push({owner:child,introOnly:true,label,before});
                }
            }
            adaptiveExample(root,entries);
        });
    }
    function degreeGuides(){
        const roots=[...document.querySelectorAll('.p81-degree-scale')];
        if(!roots.length)return () => {};
        const markTargets=[];
        for(const root of roots){
            if(!observed.has(root)){resize.observe(root);observed.add(root);}
            for(const p of root.children)markTargets.push(p.querySelector('.p81-degree-marks')||p);
        }
        batchIntrinsic(markTargets);
        const plans=roots.map(root=>{
            const points=[...root.children],style=getComputedStyle(root),gap=parseFloat(style.columnGap)||0;
            const rootClientWidth=root.clientWidth;
            const available=rootClientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight);
            const needed=Math.max(...points.map(p=>Math.max(modelMinimum(p),intrinsic(p.querySelector('.p81-degree-marks')||p))));
            const count=Math.max(1,Math.min(points.length,Math.floor((available+gap)/(needed+gap))));
            return {root,points,count,rootClientWidth};
        });
        return () => {
            for(const {root,points,count,rootClientWidth} of plans){
                root.classList.add('content-degree-guide');points.forEach(p=>p.dataset.contentAdaptiveBox='true');
                root.style.gridTemplateColumns=`repeat(${count},minmax(0,1fr))`;widths.set(root,rootClientWidth);
            }
        };
    }
    // Photograph controls keep each zone/speaker group intact; only the number
    // of whole groups per row changes with the space actually available.
    function photographControls(){
        document.querySelectorAll('.p2x-audio-grid,.p2x-compact-audio,.p23-city-audio').forEach(root=>{
            if(!observed.has(root)){resize.observe(root);observed.add(root);}
            if(!root.getClientRects().length){widths.set(root,0);return;}
            const units=[...root.children].filter(e=>e.getClientRects().length);
            if(!units.length)return;
            const style=getComputedStyle(root),gap=parseFloat(style.columnGap)||0;
            const available=root.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight);
            // These controls retain their existing media-dependent button size.
            // Re-measure it rather than caching an earlier media rule's font.
            const natural=Math.max(...units.map(e=>{measures.delete(e);return intrinsic(e,undefined,true);}));
            const count=Math.max(1,Math.min(units.length,Math.floor((available+gap)/(natural+gap))));
            root.classList.add('content-photograph-controls');root.dataset.contentColumns=String(count);
            root.style.gridTemplateColumns=`repeat(${count},minmax(0,1fr))`;
            widths.set(root,root.clientWidth);
        });
    }
    // Approved narrow-scene fallback: preserve the original callout node,
    // photograph, type and wording; dock only when its text collides with prices.
    function foodCallouts(){
        document.querySelectorAll('.p2x-food-example .p21-which-guide').forEach(guide=>{
            const picture=guide.closest('.p2x-picture'),stage=picture?.querySelector('.p2x-stage');
            if(!stage)return;
            let record=callouts.get(guide);
            if(!record){record={parent:guide.parentElement,next:guide.nextSibling,key:null};callouts.set(guide,record);}
            const frame=stage.getBoundingClientRect();
            const key=[frame.width,frame.height,getComputedStyle(guide).font,fontRevision].join('|');
            if(record.key===key)return;
            if(guide.classList.contains('content-docked-guide')){
                guide.classList.remove('content-docked-guide');
                record.parent.insertBefore(guide,record.next?.parentElement===record.parent?record.next:null);
            }
            const labels=[...guide.querySelectorAll('.p21-question-sound,.p21-question-description')].map(e=>e.getBoundingClientRect());
            const prices=[...picture.querySelectorAll('.p2x-price')].map(e=>e.getBoundingClientRect());
            const collision=labels.some(a=>prices.some(b=>Math.min(a.right,b.right)>Math.max(a.left,b.left)+.25&&Math.min(a.bottom,b.bottom)>Math.max(a.top,b.top)+.25));
            const outside=labels.some(r=>r.left<frame.left-.25||r.right>frame.right+.25||r.top<frame.top-.25||r.bottom>frame.bottom+.25);
            if(collision||outside){picture.append(guide);guide.classList.add('content-docked-guide');}
            record.key=key;
        });
    }
    function refresh() {
        queued = false;
        observer.disconnect();
        for (const element of observed) if (!element.isConnected) { resize.unobserve(element); observed.delete(element); }
        const applyRecordings = recordings();
        const applyInlineActions = inlineActions();
        const applyModernExamples = modernExamples();
        const applyDegreeGuides = degreeGuides();
        observed.forEach(e=>fonts.set(e,getComputedStyle(e).font));
        applyRecordings();
        applyInlineActions();
        applyModernExamples();
        applyDegreeGuides();
        examples();
        sceneExamples();
        photographControls();
        foodCallouts();
        if(exampleChanged){exampleChanged=false;document.dispatchEvent(new Event('content-layout'));schedule();}
        observer.observe(document.body, {childList: true, subtree: true, characterData: true});
    }
    function schedule() { if (!queued) { queued = true; requestAnimationFrame(refresh); } }
    const observer = new MutationObserver(records => {
        if (records.some(r => {
            const target=r.target.nodeType===Node.ELEMENT_NODE?r.target:r.target.parentElement;
            if (target?.closest('.ex-audio-btn,.drill-listen-btn,.drill-record-btn,.play-recording-btn,.recording-actions > button,.p81-example-row > button')) return false;
            const sharedContent=target?.closest('.prompt-label,.drill-cue-cell,.recording-actions,.example-box');
            const targetResult=document.body.matches('body.practice00-page[data-practice="0.0"],body.uebung00-page,body.practice82-page,body.practice96-page,body.uebung11-page')&&target?.closest('.recording-result,.result-text');
            return sharedContent||targetResult||[...r.addedNodes].some(n=>n.nodeType===Node.ELEMENT_NODE&&(n.matches('table.recording-table,.example-box')||n.querySelector('table.recording-table,.example-box')));
        })) schedule();
    });
    const resize = new ResizeObserver(entries => {
        if (entries.some(e => Math.abs(e.target.clientWidth - (widths.get(e.target) ?? -1)) > .25 || fonts.get(e.target)!==getComputedStyle(e.target).font)) schedule();
    });
    document.addEventListener('change', schedule);
    // Natural measurements do not depend on viewport width. Content/value keys and
    // font-load invalidation own the cache; resize only recomputes track allocation.
    window.addEventListener('resize', schedule);
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', schedule);
    else schedule();
    function invalidateFontCaches() {
        measures = new WeakMap();
        renderedMeasures = new WeakMap();
        minimums = new WeakMap();
        intrinsicCache.clear();
        renderedCache.clear();
        minimumCache.clear();
        fontRevision++;
        schedule();
    }
    document.fonts.ready.then(invalidateFontCaches);
    document.fonts.addEventListener('loadingdone', invalidateFontCaches);
})();

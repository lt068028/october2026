// Shared static model-sentence translation UI controls.
// Exposes window.DrillTranslation with language presets, localStorage persistence,
// and single document-level menu dismissal across all managers.
(function (root) {
    "use strict";

    const STORAGE_KEY = "october2026.translationLanguage";
    const PRESETS = Object.freeze({
        german: Object.freeze([
            Object.freeze({ id: "en", label: "English" }),
            Object.freeze({ id: "ja", label: "Japanese" }),
            Object.freeze({ id: "it", label: "Italiano" }),
            Object.freeze({ id: "fr", label: "Français" }),
            Object.freeze({ id: "es", label: "Español" })
        ]),
        japanese: Object.freeze([
            Object.freeze({ id: "en", label: "English" }),
            Object.freeze({ id: "de", label: "Deutsch" }),
            Object.freeze({ id: "it", label: "Italiano" }),
            Object.freeze({ id: "fr", label: "Français" }),
            Object.freeze({ id: "es", label: "Español" })
        ])
    });

    const activeManagers = new Set();
    let dismissalInstalled = false;

    function installDocumentDismissal() {
        if (dismissalInstalled || typeof document === "undefined") return;
        dismissalInstalled = true;
        document.addEventListener("click", () => {
            activeManagers.forEach(manager => manager.closeMenus());
        });
        document.addEventListener("keydown", event => {
            if (event.key === "Escape") {
                activeManagers.forEach(manager => manager.closeMenus());
            }
        });
    }

    function node(tag, className = "", text = "") {
        const el = document.createElement(tag);
        if (className) el.className = className;
        if (text) el.textContent = text;
        return el;
    }

    // Google Material Symbols Dictionary (Outlined, 24px, weight 400; Apache-2.0).
    function createIcon() {
        const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("width", "20");
        svg.setAttribute("height", "20");
        svg.setAttribute("viewBox", "0 -960 960 960");
        svg.setAttribute("aria-hidden", "true");
        svg.setAttribute("focusable", "false");
        svg.classList.add("translation-icon", "translation-icon-dictionary");
        const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
        path.setAttribute("fill", "currentColor");
        path.setAttribute("d", "M160-391h45l23-66h104l24 66h44l-97-258h-46l-97 258Zm81-103 38-107h2l38 107h-78Zm319-70v-68q33-14 67.5-21t72.5-7q26 0 51 4t49 10v64q-24-9-48.5-13.5T700-600q-38 0-73 9.5T560-564Zm0 220v-68q33-14 67.5-21t72.5-7q26 0 51 4t49 10v64q-24-9-48.5-13.5T700-380q-38 0-73 9t-67 27Zm0-110v-68q33-14 67.5-21t72.5-7q26 0 51 4t49 10v64q-24-9-48.5-13.5T700-490q-38 0-73 9.5T560-454ZM260-320q47 0 91.5 10.5T440-278v-394q-41-24-87-36t-93-12q-36 0-71.5 7T120-692v396q35-12 69.5-18t70.5-6Zm260 42q44-21 88.5-31.5T700-320q36 0 70.5 6t69.5 18v-396q-33-14-68.5-21t-71.5-7q-47 0-93 12t-87 36v394Zm-40 118q-48-38-104-59t-116-21q-42 0-82.5 11T100-198q-21 11-40.5-1T40-234v-482q0-11 5.5-21T62-752q46-24 96-36t102-12q58 0 113.5 15T480-740q51-30 106.5-45T700-800q52 0 102 12t96 36q11 5 16.5 15t5.5 21v482q0 23-19.5 35t-40.5 1q-37-20-77.5-31T700-240q-60 0-116 21t-104 59ZM280-499Z");
        svg.append(path);
        return svg;
    }

    function createManager(options = {}) {
        const languages = Array.isArray(options.languages) && options.languages.length
            ? options.languages
            : (PRESETS[options.preset] || PRESETS.japanese);
        const storageKey = options.storageKey || STORAGE_KEY;
        const idPrefix = options.idPrefix || "translation-tip";
        const canToggleMenu = typeof options.canToggleMenu === "function" ? options.canToggleMenu : null;

        let currentLanguage = languages[0].id;
        let sequence = 0;
        const controls = new Set();
        const eligible = new Set();

        function selectedLanguage() {
            try {
                const stored = typeof localStorage !== "undefined" ? localStorage.getItem(storageKey) : null;
                if (languages.some(item => item.id === stored)) {
                    currentLanguage = stored;
                }
            } catch (_) {}
            return currentLanguage;
        }
        selectedLanguage();

        function closeMenus(except = null) {
            controls.forEach(control => {
                if (control === except) return;
                control.menu.hidden = true;
                control.trigger.setAttribute("aria-expanded", "false");
            });
        }

        function refreshAll() {
            controls.forEach(control => control.refresh());
        }

        function setLanguage(languageId) {
            if (!languages.some(item => item.id === languageId)) return;
            currentLanguage = languageId;
            try {
                if (typeof localStorage !== "undefined") {
                    localStorage.setItem(storageKey, languageId);
                }
            } catch (_) {}
            closeMenus();
            refreshAll();
        }

        function markEligible(key) {
            if (key) eligible.add(key);
        }

        function isEligible(key) {
            return Boolean(key && eligible.has(key));
        }

        function removeControl(control) {
            if (!control) return;
            if (control.menu) control.menu.hidden = true;
            if (control.trigger) control.trigger.setAttribute("aria-expanded", "false");
            controls.delete(control);
        }

        function clearControls() {
            closeMenus();
            controls.clear();
        }

        function createControl(key, getText, visible = true) {
            let eligibilityKey = key;
            let isVisible = Boolean(visible);

            const parent = node("span", "translation-control notranslate");
            const host = node("span", "tooltip-wrap translation-tooltip");
            const trigger = node("span", "target-word translation-trigger");
            trigger.tabIndex = 0;
            trigger.setAttribute("role", "button");
            trigger.setAttribute("aria-label", "Translation");
            trigger.setAttribute("aria-expanded", "false");
            trigger.dataset.translationIcon = "dictionary";

            const tipId = `${idPrefix}-${++sequence}`;
            trigger.setAttribute("aria-describedby", tipId);
            trigger.append(createIcon());

            const tip = node("span", "tooltip-tip");
            tip.id = tipId;
            tip.setAttribute("role", "tooltip");
            host.append(trigger, tip);

            const menu = node("span", "translation-language-menu");
            menu.hidden = true;
            menu.setAttribute("role", "group");
            menu.setAttribute("aria-label", "Translation language");

            const refresh = () => {
                const active = languages.find(item => item.id === selectedLanguage()) || languages[0];
                tip.textContent = String(getText(active.id) || "");
                tip.setAttribute("lang", active.id);
                menu.querySelectorAll("button[data-language]").forEach(option => {
                    option.setAttribute("aria-pressed", String(option.dataset.language === active.id));
                });
                host.dataset.translationKey = eligibilityKey;
                parent.hidden = !isVisible && !eligible.has(eligibilityKey);
                if (typeof window !== "undefined") {
                    window.DrillTooltips?.position(host, tip);
                }
            };

            languages.forEach(language => {
                const option = node("button", "translation-language-option", language.label);
                option.type = "button";
                option.dataset.language = language.id;
                option.setAttribute("aria-pressed", "false");
                option.addEventListener("click", event => {
                    event.stopPropagation();
                    if (canToggleMenu && !canToggleMenu()) {
                        closeMenus();
                        return;
                    }
                    setLanguage(language.id);
                });
                menu.append(option);
            });

            const toggleMenu = event => {
                event.preventDefault();
                event.stopPropagation();
                if (canToggleMenu && !canToggleMenu()) {
                    closeMenus();
                    return;
                }
                const shouldOpen = menu.hidden;
                activeManagers.forEach(manager => manager.closeMenus(parent));
                menu.hidden = !shouldOpen;
                trigger.setAttribute("aria-expanded", String(shouldOpen));
            };

            trigger.addEventListener("click", toggleMenu);
            trigger.addEventListener("keydown", event => {
                if (event.key === "Enter" || event.key === " ") {
                    toggleMenu(event);
                } else if (event.key === "Escape") {
                    closeMenus();
                }
            });

            parent.append(host, menu);
            parent.menu = menu;
            parent.trigger = trigger;
            parent.refresh = refresh;
            parent.setVisible = value => {
                isVisible = Boolean(value);
                refresh();
            };
            parent.setEligibilityKey = nextKey => {
                eligibilityKey = nextKey;
                refresh();
            };

            controls.add(parent);
            parent.refresh();
            return parent;
        }

        const manager = {
            languages,
            storageKey,
            selectedLanguage,
            setLanguage,
            createControl,
            removeControl,
            markEligible,
            isEligible,
            clearControls,
            refreshAll,
            closeMenus,
            destroy() {
                clearControls();
                activeManagers.delete(manager);
            }
        };

        installDocumentDismissal();
        activeManagers.add(manager);
        return manager;
    }

    const api = {
        STORAGE_KEY,
        PRESETS,
        createIcon,
        createManager
    };

    if (typeof root !== "undefined") {
        root.DrillTranslation = api;
    }
    if (typeof module !== "undefined" && module.exports) {
        module.exports = api;
    }
})(typeof window !== "undefined" ? window : globalThis);

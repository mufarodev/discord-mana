import { computeFloatingPosition, floatingAutoUpdate, focusFirstOrContainer, getTabbableElements, } from "@mana/core";
export const focusLock = (node, initial) => {
    let opts = { enabled: true, restoreFocus: true, ...initial };
    let prevActive = null;
    function onKeyDown(e) {
        if (!opts.enabled || e.key !== "Tab")
            return;
        const tabbables = getTabbableElements(node);
        if (tabbables.length === 0) {
            e.preventDefault();
            node.focus();
            return;
        }
        const first = tabbables[0];
        const last = tabbables[tabbables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
        }
        else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
        }
    }
    function activate() {
        if (typeof document === "undefined" || !opts.enabled)
            return;
        prevActive = document.activeElement;
        if (!node.contains(prevActive)) {
            focusFirstOrContainer(node);
        }
        node.addEventListener("keydown", onKeyDown);
    }
    function deactivate() {
        node.removeEventListener("keydown", onKeyDown);
        if (opts.restoreFocus && prevActive && typeof prevActive.focus === "function") {
            prevActive.focus();
        }
        prevActive = null;
    }
    activate();
    return {
        update(next) {
            const wasEnabled = opts.enabled;
            opts = { enabled: true, restoreFocus: true, ...next };
            if (!wasEnabled && opts.enabled)
                activate();
            else if (wasEnabled && !opts.enabled)
                deactivate();
        },
        destroy() {
            deactivate();
        },
    };
};
export const floating = (node, initial) => {
    let opts = initial;
    let cleanup = null;
    function start() {
        cleanup?.();
        cleanup = null;
        if (!opts.anchor || typeof window === "undefined")
            return;
        const anchor = opts.anchor;
        const update = () => {
            void computeFloatingPosition(anchor, node, {
                placement: opts.placement ?? "bottom-start",
                spacing: opts.spacing ?? 6,
            }).then((pos) => {
                node.style.position = "fixed";
                node.style.left = `${pos.x}px`;
                node.style.top = `${pos.y}px`;
                if (opts.matchWidth) {
                    node.style.minWidth = `${anchor.getBoundingClientRect().width}px`;
                }
            });
        };
        cleanup = floatingAutoUpdate(anchor, node, update);
    }
    start();
    return {
        update(next) {
            opts = next;
            start();
        },
        destroy() {
            cleanup?.();
        },
    };
};
export const portal = (node, target = true) => {
    function move(t) {
        if (typeof document === "undefined" || !t)
            return;
        const dest = t === true ? document.body : t;
        if (node.parentNode !== dest)
            dest.appendChild(node);
    }
    move(target);
    return {
        update(next) {
            move(next);
        },
        destroy() {
            node.remove();
        },
    };
};

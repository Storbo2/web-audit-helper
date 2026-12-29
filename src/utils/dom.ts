export function getCssSelector(el: Element): string {
    if (!(el instanceof Element)) return "";

    const escapeIdentifier = (value: string): string => {
        if (typeof globalThis.CSS?.escape === "function") return globalThis.CSS.escape(value);
        return Array.from(value).map((char, index) => {
            const code = char.codePointAt(0) ?? 0;
            if (code === 0) return "�";
            if ((code >= 1 && code <= 31) || code === 127 || (index === 0 && /\d/.test(char)) || (index === 1 && value[0] === "-" && /\d/.test(char))) {
                return `\\${code.toString(16)} `;
            }
            if (index === 0 && char === "-" && value.length === 1) return "\\-";
            if (/[a-zA-Z0-9_-]/.test(char) || code >= 128) return char;
            return `\\${char}`;
        }).join("");
    };

    const id = (el as HTMLElement).id;
    if (id) return `#${escapeIdentifier(id)}`;

    const parts: string[] = [];
    let curr: Element | null = el;

    while (curr && curr.nodeType === 1 && parts.length < 4) {
        let part = curr.nodeName.toLowerCase();

        // SVGElement.className is an SVGAnimatedString in Chromium, not a string.
        const rawClassName = curr.getAttribute("class") ?? "";
        const className = rawClassName.trim();
        if (className) {
            const first = className.split(/\s+/)[0];
            if (first) part += `.${escapeIdentifier(first)}`;
        }

        const parent = curr.parentElement;
        if (parent) {
            const siblings = Array.from(parent.children).filter(
                c => c.nodeName === curr!.nodeName
            );
            if (siblings.length > 1) {
                const index = siblings.indexOf(curr) + 1;
                part += `:nth-of-type(${index})`;
            }
        }

        parts.unshift(part);
        curr = curr.parentElement;
    }

    return parts.join(" > ");
}

const WAH_IGNORE_SELECTOR = "[data-wah-ignore]";

export function isWahIgnored(el: Element | null): boolean {
    if (!el) return false;
    return !!el.closest(WAH_IGNORE_SELECTOR);
}

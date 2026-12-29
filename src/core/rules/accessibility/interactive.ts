import type { AuditIssue } from "../../types";
import { getCssSelector } from "../../../utils/dom";
import { RULE_IDS } from "../../config/ruleIds";
import { shouldIgnore } from "./helpers";

function hasDeclaredVisibleFocusRule(el: HTMLElement): boolean {
    const inspectRules = (rules: CSSRuleList): boolean => {
        for (const rule of Array.from(rules)) {
            if ("selectorText" in rule && "style" in rule) {
                const styleRule = rule as CSSStyleRule;
                if (!styleRule.selectorText.includes(":focus-visible")) continue;

                const baseSelectors = styleRule.selectorText
                    .split(",")
                    // Match the target independently of its current focus state;
                    // the rule is checking a declared keyboard-focus alternative.
                    .map((selector) => selector.replace(/:focus-visible/g, "").trim());
                let matches = false;
                try {
                    matches = baseSelectors.some((selector) => el.matches(selector));
                } catch { /* Ignore selectors that cannot be evaluated after pseudo-class removal. */ }
                if (!matches) continue;

                const declaration = styleRule.style;
                const outlineVisible = declaration.outlineStyle !== "none" &&
                    (declaration.outlineStyle !== "" || parseFloat(declaration.outlineWidth) > 0);
                const boxShadowVisible = declaration.boxShadow !== "" && declaration.boxShadow !== "none";
                const borderVisible = parseFloat(declaration.borderWidth) > 0 && declaration.borderStyle !== "none";
                const backgroundVisible = declaration.backgroundColor !== "" && declaration.backgroundColor !== "transparent";
                if (outlineVisible || boxShadowVisible || borderVisible || backgroundVisible) return true;
                continue;
            }

            if ("cssRules" in rule) {
                try {
                    if (inspectRules((rule as CSSGroupingRule).cssRules)) return true;
                } catch { /* A cross-origin stylesheet can hide its rules. */ }
            }
        }
        return false;
    };

    for (const sheet of Array.from(document.styleSheets)) {
        try {
            if (inspectRules(sheet.cssRules)) return true;
        } catch { /* Cross-origin CSS is not readable by page scripts. */ }
    }
    return false;
}

export function checkNestedInteractiveElements(): AuditIssue[] {
    const issues: AuditIssue[] = [];
    const interactiveSelectors = "a, button, input, select, textarea, [role='button'], [role='link']";

    document.querySelectorAll(interactiveSelectors).forEach((parent) => {
        if (shouldIgnore(parent)) return;
        const nested = parent.querySelectorAll(interactiveSelectors);
        if (nested.length === 0) return;

        issues.push({
            rule: RULE_IDS.accessibility.nestedInteractive,
            message: `Interactive element contains nested interactive elements`,
            severity: "warning",
            category: "accessibility",
            element: parent as HTMLElement,
            selector: getCssSelector(parent)
        });
    });

    return issues;
}

export function checkFocusNotVisible(sampleLimit: number = 100): AuditIssue[] {
    const issues: AuditIssue[] = [];

    const selectors = "button, a[href], input, select, textarea";
    const sample = Array.from(document.querySelectorAll(selectors))
        .slice(0, Math.max(1, sampleLimit));

    sample.forEach((el) => {
        if (shouldIgnore(el)) return;

        const htmlEl = el as HTMLElement;
        const style = window.getComputedStyle(htmlEl);

        const hasInlineOutlineNone = htmlEl.style.outline === "none" || htmlEl.style.outlineWidth === "0" || htmlEl.style.outlineWidth === "0px";
        const hasNoFocusClass = htmlEl.classList.contains("no-focus") ||
            htmlEl.classList.contains("no-outline") ||
            htmlEl.classList.contains("outline-none");

        if (hasInlineOutlineNone || hasNoFocusClass) {
            if (hasDeclaredVisibleFocusRule(htmlEl)) return;
            const boxShadow = style.boxShadow;
            const border = style.border;

            if (boxShadow === "none" && !border.includes("px solid")) {
                issues.push({
                    rule: RULE_IDS.accessibility.focusNotVisible,
                    message: "Element has outline explicitly disabled with no visible focus alternative",
                    severity: "warning",
                    category: "accessibility",
                    element: htmlEl,
                    selector: getCssSelector(el)
                });
            }
        }
    });

    return issues;
}

export function checkClickWithoutKeyboard(): AuditIssue[] {
    const issues: AuditIssue[] = [];

    const nonInteractiveTags = ["div", "span", "p", "img", "li", "td", "th", "section", "article", "aside", "header", "footer", "nav"];

    document.querySelectorAll("[onclick]").forEach((el) => {
        if (shouldIgnore(el)) return;

        const tag = el.tagName.toLowerCase();

        if (tag === "button" || tag === "a" || tag === "input" || tag === "select" || tag === "textarea") {
            return;
        }

        const role = el.getAttribute("role");
        if (role === "button" || role === "link") {
            const hasKeyHandler = el.hasAttribute("onkeydown") || el.hasAttribute("onkeypress") || el.hasAttribute("onkeyup");
            if (hasKeyHandler) return;
        }

        const hasKeyHandler = el.hasAttribute("onkeydown") || el.hasAttribute("onkeypress") || el.hasAttribute("onkeyup");

        if (!hasKeyHandler && nonInteractiveTags.includes(tag)) {
            issues.push({
                rule: RULE_IDS.accessibility.clickWithoutKeyboard,
                message: `Element with onclick lacks keyboard support. Add onkeydown/onkeypress or use a <button> tag`,
                severity: "warning",
                category: "accessibility",
                element: el as HTMLElement,
                selector: getCssSelector(el)
            });
        }
    });

    return issues;
}

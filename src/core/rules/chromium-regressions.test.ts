import { beforeEach, describe, expect, it } from "vitest";
import { checkMissingAlt } from "./accessibility/media";
import { checkControlsWithoutIdOrName } from "./accessibility/forms";
import { checkFocusNotVisible } from "./accessibility/interactive";
import { checkScriptWithoutDefer } from "./performance/css";
import { checkImageMissingDimensions } from "./performance/media/images";
import { checkLargeFixedWidths } from "./responsive/layout";
import { checkMetaRobotsNoindex } from "./seo/meta";
import { getCssSelector } from "../../utils/dom";

describe("Chromium discrepancy regressions", () => {
    beforeEach(() => {
        document.head.innerHTML = "";
        document.body.innerHTML = "";
    });

    it("accepts decorative and redundant empty-alt images, while reporting missing alt on informative and sole-link images", () => {
        document.body.innerHTML = `
            <img id="decorative" alt="" src="logo.svg">
            <img id="informative" src="chart.svg">
            <a id="image-only" href="/"><img src="logo.svg"></a>
            <a id="text-and-image" href="/about"><img alt="" src="logo.svg">About</a>
            <a id="named-parent" aria-label="Home" href="/"><img alt="" src="logo.svg"></a>
        `;

        const issues = checkMissingAlt();
        const isWithin = (selector: string) => issues.some((issue) => (issue.element as Element).closest(selector));
        expect(isWithin("#informative")).toBe(true);
        expect(isWithin("#image-only")).toBe(true);
        expect(isWithin("#decorative")).toBe(false);
        expect(isWithin("#text-and-image")).toBe(false);
        expect(isWithin("#named-parent")).toBe(false);
    });

    it("does not treat aria-label or associated labels as a missing accessible name", () => {
        document.body.innerHTML = `
            <input aria-label="Search">
            <label><input id="wrapped"></label>
            <label for="by-for">Name</label><input id="by-for">
            <input>
        `;
        const issues = checkControlsWithoutIdOrName();
        expect(issues).toHaveLength(1);
        expect(issues[0]?.element?.hasAttribute("aria-label")).toBe(false);
        expect(issues[0]?.severity).toBe("recommendation");
    });

    it("does not call nomodule scripts render blocking in the modern runtime", () => {
        document.head.innerHTML = `
            <script id="legacy" src="/legacy.js" nomodule></script>
            <script id="blocking" src="/blocking.js"></script>
        `;
        const issues = checkScriptWithoutDefer();
        expect(issues).toHaveLength(1);
        expect(issues[0]?.selector).toBe("#blocking");
    });

    it("ignores wide content held inside an intentional horizontal scroller", () => {
        document.body.innerHTML = `<div id="scroller" style="width:390px;overflow-x:auto"><div id="track" style="width:1374px;height:1px"></div></div>`;
        const scroller = document.querySelector("#scroller")!;
        Object.defineProperties(scroller, {
            clientWidth: { configurable: true, value: 390 },
            scrollWidth: { configurable: true, value: 1374 }
        });
        expect(checkLargeFixedWidths().some((issue) => issue.selector === "#track")).toBe(false);
    });

    it("generates queryable selectors for SVG nodes", () => {
        document.body.innerHTML = `<svg><text class="tick label">2026</text></svg>`;
        const node = document.querySelector("svg text")!;
        const selector = getCssSelector(node);
        expect(selector).not.toContain("[object Object]");
        expect(document.querySelector(selector)).toBe(node);
    });

    it("keeps noindex descriptive and non-error severity", () => {
        document.head.innerHTML = `<meta name="robots" content="noindex,follow">`;
        const [issue] = checkMetaRobotsNoindex();
        expect(issue?.severity).toBe("recommendation");
        expect(issue?.message).toContain("indexing policy");
    });

    it("recognizes a declared focus-visible alternative and reserved image container", () => {
        document.head.innerHTML = `<style>
            .outline-none { outline: none; }
            .outline-none:focus-visible { outline: 3px solid blue; }
            .frame { position: relative; width: 100px; height: 80px; }
            .cover { position: absolute; inset: 0; width: 100%; height: 100%; }
            .unreserved { position: absolute; width: 100px; height: 80px; }
        </style>`;
        document.body.innerHTML = `
            <button class="outline-none" id="focus-target">Run</button>
            <div class="frame"><img class="cover" id="reserved" src="late.svg"></div>
            <div><img class="unreserved" id="unreserved" src="late.svg"></div>
        `;
        expect(checkFocusNotVisible().some((issue) => issue.selector === "#focus-target")).toBe(false);
        const imageSelectors = checkImageMissingDimensions().map((issue) => issue.selector);
        expect(imageSelectors).not.toContain("#reserved");
        expect(imageSelectors).toContain("#unreserved");
    });
});

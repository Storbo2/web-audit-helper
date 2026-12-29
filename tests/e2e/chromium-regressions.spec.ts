import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { expect, test } from "@playwright/test";

test("real Chromium regressions: semantics, layout, focus, SVG and CLS", async ({ page, browser }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const response = await page.goto("/tests/fixtures/chromium-regressions.html");
    expect(response?.status()).toBe(200);
    await page.waitForLoadState("load");
    expect(await page.evaluate(() => (window as Window & { __nomoduleExecuted?: boolean }).__nomoduleExecuted)).toBeUndefined();
    expect(await page.evaluate(() => (window as Window & { __blockingExecuted?: boolean }).__blockingExecuted)).toBe(true);

    await page.keyboard.press("Tab");
    await expect(page.locator("#focus-target")).toBeFocused();
    const focusEvidence = await page.locator("#focus-target").evaluate((el) => {
        const style = getComputedStyle(el);
        return { outlineStyle: style.outlineStyle, outlineWidth: style.outlineWidth };
    });
    expect(focusEvidence.outlineStyle).toBe("solid");
    expect(parseFloat(focusEvidence.outlineWidth)).toBeGreaterThan(0);

    await page.addScriptTag({ path: resolve("dist/external-runtime.iife.js") });
    const audit = await page.evaluate(async () => {
        const runtime = (window as Window & { WAHExternalRuntime?: { runHeadlessWAH: (config: Record<string, unknown>) => Promise<{ issues: Array<Record<string, unknown>>; score: number } | undefined> } }).WAHExternalRuntime;
        const result = await runtime?.runHeadlessWAH({ logs: false, logLevel: "none", locale: "en", scoringMode: "normal" });
        if (!result) throw new Error("WAH returned no result in the Chromium fixture");
        return {
            score: result.score,
            findings: result.issues.map(({ rule, message, severity, selector }) => ({ rule, message, severity, selector }))
        };
    });

    const has = (rule: string, selector: string) => audit.findings.some((finding) => finding.rule === rule && finding.selector === selector);
    expect(has("ACC-02", "#informative-image")).toBe(true);
    expect(has("ACC-02", "#link-image")).toBe(true);
    expect(audit.findings.some((finding) => finding.rule === "ACC-02" && ["#decorative-image", "#text-image-link img"].includes(String(finding.selector)))).toBe(false);
    expect(audit.findings.some((finding) => finding.rule === "ACC-05" && String(finding.selector).includes("input"))).toBe(false);
    expect(has("PERF-04", "#nomodule-script")).toBe(false);
    expect(has("PERF-04", "#blocking-script")).toBe(true);
    expect(has("RWD-01", "#wide-track")).toBe(false);
    expect(has("ACC-21", "#focus-target")).toBe(false);
    expect(has("IMG-01", "#reserved-image")).toBe(false);
    expect(has("IMG-01", "#unreserved-image")).toBe(true);
    expect(audit.findings.some((finding) => finding.rule === "SEO-06" && finding.severity === "recommendation" && String(finding.message).includes("indexing policy"))).toBe(true);

    const svgIssue = audit.findings.find((finding) => finding.rule === "ACC-22" && String(finding.selector).includes("small-svg-label"));
    expect(svgIssue).toBeTruthy();
    const svgEvidence = await page.evaluate((selector) => {
        const node = document.querySelector(selector);
        return { found: Boolean(node), fontSize: node ? getComputedStyle(node).fontSize : null };
    }, String(svgIssue?.selector));
    expect(svgEvidence.found).toBe(true);
    expect(svgEvidence.fontSize).toBe("9px");

    const clsEvidence = await page.evaluate(async () => {
        const shifts: number[] = [];
        const observer = new PerformanceObserver((list) => {
            for (const entry of list.getEntries() as Array<PerformanceEntry & { value: number; hadRecentInput: boolean }>) {
                if (!entry.hadRecentInput) shifts.push(entry.value);
            }
        });
        observer.observe({ type: "layout-shift", buffered: true } as PerformanceObserverInit);
        const unreserved = document.querySelector<HTMLImageElement>("#late-unreserved")!;
        const reserved = document.querySelector<HTMLImageElement>("#late-reserved")!;
        const before = {
            unreserved: document.querySelector("#after-unreserved")!.getBoundingClientRect().top,
            reserved: document.querySelector("#after-reserved")!.getBoundingClientRect().top
        };
        const source = `data:image/svg+xml;charset=utf-8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="100" height="80"><rect width="100" height="80" fill="blue"/></svg>')}`;
        const waitLoad = (image: HTMLImageElement) => new Promise<void>((resolve) => {
            if (image.complete && image.naturalWidth) resolve();
            else image.addEventListener("load", () => resolve(), { once: true });
        });
        const reservedLoaded = waitLoad(reserved);
        reserved.src = source;
        await reservedLoaded;
        const reservedDelta = document.querySelector("#after-reserved")!.getBoundingClientRect().top - before.reserved;
        const unreservedLoaded = waitLoad(unreserved);
        unreserved.src = source;
        await unreservedLoaded;
        await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
        observer.disconnect();
        return {
            unreservedDelta: document.querySelector("#after-unreserved")!.getBoundingClientRect().top - before.unreserved,
            reservedDelta,
            cumulativeLayoutShift: shifts.reduce((sum, value) => sum + value, 0)
        };
    });
    expect(clsEvidence.unreservedDelta).toBeGreaterThan(0);
    expect(clsEvidence.reservedDelta).toBe(0);

    const browserVersion = browser.version();
    const report = {
        schemaVersion: "1.0",
        executionMethod: "playwright",
        browser: { name: "chromium", version: browserVersion, headless: true },
        viewport: page.viewportSize(),
        userAgent: await page.evaluate(() => navigator.userAgent),
        url: page.url(),
        status: response?.status(),
        findings: audit.findings,
        evidence: {
            noModuleExecuted: false,
            focus: focusEvidence,
            svg: svgEvidence,
            horizontalScroller: await page.evaluate(() => ({ viewport: innerWidth, documentWidth: document.documentElement.scrollWidth, scrollerWidth: document.querySelector("#wide-scroller")!.clientWidth, trackWidth: document.querySelector("#wide-track")!.scrollWidth })),
            cls: clsEvidence,
            uncertainty: ["Focus styling is checked for the first Tab stop in this fixture; the auditor uses stylesheet-selector heuristics for other controls.", "CLS evidence is measured on this synthetic Chromium fixture and does not predict every font/image/network timing on arbitrary sites."]
        }
    };
    const outputDir = resolve("artifacts");
    await mkdir(outputDir, { recursive: true });
    await writeFile(resolve(outputDir, "chromium-regressions.json"), `${JSON.stringify(report, null, 2)}\n`, "utf8");
});

import { describe, expect, it } from "vitest";

import type { AuditResult } from "../core/types";
import { isHttpTarget, sanitizeAuditResult } from "./playwright";
import { prepareAuditPage, readPlaywrightExecutionMetadata } from "./playwright/runtime";
import type { PlaywrightPage } from "./playwright/types";

describe("cli playwright helpers", () => {
    it("recognizes http and https targets", () => {
        expect(isHttpTarget("http://example.com")).toBe(true);
        expect(isHttpTarget("https://example.com/app")).toBe(true);
    });

    it("rejects non-http targets", () => {
        expect(isHttpTarget("file:///tmp/test.html")).toBe(false);
        expect(isHttpTarget("index.html")).toBe(false);
    });

    it("removes element references from audit results", () => {
        const result: AuditResult = {
            score: 88,
            issues: [{
                rule: "ACC-01",
                message: "Missing label",
                severity: "critical",
                category: "accessibility",
                selector: "#email",
                element: {} as HTMLElement,
            }],
            metrics: {
                totalMs: 14,
                executedRules: 2,
                skippedRules: 0,
                ruleTimings: [{ rule: "ACC-01", ms: 7, issues: 1 }]
            }
        };

        expect(sanitizeAuditResult(result)).toEqual({
            score: 88,
            issues: [{
                rule: "ACC-01",
                message: "Missing label",
                severity: "critical",
                category: "accessibility",
                selector: "#email",
            }],
            metrics: {
                totalMs: 14,
                executedRules: 2,
                skippedRules: 0,
                ruleTimings: [{ rule: "ACC-01", ms: 7, issues: 1 }]
            }
        });
    });

    it("records actual browser execution provenance and HTTP status", async () => {
        const page = {
            goto: async () => ({ status: () => 404 }),
            waitForLoadState: async () => undefined,
            addScriptTag: async () => undefined,
            evaluate: async () => ({ userAgent: "Mozilla/5.0 Chromium/143", viewport: { width: 390, height: 844 } })
        } as unknown as PlaywrightPage;
        const options = { target: "https://example.test/closed-route", browser: "chromium", locale: "en", scoringMode: "normal" } as const;
        const status = await prepareAuditPage(page, options, "runtime.js");
        const metadata = await readPlaywrightExecutionMetadata(page, "143.0.0.0", "chromium", status);

        expect(metadata).toEqual({
            executionMethod: "playwright",
            browserName: "chromium",
            browserVersion: "143.0.0.0",
            headless: true,
            userAgent: "Mozilla/5.0 Chromium/143",
            viewport: { width: 390, height: 844 },
            httpStatus: 404,
            loadResult: "http-error"
        });
    });
});

import { describe, expect, it, vi } from "vitest";
import { registerBuilderSharedMocks } from "./builder.test.setup";
import { getSettings } from "../../../overlay/config/settings";
import { buildReportMeta } from "../../builder";

registerBuilderSharedMocks();

describe("meta", () => {
    it("builds report meta without applied filters in non-custom scoring mode", () => {
        const meta = buildReportMeta();

        expect(meta.contractVersion).toBe("1.0.0");
        expect(meta.viewport.width).toBeGreaterThan(0);
        expect(meta.breakpoint?.name).toBe("xl");
        expect(meta.scoringMode).toBe("normal");
        expect(meta.runtimeMode).toBe("embedded");
        expect(meta.executionMethod).toBe("jsdom");
        expect(meta.runId.length).toBeGreaterThan(0);
        expect(meta.targetUrl).toContain("http");
        expect(meta.appliedFilters).toBeUndefined();
    });

    it("builds report meta with applied filters in custom scoring mode", () => {
        vi.mocked(getSettings).mockReturnValue({
            logLevel: "full",
            highlightMs: 750,
            scoringMode: "custom",
            consoleOutput: "standard"
        });

        const meta = buildReportMeta();

        expect(meta.scoringMode).toBe("custom");
        expect(meta.appliedFilters?.severities).toContain("critical");
        expect(meta.appliedFilters?.categories).toContain("accessibility");
    });

    it("uses execution metadata from the actual Playwright browser instead of the host jsdom", () => {
        const meta = buildReportMeta({
            runtimeMode: "headless",
            execution: {
                executionMethod: "playwright",
                browserName: "chromium",
                browserVersion: "143.0.0.0",
                headless: true,
                viewport: { width: 390, height: 844 },
                userAgent: "Mozilla/5.0 Chromium/143.0.0.0"
            }
        });

        expect(meta.executionMethod).toBe("playwright");
        expect(meta.browserName).toBe("chromium");
        expect(meta.browserVersion).toBe("143.0.0.0");
        expect(meta.headless).toBe(true);
        expect(meta.viewport).toEqual({ width: 390, height: 844 });
        expect(meta.userAgent).toBe("Mozilla/5.0 Chromium/143.0.0.0");
    });
});

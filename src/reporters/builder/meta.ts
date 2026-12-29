import type { AuditExecutionMetadata, AuditReportMeta, RuntimeMode } from "../../core/types";
import { getSettings, getActiveFilters, getActiveCategories } from "../../overlay/config/settings";
import { getBreakpointInfo } from "../../utils/breakpoints";
import { AUDIT_REPORT_CONTRACT_VERSION, WAH_MODE, WAH_VERSION } from "../constants";

interface BuildReportMetaOptions {
    runtimeMode?: RuntimeMode;
    execution?: AuditExecutionMetadata;
}

function buildRunId(): string {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
        return crypto.randomUUID();
    }

    const random = Math.random().toString(36).slice(2, 10);
    return `run-${Date.now()}-${random}`;
}

function redactSensitiveParams(url: string): string {
    try {
        const parsed = new URL(url);
        const sensitiveParams = new Set([
            "token",
            "access_token",
            "auth",
            "authorization",
            "api_key",
            "apikey",
            "key",
            "password",
            "pass",
            "pwd",
            "secret",
            "session",
            "sessionid",
            "sid",
            "jwt",
            "code"
        ]);

        for (const key of parsed.searchParams.keys()) {
            if (sensitiveParams.has(key.toLowerCase())) {
                parsed.searchParams.set(key, "[redacted]");
            }
        }

        return parsed.toString();
    } catch {
        return url;
    }
}

export function buildReportMeta(options: BuildReportMetaOptions = {}): AuditReportMeta {
    const settings = getSettings();
    const width = options.execution?.viewport?.width ?? window.innerWidth;
    const height = options.execution?.viewport?.height ?? window.innerHeight;
    const breakpointInfo = getBreakpointInfo(width);
    const runtimeMode = options.runtimeMode ?? "embedded";
    const execution = options.execution;
    const targetUrl = redactSensitiveParams(window.location.href);
    const executedAt = new Date().toISOString();

    const meta: AuditReportMeta = {
        contractVersion: AUDIT_REPORT_CONTRACT_VERSION,
        runId: buildRunId(),
        targetUrl,
        executedAt,
        runtimeMode,
        executionMethod: execution?.executionMethod ?? (
            runtimeMode === "extension"
                ? "extension"
                : /jsdom/i.test(navigator.userAgent) ? "jsdom" : "in-page"
        ),
        ...(execution?.browserName ? { browserName: execution.browserName } : {}),
        ...(execution?.browserVersion ? { browserVersion: execution.browserVersion } : {}),
        ...(execution?.headless !== undefined ? { headless: execution.headless } : {}),
        ...(execution?.httpStatus !== undefined ? { httpStatus: execution.httpStatus } : {}),
        ...(execution?.loadResult ? { loadResult: execution.loadResult } : {}),
        wahVersion: WAH_VERSION,
        url: targetUrl,
        date: executedAt,
        viewport: execution?.viewport ?? { width, height },
        breakpoint: {
            name: breakpointInfo.name,
            label: breakpointInfo.label,
            devices: breakpointInfo.devices
        },
        userAgent: execution?.userAgent ?? navigator.userAgent,
        version: WAH_VERSION,
        mode: WAH_MODE,
        issueCountBySeverity: {
            critical: 0,
            warning: 0,
            recommendation: 0
        },
        categoryScores: {},
        rulesExecuted: 0,
        rulesSkipped: 0,
        totalAuditMs: 0,
        scoringMode: settings.scoringMode
    };

    if (settings.scoringMode === "custom") {
        const activeFilters = getActiveFilters();
        const activeCategories = getActiveCategories();

        meta.appliedFilters = {
            severities: Array.from(activeFilters),
            categories: Array.from(activeCategories)
        };
    }

    return meta;
}

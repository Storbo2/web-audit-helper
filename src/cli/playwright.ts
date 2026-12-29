import type { AuditResult } from "../core/types";
import { launchPlaywrightBrowser, loadPlaywrightModule, resolveBrowserType } from "./playwright/module";
import { evaluatePlaywrightAudit, prepareAuditPage, readPlaywrightExecutionMetadata, resolveRuntimeScriptPath } from "./playwright/runtime";
import type { PlaywrightAuditExecution, RunPlaywrightAuditOptions } from "./playwright/types";
export { VALID_PLAYWRIGHT_BROWSERS } from "./playwright/types";
export { sanitizeAuditResult } from "./playwright/runtime";
export type { PlaywrightBrowserName, RunPlaywrightAuditOptions } from "./playwright/types";

export function isHttpTarget(target: string): boolean {
    try {
        const url = new URL(target);
        return url.protocol === "http:" || url.protocol === "https:";
    } catch {
        return false;
    }
}

export async function runPlaywrightAudit(options: RunPlaywrightAuditOptions): Promise<AuditResult> {
    return (await runPlaywrightAuditDetailed(options)).result;
}

export async function runPlaywrightAuditDetailed(options: RunPlaywrightAuditOptions): Promise<PlaywrightAuditExecution> {
    const playwright = await loadPlaywrightModule();
    const browserType = resolveBrowserType(playwright, options.browser);
    const runtimeScriptPath = resolveRuntimeScriptPath();

    const browser = await launchPlaywrightBrowser(browserType, options.browser);

    try {
        const page = await browser.newPage();
        const httpStatus = await prepareAuditPage(page, options, runtimeScriptPath);
        const [result, metadata] = await Promise.all([
            evaluatePlaywrightAudit(page, options),
            readPlaywrightExecutionMetadata(page, browser.version(), options.browser, httpStatus)
        ]);
        return { result, metadata };
    } finally {
        await browser.close();
    }
}

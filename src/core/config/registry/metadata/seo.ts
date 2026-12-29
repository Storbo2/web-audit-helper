import { RULE_IDS } from "../../ruleIds";
import type { RegisteredRuleMetadataOverride } from "../types";

export const seoMetadataOverrides: Record<string, RegisteredRuleMetadataOverride> = {
    [RULE_IDS.seo.missingTitle]: {
        defaultSeverity: "critical",
        title: "Missing page title",
        fix: "Add a descriptive title element inside head.",
        docsSlug: "SEO-01",
        standardType: "html-spec",
        standardLabel: "HTML spec - title element"
    },
    [RULE_IDS.seo.weakOrMissingDescription]: {
        defaultSeverity: "warning",
        title: "Meta description missing or weak",
        fix: "Provide a concise meta description that summarizes the page intent.",
        docsSlug: "SEO-02",
        standardType: "heuristic",
        standardLabel: "Search snippet best practice"
    },
    [RULE_IDS.seo.missingCharset]: {
        defaultSeverity: "warning",
        title: "Meta charset missing",
        fix: "Add <meta charset=\"UTF-8\"> near the top of head.",
        docsSlug: "SEO-03",
        standardType: "html-spec",
        standardLabel: "HTML spec - character encoding"
    },
    [RULE_IDS.seo.missingCanonical]: {
        defaultSeverity: "recommendation",
        title: "Canonical link missing",
        fix: "Add a canonical link tag that points to the preferred page URL.",
        docsSlug: "SEO-05",
        standardType: "heuristic",
        standardLabel: "Technical SEO best practice"
    },
    [RULE_IDS.seo.metaRobotsNoindex]: {
        defaultSeverity: "recommendation",
        title: "Meta robots requests no indexing",
        fix: "Confirm that noindex matches the page's indexing policy; remove it only when this page should appear in search results.",
        docsSlug: "SEO-06",
        standardType: "heuristic",
        standardLabel: "Indexability best practice"
    },
    [RULE_IDS.seo.missingOpenGraph]: {
        defaultSeverity: "recommendation",
        title: "Open Graph metadata missing",
        fix: "Add core Open Graph tags such as og:title, og:description, and og:image.",
        docsSlug: "SEO-07",
        standardType: "heuristic",
        standardLabel: "Social preview best practice"
    },
    [RULE_IDS.seo.missingTwitterCard]: {
        defaultSeverity: "recommendation",
        title: "Twitter Card metadata missing",
        fix: "Add Twitter Card tags such as twitter:card, twitter:title, and twitter:description.",
        docsSlug: "SEO-08",
        standardType: "heuristic",
        standardLabel: "Social preview best practice"
    },
    [RULE_IDS.seo.conflictingCanonical]: {
        defaultSeverity: "warning",
        title: "Canonical conflict or empty canonical",
        fix: "Keep a single canonical tag and ensure its href points to the preferred absolute URL.",
        docsSlug: "SEO-09",
        standardType: "heuristic",
        standardLabel: "Technical SEO consistency"
    },
    [RULE_IDS.seo.invalidHreflang]: {
        defaultSeverity: "recommendation",
        title: "Invalid or incomplete hreflang set",
        fix: "Use valid hreflang codes, ensure each alternate has href, and include an x-default entry.",
        docsSlug: "SEO-10",
        standardType: "heuristic",
        standardLabel: "International SEO best practice"
    },
};

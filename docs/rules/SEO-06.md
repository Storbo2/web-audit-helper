# SEO-06 - Robots noindex

Category
SEO

Severity
Recommendation

Type
standard

## Problem

The page explicitly includes a `noindex` directive in robots metadata. WAH cannot infer whether that directive is intentional or conflicts with the site's indexing policy.

## Why it matters

Search engines are instructed not to index the page. This can be intentional for private, temporary, or internal pages.

## How to fix

Confirm that `noindex` matches the site's indexing policy. Remove it only when this page should appear in search results.

## Bad example

```html
<meta name="robots" content="noindex">
```

## Good example

```html
<meta name="robots" content="index,follow">
```

## References

Google Search Central - Robots meta tag
<https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag>

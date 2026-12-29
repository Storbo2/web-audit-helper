# ACC-02 - Image missing alt

Category
Accessibility

Severity
Critical

Type
standard

## Problem

An image is missing the `alt` attribute. An explicit empty `alt=""` is accepted as the HTML signal that the image is decorative or redundant in its context.

## Why it matters

Screen reader users need alternative text to understand the meaning and purpose of images.

## How to fix

Add meaningful `alt` text for informative images. Keep `alt=""` for decorative images and images that duplicate adjacent link text. If a linked image is the only content of a link, provide an informative `alt` so the link has a name.

## Bad example

```html
<img src="product.jpg">
```

## Good example

```html
<img src="product.jpg" alt="Blue running shoes">
```

## References

WCAG 2.1 - 1.1.1 Non-text Content
<https://www.w3.org/WAI/WCAG21/Understanding/non-text-content.html>

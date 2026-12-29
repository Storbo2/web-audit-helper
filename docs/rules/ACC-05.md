# ACC-05 - Control missing id/name

Category
Accessibility

Severity
Recommendation

Type
heuristic

## Problem

A form control has no accessible name and also has no `id` or `name`. Accessible names can come from an associated `<label>`, `aria-label`, or a valid `aria-labelledby` reference.

## Why it matters

An accessible name is the accessibility requirement. An `id` or `name` can still help form submission, scripts, and stable targeting, but it is not a substitute for a label and is not required when the control is already named.

## How to fix

Give the control an accessible name. Add an `id` or `name` when form submission or programmatic targeting needs it.

## Bad example

```html
<input type="text">
```

## Good example

```html
<input id="first-name" name="firstName" type="text">
```

## References

WCAG 2.1 - 1.3.1 Info and Relationships
<https://www.w3.org/WAI/WCAG21/Understanding/info-and-relationships.html>

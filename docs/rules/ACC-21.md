# ACC-21 - Focus not visible

Category
Accessibility

Severity
Warning

Type
standard

## Problem

Interactive elements explicitly disable their outline and WAH finds no matching visible `:focus-visible` style rule. This stylesheet inspection is a heuristic; it does not prove the keyboard focus appearance of every control in every state.

## Why it matters

Keyboard users must see where focus is to navigate reliably through controls and actions.

## How to fix

Use the keyboard to verify a clear focus indicator. Do not remove browser focus styles unless you provide an equal or stronger custom focus indicator, commonly with `:focus-visible`.

## Bad example

```html
<style>
  button:focus { outline: none; }
</style>
```

## Good example

```html
<style>
  button:focus-visible {
    outline: 2px solid #0b63ce;
    outline-offset: 2px;
  }
</style>
```

## References

WCAG 2.1 - 2.4.7 Focus Visible
<https://www.w3.org/WAI/WCAG21/Understanding/focus-visible.html>

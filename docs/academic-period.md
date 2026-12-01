# Academic period indicator

An academic period is an **optional header label**, not a filter. It has no relation to section visibility, content grouping or user accounts. Leave `portal.period` out entirely if the portal has no academic context.

## Manual selection

```yaml
portal:
  period:
    enabled: true
    mode: manual
    system: terms
    year: 2027
    current: 1
```

This shows `2027 · TERM 1`. Use `system: semesters` to show `2027 · SEM 1` or `SEM 2`. Switch `year` and `current` as needed. For a custom scheme, use `system: custom` and `prefix: "BLOCK"`; for example, `2027 · BLOCK 2`.

## Automatic selection

Purtl can compare the **visitor's local date** with a configured schedule. It does not fetch university dates or know when an institution changes its calendar.

```yaml
portal:
  period:
    enabled: true
    mode: automatic
    system: semesters
    year: auto
    schedule:
      - current: 1
        start: "2027-02-01"
        end: "2027-06-30"
      - current: 2
        start: "2027-07-01"
        end: "2027-11-30"
```

Dates are inclusive, expressed as quoted `YYYY-MM-DD` strings. If the visitor's local date matches no row, only the year is shown. Use a `label: "Summer term"` on a schedule row to override the normal `SEM N` / `TERM N` suffix. With `year: auto`, the year is derived from the visitor's calendar date; otherwise, it uses the configured year.

**Important:** Examples are illustrative, not real institutional teaching dates. Update them for each calendar year and account for breaks or overlapping institutional periods. Purtl uses the first matching schedule row when ranges overlap, so avoid overlaps.

## Hide the indicator

```yaml
portal:
  period:
    enabled: false
```

It may also be omitted completely. The period appears in the top bar even if `portal.title_area.enabled` is false. A hidden footer has no effect on the period indicator.

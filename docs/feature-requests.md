# Feature Requests

## 1) Sales Activity Graph (GitHub-style contribution graph)

### Request
Create a GitHub-style activity graph on the sales dashboard that visualizes the sales user’s daily activity over time.

### Why
Sales users currently lack a quick visual signal for pipeline engagement patterns and performance rhythm. A contribution-style graph would make it easy to spot momentum, quiet periods, and momentum shifts at a glance.

### Proposed behavior
- Add a heatmap/graph view showing activity counts per day (for example: touches, notes, calls, demos booked, deals moved stages, emails sent, closed deals).
- Default view shows the current month and the last 6 months as selectable context.
- Hover tooltips expose per-day totals and top activity categories.
- Clicking a day drills into a filtered activity list scoped to that sales user.
- Allow a Sales admin to adjust which activity types are counted.

### Acceptance criteria
- A sales user can see a calendar-like activity graph on their dashboard.
- Daily activity is grouped by local date for the user’s timezone.
- Graph updates in near real-time for new events.
- Empty days render as empty/low-intensity cells and active days use gradient intensity.
- Interaction patterns (hover and day drilldown) work on desktop and mobile.

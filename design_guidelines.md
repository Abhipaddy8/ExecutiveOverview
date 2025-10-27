# CEO Dashboard Design Guidelines

## Design Approach

**Selected System**: Material Design with data visualization principles
**Justification**: Data-heavy enterprise dashboard requiring clear information hierarchy, real-time updates, and professional presentation for executive decision-making.

**Core Principles**:
- Information density with clarity
- Immediate data comprehension
- Scannable metrics at a glance
- Professional executive aesthetic
- Real-time update visibility

---

## Typography

**Font Family**: 
- Primary: Inter (via Google Fonts) - for UI elements, labels, body text
- Monospace: JetBrains Mono - for numerical data, metrics, currency values

**Hierarchy**:
- Page Title: text-3xl font-bold (Dashboard overview title)
- Section Headers: text-xl font-semibold (Revenue, Sales Funnel, etc.)
- Card Titles: text-base font-semibold 
- Metric Values: text-4xl font-bold (monospace) - primary KPIs
- Secondary Metrics: text-2xl font-semibold (monospace)
- Labels/Descriptions: text-sm font-medium
- Timestamps/Metadata: text-xs font-normal

---

## Layout System

**Spacing Primitives**: Tailwind units of 2, 4, 6, 8, 12, 16
- Tight spacing: p-2, gap-2 (within cards)
- Standard spacing: p-4, gap-4 (card padding, grid gaps)
- Section spacing: p-6, mb-8 (between major sections)
- Generous spacing: p-8 (page container)

**Grid Structure**:
- Dashboard Container: max-w-[1600px] mx-auto px-8 py-6
- Primary Grid: grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4
- KPI Cards Row: 4-column grid on desktop (revenue, profit, cash flow, conversion rate)
- Chart Section: 2-column grid for detailed visualizations
- Full-width sections: Sales funnel and combined analytics

---

## Component Library

### Navigation
**Top Bar**:
- Fixed position with elevation shadow
- Left: Company logo/name + "CEO Dashboard" title
- Center: Time period selector (Today, This Week, This Month, This Quarter, Custom Range)
- Right: Last updated timestamp with refresh indicator, user profile

### Data Cards (KPI Metrics)
**Structure**:
- Elevated card with subtle shadow (shadow-sm)
- Icon indicator (top-left, small circular background)
- Metric label (text-sm, muted)
- Large value display (text-4xl, monospace, bold)
- Trend indicator (percentage change with up/down arrow, small badge)
- Sparkline mini-chart (subtle background visualization)
- Period comparison text (vs. previous period)

**Card Variants**:
- Revenue card: Shows total revenue, trend, mini line chart
- Profit Margin card: Percentage with comparison
- Cash Position card: Current balance with flow indicator
- Conversion Rate card: Pipeline conversion percentage

### Sales Funnel Visualization
**Layout**: Full-width section below KPI cards
- Horizontal funnel stages (5-7 stages from GoHighLevel)
- Each stage shows: stage name, count, percentage of total, conversion rate to next stage
- Visual width proportional to volume
- Connecting flow indicators between stages
- Clickable stages for drill-down details

**Stage Cards**:
- Stage title (text-base font-semibold)
- Volume count (text-3xl monospace)
- Percentage of total (text-sm)
- Conversion rate arrow and percentage
- Mini list of top opportunities (optional expansion)

### Chart Components
**Financial Overview Charts** (2-column grid):
1. Revenue Trend: Line chart showing 30/90-day revenue from Xero
2. Expense Breakdown: Donut chart of expense categories
3. Profit/Loss Timeline: Area chart with profit margins
4. Cash Flow: Bar chart showing inflows/outflows

**Chart Specifications**:
- Minimum height: h-80
- Axis labels: text-xs
- Grid lines: subtle, dashed
- Hover tooltips: elevated card with precise values
- Legend: horizontal, bottom-aligned

### Real-Time Indicators
**Update Status**:
- Pulsing dot indicator next to "Last Updated" timestamp
- Live data badge on auto-updating sections
- Subtle loading skeleton states during refresh
- Success/error states for API connections (Xero/GoHighLevel status badges)

### Data Tables
**Pipeline Details Table** (below funnel):
- Sortable columns: Opportunity name, value, stage, probability, owner
- Row hover states
- Pagination controls (bottom-right)
- Export options (CSV/PDF buttons)
- Search and filter controls (top-right)

---

## Dashboard Sections (Top to Bottom)

1. **Navigation Bar**: Logo, title, period selector, refresh control, profile
2. **KPI Overview Grid**: 4 primary metric cards (revenue, profit, cash, conversion)
3. **Sales Funnel**: Full-width interactive funnel visualization
4. **Financial Charts Grid**: 4 detailed charts in 2x2 grid
5. **Combined Analytics**: Merged revenue data showing Xero + GoHighLevel correlation
6. **Pipeline Details Table**: Sortable, filterable opportunity list
7. **Quick Actions Bar**: Export reports, schedule email, settings (bottom-fixed)

---

## Interaction Patterns

**Data Refresh**:
- Auto-refresh every 5 minutes (configurable)
- Manual refresh button in header
- Smooth fade transition during updates
- Loading skeleton preserves layout

**Period Filtering**:
- Dropdown selector affects all dashboard data
- Smooth transition between time periods
- Clear active period indication

**Drill-Down**:
- Clickable funnel stages reveal detail modal
- Chart segments link to detailed breakdowns
- Table rows expand for opportunity details

---

## Responsive Behavior

**Desktop (lg+)**: Full 4-column KPI grid, 2-column charts, horizontal funnel
**Tablet (md)**: 2-column KPI grid, 1-column charts, horizontal funnel (scrollable)
**Mobile**: Single column stack, vertical funnel stages, simplified charts

---

## Icons

**Library**: Heroicons (via CDN)
- Dashboard/Home: chart-bar-icon
- Revenue: currency-dollar
- Profit: trending-up
- Cash: banknote
- Funnel stages: funnel, users, document-check
- Refresh: arrow-path
- Export: arrow-down-tray
- Filter: funnel
- Calendar: calendar

No custom SVG icons - use library exclusively for consistency.
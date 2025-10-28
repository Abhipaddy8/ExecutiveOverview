# CEO Dashboard - Real-Time Business Analytics

## Overview

This is an executive dashboard application that provides real-time business analytics by integrating with GoHighLevel CRM. The application displays key performance indicators (KPIs), sales funnel visualization, and detailed opportunity tracking in a professional, data-dense interface designed for executive decision-making.

The system is built as a full-stack TypeScript application using React for the frontend and Express for the backend, with a focus on Material Design principles optimized for data visualization and information hierarchy.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- React 18 with TypeScript using Vite as the build tool
- Client-side routing via Wouter (lightweight React Router alternative)
- No server-side rendering (rsc: false in components.json)

**UI Component System**
- shadcn/ui component library ("new-york" style variant)
- Radix UI primitives for accessible components
- TailwindCSS for styling with custom design tokens
- Material Design principles with emphasis on data visualization
- Typography: Inter for UI elements, JetBrains Mono for numerical data

**State Management**
- TanStack Query (React Query) for server state management
- Custom query configuration with disabled refetching on window focus
- No automatic polling; manual refresh via UI controls
- Form state managed via React Hook Form with Zod validation

**Data Visualization**
- Recharts library for charts and graphs
- Custom KPI cards with trend indicators
- Sales funnel visualization with stage-by-stage breakdown
- Interactive data tables with search, sort, and filter capabilities

**Design System**
- Custom color scheme with CSS variables for theming
- Spacing primitives based on Tailwind scale (2, 4, 6, 8, 12, 16)
- Responsive grid layouts (1 column mobile, 2-4 columns desktop)
- Maximum container width of 1600px for optimal readability

### Backend Architecture

**Server Framework**
- Express.js with TypeScript
- ESM module system (type: "module")
- Custom middleware for request logging and response tracking
- Error handling with structured JSON responses

**API Design**
- RESTful endpoints under `/api` namespace
- Three main data endpoints:
  - `/api/dashboard/metrics?period={period}` - Aggregated KPIs
  - `/api/dashboard/funnel?period={period}` - Sales funnel stages
  - `/api/dashboard/opportunities?period={period}` - Opportunity list
- Time period filtering (day, week, month, quarter, year)
- Configuration validation middleware to check GHL credentials

**Service Layer**
- Dedicated GoHighLevel service class (`ghlService`)
- Lazy initialization pattern to avoid startup failures
- Axios-based HTTP client with 30-second timeout
- Error handling with graceful degradation

**Data Storage**
- In-memory user storage (MemStorage class) for basic auth
- Schema defined with Drizzle ORM
- PostgreSQL configuration prepared (via drizzle.config.ts)
- User table with UUID primary keys

### External Dependencies

**GoHighLevel CRM Integration**
- Primary data source for business metrics
- REST API integration via v1 endpoint
- Required environment variables:
  - `GHL_API_KEY` - Authentication token
  - `GHL_LOCATION_ID` - Location identifier
- Data retrieved:
  - Pipelines and stages
  - Opportunities with monetary values
  - Contact information
  - Status change timestamps

**Database (Prepared but not fully integrated)**
- PostgreSQL via Neon serverless driver
- Connection string via `DATABASE_URL` environment variable
- Drizzle ORM for type-safe queries
- Migration support in `./migrations` directory

**Development Tools**
- Replit-specific plugins for development:
  - Runtime error overlay
  - Cartographer (code mapping)
  - Development banner
- Google Fonts for typography (Inter, JetBrains Mono)

**Third-Party Libraries**
- Authentication: Session-based (connect-pg-simple for session store)
- Date handling: date-fns
- Validation: Zod with Drizzle integration
- HTTP client: Axios
- UI utilities: clsx, tailwind-merge, class-variance-authority

### Configuration Notes

**Environment Requirements**
- Node.js with ESM support
- Development mode uses tsx for TypeScript execution
- Production build uses esbuild for server bundling
- Vite handles client-side bundling

**Path Aliases**
- `@/*` - Client source files
- `@shared/*` - Shared types and schemas
- `@assets/*` - Static assets

**Build Output**
- Client builds to `dist/public`
- Server builds to `dist/index.js`
- Separate concerns maintained between client and server
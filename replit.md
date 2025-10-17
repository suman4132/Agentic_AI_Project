# EduEngage - Student Engagement Platform

## Overview

EduEngage is a full-stack educational platform designed to enhance student engagement and participation. The application serves both students and educators with role-specific dashboards, real-time communication features, assignment management, discussion forums, and gamification elements. Built with modern web technologies, it emphasizes data visualization, accessible design, and scalable architecture to support educational institutions in tracking and improving student learning outcomes.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- React 18 with TypeScript for type-safe component development
- Vite as the build tool and development server for fast hot module replacement
- Wouter for client-side routing instead of React Router (lightweight, hook-based approach)
- Path aliases configured for clean imports (`@/`, `@shared/`, `@assets/`)

**State Management & Data Fetching**
- TanStack Query (React Query) for server state management with caching, invalidation, and optimistic updates
- React Context API for global UI state (theme, current user)
- Custom hooks for reusable stateful logic
- No global state management library (Redux/Zustand) - relies on server state caching and context

**UI Component System**
- Shadcn/ui component library built on Radix UI primitives
- Material Design 3 principles with custom "New York" style variant
- Tailwind CSS for utility-first styling with custom design tokens
- CSS variables for theme switching (light/dark mode)
- Custom elevation system (`hover-elevate`, `active-elevate-2`) for consistent interaction feedback

**Design System Decisions**
- Typography: Inter for UI text, JetBrains Mono for code/data display
- Color system uses HSL values in CSS custom properties for easy theme adaptation
- Consistent border radius values (9px/6px/3px) defined in Tailwind config
- Accessible color contrast ratios maintained in both light and dark modes
- Educational-focused blue primary color (220° hue) for trust and professionalism

### Backend Architecture

**Server Framework**
- Express.js with TypeScript for RESTful API endpoints
- HTTP-only architecture (no WebSocket implementation currently, though real-time features are planned)
- Custom middleware for request logging and error handling
- Session-based approach ready (connect-pg-simple installed but not actively used)

**API Design Patterns**
- RESTful endpoints following `/api/{resource}` convention
- Query parameters for filtering (e.g., `?studentId=123`)
- JSON request/response bodies with Zod schema validation
- Centralized error handling with status codes and error messages
- Request logging middleware tracking duration and response payloads

**Data Access Layer**
- Storage abstraction interface (`IStorage`) separating business logic from data persistence
- In-memory implementation (`MemStorage`) for development/demo purposes
- Designed for easy swap to database-backed implementation
- CRUD operations for: users, assignments, submissions, discussions, replies, messages, announcements, achievements, engagement metrics

### Database & ORM

**Database Strategy**
- Drizzle ORM configured for PostgreSQL (via `@neondatabase/serverless`)
- Schema-first approach with TypeScript types generated from Drizzle schemas
- Migration system configured in `drizzle.config.ts`
- Currently using in-memory storage - database connection ready but not activated

**Schema Design**
- Users table with role-based access (student/educator), gamification points, and levels
- Assignments with status tracking and point values
- Submissions linked to assignments and students with grading workflow
- Discussions with tags, likes, reply counts, and special flags for polls/quizzes
- Messages for real-time chat with channel-based organization
- Announcements with priority levels and target audience
- Achievement system for gamification badges
- Engagement metrics for tracking student participation

**Data Validation**
- Zod schemas generated from Drizzle tables using `drizzle-zod`
- Runtime validation on API endpoints before database operations
- Type safety from database to frontend through shared schema definitions

### Authentication & Authorization

**Current Implementation**
- User selection screen for demo/development purposes
- User context stored in localStorage for session persistence
- Role-based UI rendering (student vs. educator views)
- Role switching capability for testing different user experiences

**Production Considerations**
- Session management dependencies installed (connect-pg-simple)
- Ready for password hashing and JWT/session-based auth implementation
- Role-based access control structure in place for future enforcement

### Component Architecture Patterns

**Composition Over Configuration**
- Small, focused components with single responsibilities
- Compound component patterns (e.g., Card, CardHeader, CardContent)
- Slot-based composition using Radix UI's asChild pattern
- Reusable UI primitives (StatCard, ProgressBar, BadgeDisplay)

**Data Flow**
- Server state fetched via React Query hooks at page level
- Props drilling for simple component trees
- Context for cross-cutting concerns (theme, user)
- Custom hooks encapsulate data fetching logic with proper dependencies

### External Dependencies

**Core UI Framework**
- @radix-ui/* primitives for accessible, unstyled components (accordion, dialog, dropdown, popover, etc.)
- Provides keyboard navigation, ARIA attributes, and focus management out of the box

**Data Visualization**
- Recharts for charts and graphs (line charts, bar charts, heatmaps)
- Used in educator dashboard for engagement trends and analytics

**Form Management**
- React Hook Form with @hookform/resolvers for validation
- Integration with Zod schemas for type-safe form validation

**Utilities**
- clsx and tailwind-merge via custom `cn()` utility for conditional class names
- class-variance-authority for component variant management
- date-fns for date formatting and manipulation
- nanoid for unique ID generation

**Database & Backend**
- @neondatabase/serverless for PostgreSQL connection pooling optimized for serverless
- Drizzle ORM for type-safe database queries and migrations
- Express.js ecosystem (body parsing, routing)

**Development Tools**
- Vite plugins for Replit integration (runtime error overlay, cartographer, dev banner)
- tsx for running TypeScript in Node.js without compilation
- esbuild for production bundling

**Future Integration Points**
- LangChain/FastAPI microservice endpoint mentioned in requirements (not yet implemented)
- AI-powered engagement analysis and personalized recommendations
- Third-party edtech API integrations (calendar, video conferencing)
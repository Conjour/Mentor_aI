# MentoraI - Holistic Wellness Intelligence Platform

## Overview

MentoraI is a comprehensive Holistic Wellness Intelligence Platform designed to integrate nutrition tracking, habit building, AI-powered personal growth, cryptocurrency market monitoring, and advanced accessibility features. It aims to empower users through personalized health metrics tracking, meal and workout planning, daily challenges, step counting, and menstrual cycle monitoring. The platform provides AI-driven nutritional and fitness guidance, text-to-speech for content consumption, and voice control for navigation and input. Built as a mobile-first, full-stack web application, MentoraI emphasizes motivational aesthetics and accessibility to support users on their wellness transformation, including educational content on topics like drug and medication information, and cycle-aware training.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend

-   **Framework & Build System**: React 18 with TypeScript, Vite, Wouter for routing.
-   **UI Component System**: Shadcn/ui, Radix UI, Tailwind CSS, custom design tokens, dark mode, Material Design principles with a wellness-focused color palette (teal primary, purple accents). Custom fonts: Inter, Manrope, JetBrains Mono.
-   **State Management & Data Fetching**: TanStack Query for server state, React hooks for local state, custom AuthContext, localStorage for session/theme.
-   **UI/UX Decisions**: Mobile-first responsive design, elevation system, card-based layouts, badge system, charts and progress bars, gamification elements, sidebar navigation, responsive grid layouts, tab-based content, modal dialogs. Features interactive calendar, tool organization (Recent, Pinned, All Tools), and customizable UI preferences (theme, typography, layout, accessibility). Dynamic weather backgrounds with conditional glassmorphism for the daily planner.

### Backend

-   **Server Framework**: Express.js with TypeScript, RESTful API design.
-   **Authentication & Authorization**: Cookie-based authentication with bcrypt, custom middleware, user ownership validation, secure cookie configuration.
-   **API Design Pattern**: Resource-based endpoints, consistent error handling, Zod for request validation, shared TypeScript schemas.

### Data Storage Solutions

-   **Database**: PostgreSQL (Neon serverless) with WebSocket support.
-   **ORM & Schema Management**: Drizzle ORM. Schema includes: Users, User preferences, Health metrics, Nutrition plans/food logs, Supplement tracking, Challenges, Reflections, User stats/achievements, Water intake, Steps logs, Notes, AI nutritionist conversations/messages, Workout plans (JSONB), Exercise library, Price alerts, Favorite assets, `drugLibrary`, `calendarEvents`.
-   **Data Access Layer**: IStorage interface, Repository pattern, cascade deletion, date-based queries.

### Design System

-   **Color Scheme**: Dark mode primary (deep navy-black), vibrant teal primary, soft purple accent, semantic colors. Light mode support.

## External Dependencies

-   **AI Integration**: OpenAI API (GPT-4o-mini) for personalized plans and chat.
-   **Third-Party Services**: Google Fonts CDN.
-   **Crypto Market Integration**: Messari API (data.messari.io) for real-time market data, price alerts, and news.
-   **Accessibility & Input**: Web Speech API for text-to-speech and speech recognition.
-   **Barcode & OCR Scanning**: `html5-qrcode` for barcode scanning, Open Food Facts API for nutrition data, `Tesseract.js` for OCR.
-   **Exercise Video Library**: YouTube embeds from Muscle & Strength (muscleandstrength.com).
-   **Weather Integration**: Open-Meteo API for real-time weather data and reverse geocoding.
-   **Key NPM Dependencies**: @radix-ui/*, recharts, react-hook-form, @hookform/resolvers, Zod, class-variance-authority, clsx/tailwind-merge, tsx, esbuild.

## Recent Changes

### Sidebar Tools Reorganization (October 2025)
- Reorganized sidebar tools from single "Tools" section into three logical categories for improved navigation
- **Planning** (4 tools): Daily Planner, Monthly Calendar, Weekly Reflection, Smart Reminders
  - Tools for scheduling and organizing future wellness activities
- **Preparation** (5 tools): Pantry & Fridge, Notes, Tips & Research, Drug Library, Steroids & PEDs Info
  - Tools for learning, researching, and preparing resources
- **Execution** (4 tools): Habit Tracker, Step Counter, Mood Insights, Crypto Markets
  - Tools for tracking and monitoring ongoing activities
- Updated Dashboard.tsx to include all tools in Recent/Pinned/All Tools tabs
- Maintained all existing functionality: tool tracking, test IDs, active states, navigation
- End-to-end tested: all 28 test steps passed verifying category labels, tool accessibility, and navigation

### Privacy Mode & Social Features (October 2025)
- **Privacy Mode**: Implemented comprehensive privacy controls for sensitive health data
  - Added `privacyMode` boolean field to userPreferences table
  - Created PrivateData component that wraps sensitive data with blur-sm class
  - Applied to Profile page health metrics: weight, goal weight, calorie goal, protein target
  - Hover interaction reveals blurred data with smooth transition (hover:blur-none)
  - Toggle control in Settings > Accessibility tab with persistence
  
- **Leaderboards System**: Built competitive ranking system across multiple wellness categories
  - Backend: getLeaderboard(category, period) storage method with PostgreSQL aggregations
  - Categories: Steps (sum from stepsLogs), Workouts (count completed), Habits (count completed), Challenges (count completed)
  - Time periods: Weekly (7 days), Monthly (30 days), All-Time (no filter)
  - Returns ranked data: { rank, userId, username, score, period }
  - Frontend: /leaderboards route with period tabs, category filters, user avatars, highlighted current user position
  - Test IDs: link-leaderboards, tab-weekly, tab-monthly, tab-all-time, filter buttons

- **Accountability Partners**: Created partner matching and progress tracking system
  - Database: accountabilityPairs table with user1Id, user2Id, status (active/pending)
  - Storage methods: getAccountabilityPairs, createAccountabilityPairRequest, acceptAccountabilityPair, rejectAccountabilityPair, getPartnerProgress, getAllUsers
  - API routes with requireAuth + validateUserAccess middleware:
    - GET /api/users/:userId/accountability-pairs (fetch pairs)
    - POST /api/users/:userId/accountability-pairs (send request)
    - PATCH /api/users/:userId/accountability-pairs/:pairId/accept (accept request)
    - DELETE /api/users/:userId/accountability-pairs/:pairId (reject/remove)
    - GET /api/users/:userId/accountability-pairs/:partnerId/progress (partner stats)
    - GET /api/browse-users (find partners, excludes current user)
  - Frontend: /accountability route with 3 tabs - My Partners (active with stats), Find Partners (browse/send requests), Pending Requests (accept/decline)
  - Partner progress tracking: recent stats, activity comparison, shared goals
  - Test IDs: link-accountability-partners, tab-my-partners, tab-find-partners, tab-requests, button-add-partner

- **Teams & Team Challenges**: Built collaborative team system with shared challenges
  - Database: teams (name, description, isPrivate, createdBy), teamMembers (teamId, userId, role), teamChallenges (teamId, title, goal, dates, status)
  - Storage methods: getAllTeams, getTeam, createTeam, joinTeam, leaveTeam, getTeamMembers, createTeamChallenge, getTeamChallenges, updateTeamChallengeProgress
  - API routes with requireAuth middleware:
    - GET /api/teams (browse all teams)
    - POST /api/teams (create team with createdBy)
    - GET /api/teams/:teamId (team details)
    - POST /api/teams/:teamId/join (join team)
    - DELETE /api/teams/:teamId/leave (leave team)
    - GET /api/teams/:teamId/members (fetch members)
    - GET /api/teams/:teamId/challenges (team challenges)
    - POST /api/teams/:teamId/challenges (create challenge)
  - Frontend: /teams route with Browse Teams / My Teams tabs, Create Team dialog, team detail modals, member management
  - Team challenges: title, description, goal, start/end dates, progress tracking
  - Test IDs: link-teams, tab-browse-teams, tab-my-teams, button-create-team, button-submit-team

- **Sidebar Integration**: Added new "Social" section to app sidebar
  - Leaderboards (TrendingUp icon)
  - Accountability Partners (Users icon)
  - Teams (Users2 icon)
  - Updated Dashboard.tsx allTools array with all 3 social features
  - Proper test IDs for all sidebar links

- **Technical Fixes Applied**:
  - Fixed apiRequest format: Changed from {method, body: JSON.stringify(data)} to ('METHOD', url, data) pattern
  - Applied to all mutations in Teams.tsx and AccountabilityPartners.tsx
  - Fixed validateUserAccess middleware: Changed from manual function calls to proper Express middleware in route definitions
  - Consistent error handling and Zod validation across all new routes
  - TypeScript types from shared/schema.ts used throughout
  - data-testid attributes on all interactive elements

- **End-to-end Testing**: 40-step comprehensive test completed successfully
  - Privacy mode toggle, save, and blur verification
  - Leaderboards navigation, period tabs, category filters
  - Accountability partner browsing, request sending, toast confirmation
  - Team creation, dialog interaction, team display verification
  - All core flows functional with proper UI feedback

### Drug & Medication Library (October 2025)
- Created comprehensive educational library for recreational drugs and prescription medications
- Database schema with `drugLibrary` table containing:
  - Basic information: name, drugType (recreational/prescription), category, description, common names
  - Body system effects: brain, heart, liver, lungs, kidneys, digestive system
  - Effects timeline: short-term and long-term effects
  - Risk information: addiction potential, overdose risk, withdrawal symptoms
  - Medical information: medical uses, common dosage, drug interactions
- Seeded 12 educational entries:
  - 6 recreational drugs: Alcohol, Cannabis, Cocaine, Methamphetamine, Heroin, MDMA
  - 6 prescription medications: Ibuprofen, Amoxicillin, Sertraline (Zoloft), Metformin, Prednisone, Oxycodone
- Backend implementation:
  - Storage methods: getAllDrugs(), getDrugsByType(), getDrugById()
  - API endpoints: GET /api/drug-library (all drugs), GET /api/drug-library/type/:drugType (filter), GET /api/drug-library/:id (details)
  - No authentication required - public educational resource
- Frontend UI features:
  - Two-tab interface: Recreational Drugs and Prescription Medications
  - Drug cards displaying: name, description, category, addiction potential, overdose risk
  - Detail dialogs showing:
    - Body system effects organized by organ (Brain, Heart, Liver, Lungs, Kidneys, Digestive)
    - Short-term and long-term effects with visual lists
    - Withdrawal symptoms
    - Medical uses and dosage information (for prescriptions)
    - Drug interactions and safety warnings
  - Color-coded risk indicators for addiction and overdose
  - Medical disclaimers at top and bottom of page
- Safety and educational focus:
  - Prominent warnings: "for educational purposes only"
  - Clear messaging against drug use promotion
  - Encourages professional medical consultation
  - Visual risk indicators and comprehensive warnings
- Route: /drug-library with Pill icon in sidebar under Preparation section
- End-to-end tested: all 28 test steps passed including navigation, tabs, cards, dialogs, disclaimers
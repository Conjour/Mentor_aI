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
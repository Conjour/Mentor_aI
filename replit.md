# MentoraI - Holistic Wellness Intelligence Platform

## Overview
MentoraI is a comprehensive Holistic Wellness Intelligence Platform empowering users with personalized health metrics tracking, nutrition tracking, habit building, and AI-powered personal growth. It integrates meal/workout planning, daily challenges, step counting, menstrual cycle monitoring, and cryptocurrency market monitoring. The platform offers AI-driven guidance, text-to-speech, voice control, motivational aesthetics, and advanced accessibility, supporting users with educational content on drug information and cycle-aware training. MentoraI aims for holistic wellness transformation via a mobile-first, full-stack web application.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend
-   **Framework & Build System**: React 18 with TypeScript, Vite, Wouter for routing.
-   **UI Component System**: Shadcn/ui, Radix UI, Tailwind CSS, custom design tokens, dark mode, Material Design principles with a wellness-focused color palette (teal primary, purple accents). Custom fonts: Inter, Manrope, JetBrains Mono.
-   **State Management & Data Fetching**: TanStack Query for server state, React hooks for local state, custom AuthContext, localStorage for session/theme.
-   **UI/UX Decisions**: Mobile-first responsive design, elevation system, card-based layouts, badge system, charts and progress bars, gamification elements, sidebar navigation, responsive grid layouts, tab-based content, modal dialogs. Features include an interactive calendar, tool organization, customizable UI preferences, dynamic weather backgrounds, Privacy Mode, Leaderboards, Accountability Partners, Crews with challenges, and personalized N-of-1 experiments.

### Backend
-   **Server Framework**: Express.js with TypeScript, RESTful API design, express-session for WebAuthn session management.
-   **Authentication & Authorization**: Cookie-based authentication with bcrypt, custom middleware, user ownership validation, secure cookie configuration. WebAuthn biometric authentication with mobile support.
-   **Security Features**: Helmet.js, rate limiting, password complexity, input validation with Zod schemas.
-   **API Design Pattern**: Resource-based endpoints, consistent error handling, Zod for request validation, shared TypeScript schemas.

### Data Storage Solutions
-   **Database**: PostgreSQL (Neon serverless) with WebSocket support.
-   **ORM & Schema Management**: Drizzle ORM. Schemas cover Users, Preferences, Health metrics, Nutrition, Supplements, Challenges, Reflections, Stats, Water intake, Steps, Notes, AI conversations, Workout plans, Exercise library, Price alerts, Financial Transactions, Drug Library, Calendar Events, Personal Experiments, Accountability, Crews, Recipes, Running Circuits, Trails, and Biohacking.
-   **Data Access Layer**: IStorage interface, Repository pattern, cascade deletion, date-based queries.

### Design System
-   **Color Scheme**: Dark mode primary (deep navy-black), vibrant teal primary, soft purple accent, semantic colors. Light mode support.

### Key Features (Technical Implementations)
-   **Workout Scheduling & Calendar Integration**: Week-based scheduling, rest day support, multi-day program automation, calendar cache optimization, drag-and-drop event management, workout tracking from calendar.
-   **Exercise Performance Tracking & Progression**: Set-by-set logging, performance history, progression analysis with AI recommendations, dashboard metrics.
-   **Pre-Built Workout Programs**: Example program "For The Ladies - Advanced" demonstrating progressive overload, advanced techniques, and detailed exercise breakdowns.
-   **Mood & Mental State Tracking**: Daily logging, 30-day trend analysis, aggregated insights, date-based queries.
-   **Training Load Analysis**: Exponential Moving Averages (ATL, CTL), Training Stress Balance (TSB), multi-source data integration, personalized AI-driven recommendations, 30-day trend visualization.
-   **Push Notifications System**: Capacitor LocalNotifications for mobile reminders, customizable notification preferences (workout, hydration, mood, supplement, challenge, recovery, training load warnings).
-   **Analytics & Insights Dashboard**: Comprehensive analytics with interactive charts showing training load, recovery patterns, nutrition tracking, mood/energy trends, habit streaks, workout completion rates, and key performance metrics overview.
-   **Biohacking Features**:
    -   **Fasting Tracker**: Intermittent fasting timer with protocol selection, live countdown, autophagy milestones, history with mood/energy logging, statistics, and streak tracking.
    -   **Cold/Heat Therapy Logger**: Session tracking for ice baths, cold showers, saunas, hot tubs, and contrast therapy, recording duration, temperature, intensity, mood, recovery impact, and notes. Includes insights dashboard with statistics and trend analysis.
    -   **Biomarker Tracking**: Multi-biomarker monitoring (blood glucose, ketones, HRV, RHR, testosterone, cortisol, custom) with 30-day trend charts, statistical analysis, context tagging, custom biomarker types, and visual goal range indicators.
    -   **Biohacking Insights**: Correlation analysis between fasting sessions, therapy sessions, and biomarker readings. Features activity overview, correlation analysis with data-driven insights, scatter plots, time range filtering, and quick stats.

## External Dependencies
-   **AI Integration**: OpenAI API (GPT-4o-mini).
-   **Third-Party Services**: Google Fonts CDN.
-   **Crypto Market Integration**: Messari API (data.messari.io).
-   **WHOOP Integration**: WHOOP API (api.prod.whoop.com) for health and fitness data sync.
-   **Strava Integration**: Strava API v3 for activity tracking and social fitness features.
-   **FatSecret Nutrition API**: Comprehensive nutrition database integration.
-   **Accessibility & Input**: Web Speech API for text-to-speech and speech recognition.
-   **Barcode & OCR Scanning**: `html5-qrcode` for barcode scanning, `Tesseract.js` for OCR.
-   **Exercise Video Library**: ExerciseDB API (exercisedb-api-teal.vercel.app).
-   **Weather Integration**: Open-Meteo API.
-   **Trail Discovery**: National Park Service API (nps.gov).
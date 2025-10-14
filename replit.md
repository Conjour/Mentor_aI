# MentoraI - Holistic Wellness Intelligence Platform

## Overview
MentoraI is a comprehensive Holistic Wellness Intelligence Platform integrating nutrition tracking, habit building, AI-powered personal growth, cryptocurrency market monitoring, and advanced accessibility features. It aims to empower users through personalized health metrics tracking, meal and workout planning, daily challenges, step counting, and menstrual cycle monitoring. The platform provides AI-driven guidance, text-to-speech, and voice control. Built as a mobile-first, full-stack web application, MentoraI emphasizes motivational aesthetics and accessibility to support users on their wellness transformation, including educational content on drug information and cycle-aware training.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend
-   **Framework & Build System**: React 18 with TypeScript, Vite, Wouter for routing.
-   **UI Component System**: Shadcn/ui, Radix UI, Tailwind CSS, custom design tokens, dark mode, Material Design principles with a wellness-focused color palette (teal primary, purple accents). Custom fonts: Inter, Manrope, JetBrains Mono.
-   **State Management & Data Fetching**: TanStack Query for server state, React hooks for local state, custom AuthContext, localStorage for session/theme.
-   **UI/UX Decisions**: Mobile-first responsive design, elevation system, card-based layouts, badge system, charts and progress bars, gamification elements, sidebar navigation, responsive grid layouts, tab-based content, modal dialogs. Features interactive calendar, tool organization (Recent, Pinned, All Tools), customizable UI preferences, and dynamic weather backgrounds with conditional glassmorphism for the daily planner. New social features include Privacy Mode, Leaderboards, Accountability Partners, and Teams with challenges. Personalized N-of-1 experiments are also supported.

### Backend
-   **Server Framework**: Express.js with TypeScript, RESTful API design.
-   **Authentication & Authorization**: Cookie-based authentication with bcrypt, custom middleware, user ownership validation, secure cookie configuration.
-   **API Design Pattern**: Resource-based endpoints, consistent error handling, Zod for request validation, shared TypeScript schemas.

### Data Storage Solutions
-   **Database**: PostgreSQL (Neon serverless) with WebSocket support.
-   **ORM & Schema Management**: Drizzle ORM. Schema includes: Users, User preferences, Health metrics, Nutrition plans/food logs, Supplement tracking, Challenges, Reflections, User stats/achievements, Water intake, Steps logs, Notes, AI nutritionist conversations/messages, Workout plans (JSONB), Exercise library, Price alerts, Favorite assets, `drugLibrary`, `calendarEvents`, `personalExperiments`, `experimentLogs`, `accountabilityPairs`, `teams`, `teamMembers`, `teamChallenges`, `recipes`, `recipeIngredients`, `recipeInstructions`, `communityRecipes`, `runningCircuits`, `runningCircuitLogs`, `trails`, `savedTrails`, `trailReviews`, `financialTransactions`.
-   **Data Access Layer**: IStorage interface, Repository pattern, cascade deletion, date-based queries.

### Design System
-   **Color Scheme**: Dark mode primary (deep navy-black), vibrant teal primary, soft purple accent, semantic colors. Light mode support.

## External Dependencies
-   **AI Integration**: OpenAI API (GPT-4o-mini) for personalized plans, chat, and recipe macro verification.
-   **Third-Party Services**: Google Fonts CDN.
-   **Crypto Market Integration**: Messari API (data.messari.io) for real-time market data, price alerts, and news.
-   **WHOOP Integration**: WHOOP API (api.prod.whoop.com) for health and fitness data sync - recovery, sleep, workouts, cycles, body measurements. OAuth 2.0 authentication with automatic token refresh.
-   **Accessibility & Input**: Web Speech API for text-to-speech and speech recognition.
-   **Barcode & OCR Scanning**: `html5-qrcode` for barcode scanning, Open Food Facts API for nutrition data, `Tesseract.js` for OCR.
-   **Exercise Video Library**: YouTube embeds from Muscle & Strength (muscleandstrength.com).
-   **Weather Integration**: Open-Meteo API for real-time weather data and reverse geocoding.
-   **Trail Discovery**: National Park Service API (nps.gov) for trail and park information.
-   **Key NPM Dependencies**: @radix-ui/*, recharts, react-hook-form, @hookform/resolvers, Zod, class-variance-authority, clsx/tailwind-merge, tsx, esbuild.

## Recent Changes (October 14, 2025)
### WHOOP API Integration
1. **Complete WHOOP Integration** (/whoop):
   - **OAuth 2.0 authentication** with state parameter for session persistence across redirects
   - Comprehensive data syncing: Recovery metrics (HRV, resting heart rate, skin temp, SPO2, recovery score), Sleep analysis (sleep performance, efficiency, consistency, stages), Workout tracking (strain, calories, heart rate zones), Physiological cycles (strain, recovery, sleep scores, day strain), Body measurements (height, weight, max heart rate)
   - Real-time health data visualizations with Recharts line/bar charts
   - Dashboard with connection status, sync controls, and comprehensive metrics display
   - Database schema: `whoopTokens`, `whoopRecovery`, `whoopSleep`, `whoopWorkouts`, `whoopCycles`, `whoopBodyMeasurements`
   - Integration with main dashboard showing connection status and quick access
   - Supports offline scope for continuous data access via refresh tokens
   - API scopes: offline, read:profile, read:recovery, read:cycles, read:workout, read:sleep, read:body_measurement
   - Automatic 30-day data retention and sync capabilities
   - **Bug Fix**: Corrected apiRequest parameter order in sync and disconnect mutations
   
2. **WHOOP Live Data Page** (/whoop-live):
   - Real-time WHOOP metrics with auto-refresh every 5 seconds
   - Live/Paused toggle for data streaming control
   - Latest recovery, sleep, workout, and cycle metrics display
   - Color-coded performance scores (green ≥67%, yellow 34-66%, red <34%)
   - Last updated timestamp with visual indicators
   - Data summary showing total records across all categories
   - Automatic polling with background refresh support
   
3. **Real-time Webhook Integration**: 
   - Webhook endpoint at `/api/whoop/webhook` for real-time WHOOP data updates
   - HMAC SHA256 signature validation for webhook security
   - Automatic data sync on sleep.updated, workout.updated, recovery.updated events
   - Support for v2 webhooks with UUID identifiers
   - Handles deletion events (sleep.deleted, workout.deleted, recovery.deleted)
   - Automatic token refresh for webhook requests
   - Fast response times with asynchronous data processing
   
4. **Privacy Policy** (/privacy):
   - Comprehensive privacy policy page for WHOOP OAuth compliance
   - Public access (no authentication required)
   - Details on data collection, third-party integrations, and user rights

### Push/Pull/Legs 3-Day Split Program
1. **New Workout Program** - Added comprehensive Push/Pull/Legs 3-day split with cardio protocol
   - Day 1: Pull (7 exercises, 60 min) - Pullups, Dumbbell Rows, Cable Rows, Seated Machine Rows, Lat Pulldown, Dumbbell Curls, Hammer Curls
   - Day 2: Push (7 exercises, 65 min) - Decline Bench, Normal Bench, Pec Fly, Shoulder Press, Lateral Raises, Tricep Rope Pulldown, Dips
   - Day 3: Legs (7 exercises, 60 min) - Pendulum Squats, RDL, Bulgarian Split Squats, Hip Thrusts, Leg Extension, Leg Curl, Calf Raises
   - Cardio Protocol (1 exercise, 20 min) - Moderate pace cardio 2-3x/week, max 5km in 15-20 minutes
   - All exercises include detailed descriptions, sets, reps, muscle groups, subcategories, movement patterns, difficulty, rest time, equipment
   - Backend deduplication prevents creating duplicate plans
   - Frontend button to load all 4 workouts with single click
2. **3-Day Advanced Program Split** - Split single workout into 3 separate tabbed workouts
   - Day 1: Chest/Triceps/Abs (7 exercises, 35 min)
   - Day 2: Back/Biceps (6 exercises, 30 min)
   - Day 3: Legs/Abs (6 exercises, 35 min)
3. **Tab Default Fix** - Fixed tab navigation to ensure first plan in program is selected by default
   - Tabs now correctly default to `sortedCurrentProgram[0]` instead of potentially mismatched `currentPlan.id`
   - Ensures exercise completion tracking works correctly when switching between multi-day program tabs

## Recent Changes (October 13, 2025)
### New Features
1. **Recipe Builder** (/recipe-builder):
   - Create custom recipes with ingredients and cooking instructions
   - Automatic macro calculation (calories, protein, carbs, fat)
   - AI-powered verification using OpenAI GPT-4o-mini
   - Community recipe sharing with verification status badges
   - Multi-serving support and cooking time tracking

2. **Running Circuit Tracker** (/running-circuits):
   - GPS-enabled route creation and storage
   - Performance metric logging (pace, heart rate, calories)
   - Distance and elevation gain tracking
   - Circuit difficulty ratings
   - Historical run log viewing

3. **Trail Discovery** (/trails):
   - National Park Service API integration for trail search
   - Save favorite trails with personal notes
   - Trail completion tracking
   - Difficulty filtering
   - Park information and external links

4. **Financial Journal** (/financial-journal):
   - Track spending habits across 7 categories (utilities, necessities, entertainment, food, transport, healthcare, other)
   - Log transactions with amount, payment method, date, and notes
   - Monthly financial statement with category breakdowns
   - Visual category breakdown with progress bars
   - Amount precision using cents storage (integer)
   - Transaction list with color-coded category badges

5. **Drug & Medication Research Library** (/drug-library):
   - Comprehensive educational resource covering performance-enhancing drugs, mental health medications, and autism treatments
   - Research-based content from NIDA, FDA, Cleveland Clinic, Mayo Clinic, NCBI, WADA, USADA
   - **Performance-Enhancing Substances**: Anabolic steroids (AAS), SARMs, TRT, HGH, EPO
   - **Bipolar Type 2 Medications**: Lithium, Lamotrigine (Lamictal), Quetiapine (Seroquel)
   - **Autism Spectrum Disorder Treatments**: Risperidone (Risperdal), Aripiprazole (Abilify)
   - Tab-based organization: Recreational drugs vs. Prescription medications
   - Body system effects (brain, heart, liver, lungs, kidneys, digestive)
   - Risk indicators: addiction potential, overdose risk, withdrawal symptoms
   - Medical uses, dosage information, and drug interactions
   - Color-coded severity levels for health risks
   - Medical disclaimers emphasizing educational purpose only
   - Interactive detail dialogs with comprehensive safety information
   - Detailed information on FDA-approved treatments for bipolar depression and autism-related irritability

6. **Workout Programs** (/workout):
   - **Tab-based day organization**: Multi-day programs automatically detected and displayed with tabs for easy navigation
   - **Intense Shred 5-Day Program**:
     - Advanced 5-day training split with comprehensive intensity techniques
     - Day 1: Chest & Abs (9 exercises), Day 2: Back (5 exercises), Day 3: Shoulders (4 exercises)
     - Day 4: Arms (5 exercises), Day 5: Legs (6 exercises)
     - HIIT Cardio Protocol (20-minute high-intensity interval training)
     - Advanced intensity methods: forced reps, drop sets, rest-pause, supersets, holds
   - **3-Day Advanced Program**:
     - Split into 3 separate tabbed workouts
     - Day 1: Chest/Triceps/Abs (7 exercises, 35 min)
     - Day 2: Back/Biceps (6 exercises, 30 min)
     - Day 3: Legs/Abs (6 exercises, 35 min)
     - Progressive overload, circuits, and superset training
   - **Push/Pull/Legs 3-Day Split**:
     - Day 1: Pull (7 exercises, 60 min) - Back and bicep development
     - Day 2: Push (7 exercises, 65 min) - Chest, shoulders, and triceps
     - Day 3: Legs (7 exercises, 60 min) - Complete leg development
     - Cardio Protocol: Moderate pace cardio 2-3x/week, max 5km in 15-20 minutes
   - Each exercise includes detailed descriptions, sets, reps, muscle groups, difficulty, rest time, equipment
   - Intelligent program grouping: Workouts with matching base names automatically grouped together
   - Sorted display: Day-numbered workouts sorted numerically, non-day workouts (HIIT, Cardio) appear last

7. **Daily Planner Non-Negotiable Tasks** (/planner):
   - Tasks can be marked as "non-negotiable" (must be completed today)
   - Non-negotiable checkbox in task creation dialog
   - Shield icon badge displays on non-negotiable tasks
   - Database schema includes nonNegotiable boolean field (default false)
   - Visual indicator helps prioritize critical daily tasks
   - Weather glassmorphism effects removed for better visibility (no backdrop-blur or translucent backgrounds)

8. **Workout Exercise Checklist** (/workout):
   - Interactive checkboxes for each exercise in workout plans
   - Track exercise completion per workout session (date-based)
   - Completed exercises display with strikethrough text and highlighted background
   - Visual feedback: Completed exercises show in primary color with 30% opacity
   - Completion state persists for the current day
   - Database schema: `exerciseCompletions` table with unique constraint per user/workout/exercise/date
   - Toggle completion on/off by clicking checkbox
   - Works with both single workouts and multi-day programs
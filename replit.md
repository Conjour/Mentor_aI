# MentoraI - Holistic Wellness Intelligence Platform

## Overview
MentoraI is a comprehensive Holistic Wellness Intelligence Platform designed to empower users through personalized health metrics tracking, nutrition tracking, habit building, and AI-powered personal growth. It integrates meal and workout planning, daily challenges, step counting, menstrual cycle monitoring, and cryptocurrency market monitoring. The platform provides AI-driven guidance, text-to-speech, and voice control, emphasizing motivational aesthetics and advanced accessibility features. MentoraI supports users with educational content on drug information and cycle-aware training, aiming to foster holistic wellness transformation via a mobile-first, full-stack web application.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend
-   **Framework & Build System**: React 18 with TypeScript, Vite, Wouter for routing.
-   **UI Component System**: Shadcn/ui, Radix UI, Tailwind CSS, custom design tokens, dark mode, Material Design principles with a wellness-focused color palette (teal primary, purple accents). Custom fonts: Inter, Manrope, JetBrains Mono.
-   **State Management & Data Fetching**: TanStack Query for server state, React hooks for local state, custom AuthContext, localStorage for session/theme.
-   **UI/UX Decisions**: Mobile-first responsive design, elevation system, card-based layouts, badge system, charts and progress bars, gamification elements, sidebar navigation, responsive grid layouts, tab-based content, modal dialogs. Features include an interactive calendar, tool organization, customizable UI preferences, dynamic weather backgrounds, Privacy Mode, Leaderboards, Accountability Partners, Crews with challenges, and personalized N-of-1 experiments.

### Backend
-   **Server Framework**: Express.js with TypeScript, RESTful API design.
-   **Authentication & Authorization**: Cookie-based authentication with bcrypt, custom middleware, user ownership validation, secure cookie configuration.
-   **API Design Pattern**: Resource-based endpoints, consistent error handling, Zod for request validation, shared TypeScript schemas.

### Data Storage Solutions
-   **Database**: PostgreSQL (Neon serverless) with WebSocket support.
-   **ORM & Schema Management**: Drizzle ORM. Schemas cover Users, Preferences, Health metrics, Nutrition, Supplements, Challenges, Reflections, Stats, Water intake, Steps, Notes, AI conversations, Workout plans, Exercise library, Price alerts, Financial Transactions, Drug Library, Calendar Events, Personal Experiments, Accountability, Crews, Recipes, Running Circuits, and Trails.
-   **Data Access Layer**: IStorage interface, Repository pattern, cascade deletion, date-based queries.

### Design System
-   **Color Scheme**: Dark mode primary (deep navy-black), vibrant teal primary, soft purple accent, semantic colors. Light mode support.

## Key Features

### Workout Scheduling & Calendar Integration
-   **Week-Based Scheduling**: Schedule multi-day workout programs by week with intelligent rest day management (removed time-based scheduling in favor of date-based organization).
-   **Rest Day Support**: Interactive 7-day selector to designate rest days (default: weekends). Workouts automatically skip rest days when scheduling multi-day programs.
-   **Multi-Day Program Automation**: Single action schedules entire workout program (e.g., 5-day "Intense Shred" automatically scheduled Mon-Fri with weekend rest).
-   **Calendar Cache Optimization**: Predicate-based query invalidation ensures calendar immediately reflects scheduled workouts across all month views.
-   **Drag-and-Drop Event Management**: HTML5 drag API enables intuitive calendar event rescheduling - users can click and drag any event between dates with visual feedback (semi-transparent dragging state, highlighted drop zones). System prevents same-date drops and automatically updates event dates via PUT mutation.
-   **Workout Tracking from Calendar**: Click workout events to open WorkoutActionDialog with "Begin Workout" or "Edit Event" options. "Begin Workout" navigates to workout tracking page where users can log exercise performance (sets, reps, weight). Calendar events include workoutPlanId linkage for seamless integration.
-   **API Endpoints**: 
    -   `POST /api/users/:userId/workout-plans/schedule-program` - Schedule multi-day program with restDays array validation
    -   `POST /api/users/:userId/workout-plans/:planId/schedule` - Schedule single workout with workoutPlanId
    -   `GET /api/users/:userId/workout-plans/:planId` - Fetch individual workout plan for tracking page

### Exercise Performance Tracking & Progression
-   **Set-by-Set Logging**: Track individual sets with reps completed, weight used, difficulty rating (1-10), and optional notes per workout.
-   **Performance History**: View complete workout history grouped by date, showing all sets with reps, weight, and difficulty for each exercise.
-   **Progression Analysis**: Intelligent algorithm analyzes last 9 sets (approximately 3 workouts) to provide personalized recommendations:
    -   **Weight Increases**: Recommended when difficulty is low (≤4/10) and hitting target reps consistently (5% increase or 5lbs minimum).
    -   **Moderate Adjustments**: Small weight increases (2.5%) when exceeding target reps with moderate effort (5-7/10 difficulty).
    -   **Weight Decreases**: Suggested when difficulty is high (≥8/10) and not reaching target reps (10% decrease for form improvement).
    -   **Maintenance**: Encourages current weight when in optimal range (target reps ±1, 6-8/10 difficulty).
-   **Performance Metrics**: Dashboard displays average reps, weight, and difficulty for each exercise based on recent performance.
-   **Database Schema**: `exercise_performance` table stores userId, workoutPlanId, exerciseName, date, setNumber, repsCompleted, weightUsed, difficultyRating, and notes.
-   **API Endpoints**: 
    -   `POST /api/users/:userId/exercise-performance` - Log performance data
    -   `GET /api/users/:userId/exercise-performance/:exerciseName` - Retrieve exercise history
    -   `GET /api/users/:userId/exercise-progression/:exerciseName` - Get progression recommendations
    -   `GET /api/users/:userId/workout-performance?workoutPlanId=X&date=Y` - Get all performance for a specific workout
    -   `GET /api/users/:userId/exercise-history/:exerciseName?days=30` - Get exercise history for specified days

### Pre-Built Workout Programs
-   **For The Ladies - Advanced**: Premium 5-day progressive overload program targeting glute development and full-body strength
    -   **Day 1 - Glute Muscle Monday**: Hip thrusts (50-110kg progression), B-stance RDLs, squats, hyperextensions, step-ups, stairmaster
    -   **Day 2 - Back & Biceps**: Assisted pull-ups, seated cable rows, face pulls, rear delt flyes, cable/hammer curls, weighted planks
    -   **Day 3 - Leg Day Wednesday**: Single leg press, leg press (120-180kg progression), leg extensions, leg curls, calf raises, cable crunches
    -   **Day 4 - Chest & Triceps**: Incline DB press, Smith/barbell bench, chest flyes, tricep pushdowns, overhead extensions, hanging knee raises
    -   **Day 5 - Glute Muscle Friday**: Hip thrusts, B-stance RDLs, squats, hyperextensions, cable step-ups (8-8-8 drop set method), stairmaster
    -   **Advanced Techniques**: B-stance variations, progressive loading schemes (weekly weight increases), 8-8-8 drop set finishers, tempo control (3-1-3)
    -   **API Endpoint**: `POST /api/users/:userId/workout-plans/for-the-ladies-advanced` - Creates all 5 workouts with detailed exercise descriptions

## External Dependencies
-   **AI Integration**: OpenAI API (GPT-4o-mini) for personalized plans, chat, and recipe macro verification.
-   **Third-Party Services**: Google Fonts CDN.
-   **Crypto Market Integration**: Messari API (data.messari.io) for real-time market data, price alerts, and news.
-   **WHOOP Integration**: WHOOP API (api.prod.whoop.com) for health and fitness data sync (recovery, sleep, workouts, cycles, body measurements) via OAuth 2.0.
    -   **Sport ID Mapping**: Comprehensive mapping of 85+ WHOOP sport IDs to readable names (Running, Cycling, Swimming, HIIT, Functional Fitness, etc.) for enhanced workout display.
    -   **Intensity Levels**: Workouts display with context-aware intensity labels based on strain values (High Intensity ≥18, Moderate-High ≥14, Moderate ≥10, Light <10).
    -   **Dashboard Integration**: Auto-sync on page load, main dashboard displays key WHOOP metrics (recovery, sleep, duration, latest workout).
-   **Strava Integration**: Strava API v3 for activity tracking and social fitness features via OAuth 2.0.
    -   **Activity Sync**: Automatic import of runs, rides, swims, and other activities with detailed metrics (distance, duration, pace, elevation, heart rate, calories).
    -   **OAuth Flow**: Secure authorization with automatic token refresh for expired access tokens.
    -   **Activity Display**: Rich activity cards showing sport type, distance, duration, average speed, elevation gain, heart rate data, and kudos count.
    -   **Manual Sync**: One-click sync button to fetch latest activities from Strava API.
    -   **Data Storage**: Activities stored in `strava_activities` table with polyline map data, raw JSON for extensibility.
    -   **API Endpoints**: 
        -   `GET /api/strava/auth-url` - Generate OAuth authorization URL
        -   `GET /api/strava/callback` - Handle OAuth callback and token exchange
        -   `GET /api/users/:userId/strava/status` - Check connection status
        -   `POST /api/users/:userId/strava/sync` - Manually sync recent activities
        -   `GET /api/users/:userId/strava/activities` - Retrieve stored activities
        -   `DELETE /api/users/:userId/strava/disconnect` - Disconnect account
        -   `POST /api/users/:userId/strava/refresh-token` - Refresh expired token
-   **Mood & Mental State Tracking**: Daily mood logging with energy and stress monitoring for mental wellness insights.
    -   **Daily Entry System**: Log mood (Happy, Content, Neutral, Stressed, Sad, Anxious), energy level (1-10), stress level (1-10), and optional notes.
    -   **30-Day Trend Analysis**: Line chart visualization showing mood, energy, and stress patterns over time with color-coded metrics (green for energy, red/orange for stress).
    -   **Aggregated Insights**: Calculate average mood score, energy, and stress levels with total log count for trend analysis.
    -   **Date-Based Queries**: Fetch mood logs for specific date ranges (default 30 days) with server-side filtering.
    -   **Database Schema**: `mood_logs` table stores id, userId, date, mood, energy, stress, notes with date-based indexing.
    -   **API Endpoints**:
        -   `GET /api/users/:userId/mood-logs?startDate=X&endDate=Y` - Fetch mood logs for date range
        -   `POST /api/users/:userId/mood-logs` - Create new mood log entry
        -   `GET /api/users/:userId/mood-logs/trends` - Get 30-day aggregated trends
-   **Training Load Analysis**: Advanced fitness metrics combining WHOOP, Strava, and workout data for optimal training management.
    -   **Exponential Moving Averages**: ATL (Acute Training Load - 7-day EMA) and CTL (Chronic Training Load - 42-day EMA) calculations using exponential decay factors (ATL: 2/8, CTL: 2/43).
    -   **Training Stress Balance (TSB)**: CTL minus ATL metric indicating freshness (positive = fresh, negative = fatigued) with color-coded status badges.
    -   **Multi-Source Data Integration**: Combines WHOOP strain values, Strava activity strain, and workout performance tracking for comprehensive load calculation.
    -   **Personalized Recommendations**: AI-driven training guidance based on recovery scores and TSB values (Fresh: TSB > 5, Optimal: 0-5, Moderate Fatigue: -5-0, High Fatigue: < -5).
    -   **30-Day Trend Visualization**: Line chart displaying ATL, CTL, and TSB evolution with date-based tracking and recharts rendering.
    -   **One-Click Calculation**: Manual trigger to recalculate training load metrics from latest WHOOP, Strava, and workout data.
    -   **Database Schema**: `training_load` table stores id, userId, date, acuteLoad, chronicLoad, trainingStressBalance, dailyStrain, recoveryScore, recommendation.
    -   **API Endpoints**:
        -   `GET /api/users/:userId/training-load?startDate=X&endDate=Y` - Fetch training load data for date range
        -   `POST /api/users/:userId/training-load/calculate` - Calculate/update ATL, CTL, TSB from all data sources
-   **Accessibility & Input**: Web Speech API for text-to-speech and speech recognition.
-   **Barcode & OCR Scanning**: `html5-qrcode` for barcode scanning, Open Food Facts API for nutrition data, `Tesseract.js` for OCR.
-   **Exercise Video Library**: ExerciseDB API (exercisedb-api-teal.vercel.app) - Free API with 100 exercises per request limit (1,500 total), Spanish-language exercises with user-selectable language preference. Translation uses comprehensive manual mapping (100+ fitness terms) with 24-hour server-side caching.
    -   **Language Preference**: Users can choose between English (auto-translated) or Spanish (original) exercise names and instructions via Settings > Accessibility tab. Preference is stored in user preferences and applied across Exercise Library and Workout Plans. Query caching ensures correct language is displayed based on user preference.
-   **Weather Integration**: Open-Meteo API for real-time weather data and reverse geocoding.
-   **Trail Discovery**: National Park Service API (nps.gov) for trail and park information.
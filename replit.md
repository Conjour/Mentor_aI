# MentoraI - Holistic Wellness Intelligence Platform

## Overview
MentoraI is a comprehensive Holistic Wellness Intelligence Platform designed to empower users through personalized health metrics tracking, nutrition tracking, habit building, and AI-powered personal growth. It integrates meal and workout planning, daily challenges, step counting, menstrual cycle monitoring, and cryptocurrency market monitoring. The platform provides AI-driven guidance, text-to-speech, and voice control, emphasizing motivational aesthetics and advanced accessibility features. MentoraI supports users with educational content on drug information and cycle-aware training, aiming to foster holistic wellness transformation via a mobile-first, full-stack web application.

## User Preferences
Preferred communication style: Simple, everyday language.

## Recent Changes
- **Activities Tab Hidden** (Oct 2025): Commented out Activities section in sidebar (Financial Journal, End of Life Credits, Crypto Markets). Pages remain accessible via direct URLs but hidden from navigation menu per user request.
- **Hydration Science Page Updates** (Oct 2025): Removed video demonstration from Timing tab, converted all measurements from ounces to milliliters (e.g., 16-24 oz → 500-700 ml, body weight formula changed from lbs×oz to kg×ml). All timing protocols, hydration factors, and myths now use metric units exclusively.
- **Sidebar Navigation Reorganization** (Oct 2025): Restructured sidebar to 11 logical categories for improved navigation: Main (2: Dashboard, Challenges), Health (13: Track, Women's Health, Training Load, health education), Mental (5: mood tracking, mental performance, wellness), Nutrition (8: nutrition tracking, AI nutritionist, recipes, pantry), Fitness (6: workouts, exercise library, training), Planning (4: planner, calendar, reminders, notes), Tracking (3: habits, steps, experiments), Activities (3: financial, crypto, credits - NOW HIDDEN), Social (3: leaderboards, accountability, crews), Biohacking (4: fasting, therapy, biomarkers, insights), Integrations (3: WHOOP Integration, WHOOP Live Data, Strava Integration)
- **Video Demonstrations Added**: Added YouTube video demonstrations to 5 stretching exercises in Mobility & Flexibility page (90/90 Hip Stretch, Cat-Cow, World's Greatest Stretch, Ankle Dorsiflexion, Shoulder Dislocates). All videos use responsive 16:9 iframe embeds
- **Water Tracking Units Update**: Converted water tracking system from cups to milliliters throughout entire stack (database schema renamed `cups` to `milliliters`, API routes, frontend UI). Water goal updated to 2000 mL (previously 8 cups), reward threshold at 2000 mL
- Completed all 12 comprehensive educational topics in "Knowledge & Preparation" section with consistent 5-tab structure (Overview, Strategies, Tools/Protocols, Testing/Tracking, Myths)
- Added **Injury Prevention & Management** page with 10 common training injuries (tendinitis, muscle strains, stress fractures, lower back pain, shoulder impingement, knee pain, plantar fasciitis, shin splints, tennis/golfer's elbow, rotator cuff issues) categorized by severity and recovery time, RICE protocol, 8 prevention strategies, progressive return-to-training protocol, and 6 injury myths debunked
- Added **Cardiovascular Health** page with 5 cardio training methods (LISS, MISS, HIIT, Tabata, Fartlek) with intensity zones, heart rate optimization guide with 5 training zones, 8 cardiovascular health markers (RHR, HRV, VO2 max, blood pressure, recovery time, cardiac output, stroke volume, arterial stiffness), sample 12-week cardio progression plan, and 6 cardio myths debunked
- Added **Mobility & Flexibility** page with 10 movement patterns (hip hinge, squat, lunge, push, pull, rotation, anti-rotation, loaded carry, single-leg balance, overhead reach) categorized by difficulty, daily stretching protocol (dynamic morning routine, static evening routine), 6 assessment tools (squat test, shoulder mobility, hip flexor, hamstring, thoracic spine, ankle dorsiflexion), and 6 mobility myths debunked
- Added **Mental Performance & Stress Management** page with 8 cognitive optimization strategies (meditation, quality sleep, strategic breaks, physical exercise, nutrition, brain training, social connection, stress management) categorized by effectiveness, 6 stress management techniques (box breathing, progressive muscle relaxation, mindfulness meditation, journaling, time in nature, social support), performance tracking metrics (focus duration, decision quality, reaction time, memory recall, stress levels, sleep quality), and 6 mental performance myths debunked
- Added **Hormone Optimization** page with 4 key hormones (testosterone, thyroid, cortisol, insulin) including functions and optimization strategies, natural optimization protocols (sleep 7-9h, strength training, stress management, nutrition, healthy fats, micronutrients), lifestyle factors impact analysis, hormone testing guide (timing, frequency, key markers), and 6 hormone myths debunked
- Previous additions: Training Principles & Programming, Recovery Science & Optimization, Supplementation Guide, Nutrition Fundamentals, Hydration Science & Optimization, Sleep Science & Optimization, Respiratory Health

## System Architecture

### Frontend
-   **Framework & Build System**: React 18 with TypeScript, Vite, Wouter for routing.
-   **UI Component System**: Shadcn/ui, Radix UI, Tailwind CSS, custom design tokens, dark mode, Material Design principles with a wellness-focused color palette (teal primary, purple accents). Custom fonts: Inter, Manrope, JetBrains Mono.
-   **State Management & Data Fetching**: TanStack Query for server state, React hooks for local state, custom AuthContext, localStorage for session/theme.
-   **UI/UX Decisions**: Mobile-first responsive design, elevation system, card-based layouts, badge system, charts and progress bars, gamification elements, sidebar navigation, responsive grid layouts, tab-based content, modal dialogs. Features include an interactive calendar, tool organization, customizable UI preferences, dynamic weather backgrounds, Privacy Mode, Leaderboards, Accountability Partners, Crews with challenges, and personalized N-of-1 experiments.

### Backend
-   **Server Framework**: Express.js with TypeScript, RESTful API design, express-session for WebAuthn session management.
-   **Authentication & Authorization**: Cookie-based authentication with bcrypt, custom middleware, user ownership validation, secure cookie configuration. WebAuthn biometric authentication with mobile support (secure cookies, sameSite: 'none'). Case-insensitive username lookup for improved UX.
-   **Security Features**: 
    -   Helmet.js security headers (XSS protection, clickjacking prevention, HSTS, CSP)
    -   Rate limiting on authentication endpoints (5 attempts per 15 min for login/register, 3 per hour for password reset)
    -   Password complexity requirements (8+ chars, uppercase, lowercase, number)
    -   Input validation with Zod schemas across all endpoints
-   **API Design Pattern**: Resource-based endpoints, consistent error handling, Zod for request validation, shared TypeScript schemas.

### Data Storage Solutions
-   **Database**: PostgreSQL (Neon serverless) with WebSocket support.
-   **ORM & Schema Management**: Drizzle ORM. Schemas cover Users, Preferences, Health metrics, Nutrition, Supplements, Challenges, Reflections, Stats, Water intake, Steps, Notes, AI conversations, Workout plans, Exercise library, Price alerts, Financial Transactions, Drug Library, Calendar Events, Personal Experiments, Accountability, Crews, Recipes, Running Circuits, Trails, and Biohacking (Fasting Sessions, Therapy Sessions, Biomarkers).
-   **Data Access Layer**: IStorage interface, Repository pattern, cascade deletion, date-based queries.

### Design System
-   **Color Scheme**: Dark mode primary (deep navy-black), vibrant teal primary, soft purple accent, semantic colors. Light mode support.

### Key Features (Technical Implementations)
-   **Workout Scheduling & Calendar Integration**: Week-based scheduling, rest day support, multi-day program automation, calendar cache optimization, drag-and-drop event management, workout tracking from calendar.
-   **Exercise Performance Tracking & Progression**: Set-by-set logging, performance history, progression analysis with AI recommendations (weight increases/decreases/maintenance), dashboard metrics.
-   **Pre-Built Workout Programs**: Example program "For The Ladies - Advanced" demonstrating progressive overload, advanced techniques, and detailed exercise breakdowns.
-   **Mood & Mental State Tracking**: Daily logging, 30-day trend analysis, aggregated insights, date-based queries.
-   **Training Load Analysis**: Exponential Moving Averages (ATL, CTL), Training Stress Balance (TSB), multi-source data integration (WHOOP, Strava, workouts), personalized AI-driven recommendations, 30-day trend visualization.
-   **Push Notifications System**: Capacitor LocalNotifications for mobile reminders, customizable notification preferences (workout reminders, hydration alerts, mood check reminders, supplement tracking, challenge updates, recovery alerts, training load warnings), scheduled and triggered notifications, notification settings page with permission management. Water reminders schedule 10 notifications in advance at user-specified intervals (workaround for Capacitor limitations). All notifications follow no-emoji platform guidelines. Zod validation on preference updates for data integrity.
-   **Analytics & Insights Dashboard**: Comprehensive analytics with interactive charts showing 30-day training load trends (ATL/CTL/TSB), 14-day recovery patterns, 7-day nutrition tracking with macro distribution pie chart (protein/carbs/fat), 30-day mood/energy line charts with trend analysis, habit streak visualization, workout completion rates, and key performance metrics overview. Real-time data integration from WHOOP, Strava, nutrition logs, and workout history.
-   **Biohacking Features**:
    -   **Fasting Tracker**: Intermittent fasting timer with protocol selection (16:8, 18:6, 20:4, OMAD, 24h, 48h, custom), live countdown timer, autophagy milestone tracking (12h ketosis, 16h fat burning, 18h autophagy, 24h peak), fasting history with mood and energy logging, statistics (total fasts, average duration, longest fast), and session management (start/end/break fast). **Streak Tracking**: Consecutive day fasting streaks, longest streak display, and achievement milestones (3-day, 7-day, 14-day, 30-day streaks; 10, 25, 50, 100 total fasts) with unlocked achievement badges and next milestone progress tracking.
    -   **Cold/Heat Therapy Logger**: Session tracking for ice baths, cold showers, saunas, hot tubs, and contrast therapy. Records duration, temperature, intensity, mood, recovery impact (1-10 scale), and notes. Features type-based filtering, weekly summaries, and therapy type statistics (session count, average duration). **Insights Dashboard**: Tab-based insights (Last 7 Days, Last 30 Days, All Time) with detailed statistics (total sessions, total time, avg recovery, avg duration), recovery trend line charts showing changes over time, and session distribution bar charts showing therapy type breakdown.
    -   **Biomarker Tracking**: Multi-biomarker monitoring including blood glucose, ketones, HRV, resting heart rate, testosterone, cortisol, and custom biomarkers. Features 30-day trend charts with Recharts, statistical analysis (average, min, max, trend), context tagging (fasted, post-meal, morning, evening, pre/post-workout), and biomarker type filtering. **Custom Biomarker Types**: Users can create custom biomarker types with name, unit, optional description, and goal ranges (minimum, maximum, target values). **Goal Range Indicators**: Visual color-coded badges (in range, above target, below target) for each biomarker reading based on user-defined goal ranges.
    -   **Biohacking Insights**: Comprehensive correlation analysis showing relationships between fasting sessions, therapy sessions, and biomarker readings. Features include: activity overview bar chart tracking all biohacking activities over time, fasting & biomarker correlation analysis with data-driven insights (e.g., "Readings are 15% higher within 48h of fasting"), therapy & biomarker correlation with recovery impact trends, fasting & therapy relationship scatter plots, time range filtering (7/30/90 days), and quick stats dashboard showing total sessions across all biohacking practices.

## External Dependencies
-   **AI Integration**: OpenAI API (GPT-4o-mini).
-   **Third-Party Services**: Google Fonts CDN.
-   **Crypto Market Integration**: Messari API (data.messari.io).
-   **WHOOP Integration**: WHOOP API (api.prod.whoop.com) for health and fitness data sync (recovery, sleep, workouts, cycles) via OAuth 2.0, including sport ID mapping and intensity levels.
-   **Strava Integration**: Strava API v3 for activity tracking and social fitness features via OAuth 2.0, including activity sync, OAuth flow, and activity display.
-   **FatSecret Nutrition API**: Comprehensive nutrition database integration for food tracking and macro logging, including search, barcode scanning, and detailed nutrition data via OAuth 2.0.
-   **Accessibility & Input**: Web Speech API for text-to-speech and speech recognition.
-   **Barcode & OCR Scanning**: `html5-qrcode` for barcode scanning, `Tesseract.js` for OCR.
-   **Exercise Video Library**: ExerciseDB API (exercisedb-api-teal.vercel.app) with user-selectable language preference (English/Spanish) and comprehensive manual mapping.
-   **Weather Integration**: Open-Meteo API.
-   **Trail Discovery**: National Park Service API (nps.gov).
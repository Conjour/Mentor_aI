# MentoraI - Holistic Wellness Intelligence Platform

## Overview
MentoraI is a comprehensive Holistic Wellness Intelligence Platform designed to empower users through personalized health metrics tracking, nutrition tracking, habit building, and AI-powered personal growth. It integrates meal and workout planning, daily challenges, step counting, menstrual cycle monitoring, and cryptocurrency market monitoring. The platform provides AI-driven guidance, text-to-speech, and voice control, emphasizing motivational aesthetics and advanced accessibility features. MentoraI supports users with educational content on drug information and cycle-aware training, aiming to foster holistic wellness transformation via a mobile-first, full-stack web application.

## User Preferences
Preferred communication style: Simple, everyday language.

## Recent Changes
- Added comprehensive **Training Principles & Programming** page with 8 fundamental principles (progressive overload, specificity, variation, individualization, reversibility, diminishing returns, recovery-adaptation, minimum effective dose), 4 periodization models (linear, undulating, block, conjugate), 6 training variables (intensity, volume, frequency, rest periods, exercise selection, tempo) with goal-specific effects, progression models for beginners/intermediates/advanced lifters, and 6 programming myths debunked with scientific evidence
- Added comprehensive **Recovery Science & Optimization** page with 10 evidence-based recovery modalities (sleep, active recovery, rest days, post-workout nutrition, hydration, stretching, massage/foam rolling, cold therapy, heat therapy, meditation) categorized by effectiveness (high/moderate/low), 6 recovery monitoring indicators (HRV, RHR, sleep quality, soreness, performance, mood), recovery nutrition guide with 6 key nutrients, sample weekly recovery protocol with daily non-negotiables and tier-based prioritization, and 6 recovery myths debunked with scientific evidence
- Added comprehensive **Supplementation Guide** page with 8 core supplements (creatine, protein powder, omega-3, vitamin D3, magnesium, caffeine, beta-alanine, citrulline) categorized by efficacy (strong/moderate/limited evidence), daily timing schedule, 6 quality indicators for choosing safe products (third-party testing, transparent labeling, effective doses, quality forms, GMP certification, minimal additives), safe supplement stacking protocols (beginner/intermediate/advanced), dangerous combination warnings, and 6 supplement myths debunked with scientific evidence
- Added comprehensive **Nutrition Fundamentals** page with 3 macronutrients (protein, carbs, fats) including functions, daily needs, sources, and timing; 6 key micronutrients (vitamins and minerals); complete nutrition label reading guide; 4 meal timing strategies for different goals (muscle gain, fat loss, endurance, general health); and 6 common nutrition myths debunked with scientific evidence
- Added comprehensive **Hydration Science & Optimization** page with baseline calculation formulas, 4 hydration factors (exercise, climate, health, diet), 4 key electrolytes (sodium, potassium, magnesium, calcium), 5 hydration status indicators (severe/moderate/mild dehydration, optimal, overhydration), daily hydration timing protocol, and 6 common myths debunked with scientific evidence
- Added comprehensive **Sleep Science & Optimization** page with detailed education on 4 sleep stages (Light N1, Light N2, Deep N3/SWS, REM), 8 sleep hygiene best practices, 9 common sleep disruptors with scientific explanations, and daily optimization protocol
- Created comprehensive **Respiratory Health** page with asthma management, exercise-induced asthma (EIA), safety information, environmental triggers, and 6 breathing exercises for lung capacity training (diaphragmatic, pursed-lip, box breathing, power breathing, alternate nostril, rib stretch)
- Enhanced **Skin Conditions** page with prominent Prevention & Safety alert emphasizing trigger identification and prevention strategies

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
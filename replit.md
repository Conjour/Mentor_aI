# MentoraI - Holistic Wellness Intelligence Platform

## Overview
MentoraI is a comprehensive Holistic Wellness Intelligence Platform designed to empower users with personalized health metrics tracking, nutrition tracking, habit building, and AI-powered personal growth. It integrates diverse features such as meal/workout planning, daily challenges, step counting, menstrual cycle monitoring, financial tracking, and cryptocurrency market monitoring. The platform provides AI-driven guidance, text-to-speech, voice control, motivational aesthetics, and advanced accessibility, complemented by educational content on drug information and cycle-aware training. MentoraI aims to facilitate holistic wellness transformation through a mobile-first, full-stack web application.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend
-   **Frameworks**: React 18 with TypeScript, Vite, Wouter for routing.
-   **UI**: Shadcn/ui, Radix UI, Tailwind CSS, custom design tokens, dark mode, Material Design principles, wellness-focused color palette, custom fonts (Inter, Manrope, JetBrains Mono).
-   **State Management**: TanStack Query for server state, React hooks for local state, custom AuthContext, localStorage.
-   **UI/UX**: Mobile-first responsive design, elevation system, card-based layouts, badge system, charts, gamification, sidebar navigation, responsive grids, tab-based content, modal dialogs, interactive calendar, customizable UI, dynamic weather backgrounds, Privacy Mode, Leaderboards, Accountability Partners, Crews, personalized N-of-1 experiments.
-   **Mobile Optimization**: 
    - iOS safe area support (notch/home indicator), viewport-fit=cover
    - Android resolution optimization with proper scaling
    - 44x44px minimum touch targets (WCAG AAA)
    - Prevents iOS zoom on input focus (16px font minimum)
    - Touch-action manipulation (removes 300ms click delay)
    - -webkit-overflow-scrolling for smooth iOS scrolling
    - Retina display optimizations (high DPI support)
    - Landscape mode optimizations
    - Pull-to-refresh prevention for PWA experience
    - Responsive typography (14px base on mobile, scaled headings)
    - Mobile-friendly focus states for touch devices
    - Overscroll-behavior containment

### Backend
-   **Server**: Express.js with TypeScript, RESTful API design, express-session for WebAuthn.
-   **Authentication**: Cookie-based authentication with bcrypt, custom middleware, user ownership validation, secure cookie configuration, WebAuthn biometric authentication.
-   **Security**: Helmet.js, rate limiting, password complexity, input validation with Zod schemas.
-   **API Design**: Resource-based endpoints, consistent error handling, Zod for request validation, shared TypeScript schemas.

### Data Storage
-   **Database**: PostgreSQL (Neon serverless) with WebSocket support.
-   **ORM**: Drizzle ORM.
-   **Schemas**: Cover Users, Preferences, Health metrics, Nutrition, Supplements, Challenges, Reflections, Stats, Water intake, Steps, Notes (with Life bill tracking: gym minutes, cigarette packs), AI conversations, Workout plans, Exercise library, Price alerts, Financial Transactions, Drug Library, Calendar Events, Personal Experiments, Accountability, Crews, Recipes, Running Circuits, Trails, and Biohacking.
-   **Data Access**: IStorage interface, Repository pattern, cascade deletion, date-based queries.

### Design System
-   **Color Scheme**: Dark mode primary (deep navy-black), vibrant teal primary, soft purple accent, semantic colors. Light mode support.

### Key Features
-   **AI-Powered Fitness & Nutrition**:
    - **AI Workout Generator**: GPT-4 powered workout program generator that analyzes WHOOP recovery data, workout history, and training load to create personalized exercise programs. Features customizable training split, goals (strength, hypertrophy, endurance, weight loss), difficulty levels, available equipment, and time constraints. Returns comprehensive programs with exercise details, sets, reps, rest periods, progression recommendations, and recovery guidance.
    - **AI Meal Planner**: Intelligent meal planning system that generates personalized weekly meal plans based on nutrition goals, dietary preferences (omnivore, vegetarian, vegan, pescatarian, keto, paleo), allergies/restrictions, meals per day (1-6), calorie targets, and custom macro splits. Provides complete meal plans with recipes, ingredients, cooking instructions, shopping lists, meal prep tips, and nutrition guidance.
    - **Injury Prevention Alert System**: Real-time injury risk monitoring that analyzes training load metrics (ATL, CTL, TSB), WHOOP recovery scores, workout frequency, and consecutive training days. Provides four risk levels (low, moderate, high, critical) with specific alerts for fatigue detection, training load spikes, poor recovery patterns, and excessive training frequency. Includes detailed recommendations for rest, deload weeks, and recovery optimization.
    - **Voice Coach**: Real-time workout guidance system using OpenAI TTS that announces exercises, sets, reps, and rest periods during workouts. Features play/pause/stop controls, automatic exercise progression, rest timer with countdown, skip rest functionality, and current exercise/set progress tracking. Integrated into workout tracking page with visual feedback and voice preference selection (Alloy, Echo, Fable, Onyx, Nova, Shimmer).
-   **Workout Scheduling & Tracking**: Week-based scheduling, rest day support, multi-day program automation, drag-and-drop event management, set-by-set logging, performance history, progression analysis with AI recommendations.
    - **Guided Workout Builder**: 3-step wizard with beginner-friendly templates (Full Body, Upper/Lower Split, Push/Pull/Legs, Rehabilitation, Custom), auto-populated exercises from library, real-time muscle group balance feedback with recommendations, educational tips throughout the process, visual progress indicators, and comprehensive review step before creation.
-   **Running Circuit Tracking with GPS**: Live GPS tracking for creating custom running routes with real-time statistics. Features include:
    - Real-time position tracking using browser Geolocation API
    - Distance calculation using Haversine formula
    - Elevation gain/loss tracking with null-safety handling
    - Live stats display: distance, time, speed, elevation
    - Pause/resume functionality with accurate time tracking
    - Comprehensive circuit metadata: terrain tags, weather conditions, average speed, estimated time, best time
    - Route waypoint storage with timestamp and accuracy data
    - Enhanced UI displaying all circuit details with badges and metrics
-   **Mood & Mental State Tracking**: Daily logging, 30-day trend analysis, aggregated insights.
-   **Training Load Analysis**: Exponential Moving Averages (ATL, CTL), Training Stress Balance (TSB), multi-source data integration, AI-driven recommendations.
-   **Push Notifications**: Capacitor LocalNotifications for customizable reminders (workout, hydration, mood, supplement, challenge, recovery, training load).
-   **Analytics & Insights Dashboard**: Comprehensive analytics with interactive charts for training load, recovery, nutrition, mood/energy, habit streaks, workout completion, and key performance metrics.
-   **Advanced Analytics Dashboard**: Data-driven insights and predictive analytics featuring:
    - Recovery Impact Score: Correlation analysis between WHOOP recovery and workout performance
    - Sleep Quality Index: Sleep consistency, efficiency, and average hours tracking
    - Training Load Balance: Real-time ATL (Acute Training Load), CTL (Chronic Training Load), and TSB (Training Stress Balance) monitoring
    - HRV Trend Analysis: 30-day heart rate variability trends with percentage changes
    - Injury Risk Assessment: Predictive injury risk scoring based on training load and recovery balance
    - Performance Forecast: 7-day optimal performance window predictions
    - Key Insights: AI-generated insights with severity indicators showing correlations between recovery, sleep, HRV, and workout performance
    - Tab-based interface: Overview, Correlations, Predictions, and Trends (placeholders for future ML integration)
    - Backend endpoint: GET /api/analytics (ready for real data aggregation from WHOOP, biomarkers, workouts)
-   **Biohacking**: Fasting tracker, cold/heat therapy logger, multi-biomarker tracking (blood glucose, ketones, HRV, RHR, custom), correlation analysis.
-   **Financial Tracking**: Two-tier system - Financial Journal for quick entries, Financial Transactions for detailed tracking with categories, payment methods, monthly summaries, and visual breakdowns.
-   **Life bill**: Lifetime statistics tracker displaying cumulative metrics from journal entries including steps, distance, gym minutes, alcohol consumption, cigarette packs, gambling results, and personal development (skills, weaknesses, practice areas).
-   **Health Education Libraries**: Comprehensive educational resources with search, category filtering, TTS support, and video demonstrations:
    - **Physiotherapy Library**: 20+ techniques/exercises covering Manual Therapy, Therapeutic Exercise, Electrotherapy, Cryotherapy, Thermotherapy, Stretching & Flexibility, Strengthening, Balance & Coordination, Posture Correction, and Pain Management. Each technique includes detailed step-by-step procedures, benefits, target body parts, precautions, contraindications, and embedded video demonstrations where available.
      - **Shoulder Rehabilitation Programs**: Includes specialized 4-phase protocol for Supraspinatus & Labral Tear Rehabilitation with optional progression exercises (overhead stick press, Smith machine press) in Phase 2 for confident users with therapist clearance.
    - **Hydrotherapy Library**: 12+ water-based therapies including Cold Water Immersion, Contrast Therapy, Warm Bath Therapy, Steam Bath, Sitz Bath, Whirlpool Therapy, Aquatic Exercise, Kneipp Therapy, Watsu, Balneotherapy, Flotation Therapy, and Thalassotherapy. Each therapy includes temperature guidance, duration protocols, physiological effects, indications, contraindications, and embedded video demonstrations where available.

### Voice Control & Accessibility
-   **Voice Activation**: "Mentor" wake word, two-phase recognition, auto-listen mode, manual activation.
-   **Voice Navigation**: 30+ commands for major pages (e.g., "dashboard", "workout", "nutrition").
-   **Text-to-Speech (OpenAI Powered)**: Natural-sounding AI voices integrated across 15 educational content pages (Drug Library, Wellness Tips, Physiotherapy, Hydrotherapy, Skin Conditions). Features:
    - 6 OpenAI TTS voices: Alloy (neutral), Echo (male), Fable (British), Onyx (deep male), Nova (female, recommended), Shimmer (female)
    - User-selectable voice preference via Profile page
    - Voice preference persisted in localStorage
    - Per-card state management for independent audio control
    - Loading states during audio generation
    - Play/Pause/Resume/Stop controls
    - Backend endpoint: POST /api/text-to-speech (returns base64 MP3)
    - Frontend: useSpeech hook with HTML5 Audio playback
-   **Voice Input for Forms**: Continuous recognition for text areas like Weekly Reflections, Notes, Supplement tracking, AI Nutritionist Chat, and Personal Experiments.
-   **Accessibility Standards**: Browser compatibility, `data-testid` attributes, visual feedback for voice states, keyboard-accessible fallbacks, screen reader compatibility.

### Blockchain & Token System (N+ICE Token)
-   **Platform**: Solana (devnet for testing, mainnet-ready).
-   **Token Standard**: SPL Token (N+ICE, Symbol: NICE, Mint Address: HHvZxS6XskQnxNcrnfu48c47fhf74THw1XvvC3pJD1c).
-   **Reward System**: Solana service for wallet operations, reward service for distribution logic, database schemas for token_balances, token_transactions, reward_configs, solana_config.
-   **Tokenomics**: Rewards for workout completion, challenge completion, fasting sessions, daily hydration/steps, supplement logging, mood tracking, habit completion, therapy, biomarker logging, crew challenges, daily/weekly/monthly streaks.
-   **Frontend**: Crypto Wallet page, sidebar integration, real-time balance.
-   **Marketplace**: Token redemption for Premium Features, Wellness Courses, Consultations, Exclusive Content, and Physical Rewards. Features category filtering, real-time balance display, purchase history.
-   **External Wallet Integration**: Supports Phantom, Solflare, Backpack (custom implementation), wallet registration with ownership verification, secure withdrawal and deposit flows with multi-layer security.

## External Dependencies
-   **AI Integration**: OpenAI API (GPT-4o-mini for chat, TTS-1 for text-to-speech).
-   **Fonts**: Google Fonts CDN.
-   **Crypto Market Data**: Messari API (data.messari.io).
-   **Health Data Sync**: WHOOP API (api.prod.whoop.com), Strava API v3.
-   **Nutrition Database**: FatSecret Nutrition API.
-   **Accessibility & Input**: Web Speech API (voice commands, voice input), OpenAI TTS API (natural voice synthesis).
-   **Scanning**: `html5-qrcode` (barcode), `Tesseract.js` (OCR).
-   **Exercise Content**: ExerciseDB API (exercisedb-api-teal.vercel.app).
-   **Weather**: Open-Meteo API.
-   **Trail Discovery**: National Park Service API (nps.gov).
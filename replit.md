# MentoraI - Holistic Wellness Intelligence Platform

## Overview
MentoraI is a comprehensive Holistic Wellness Intelligence Platform designed to empower users with personalized health metrics tracking, nutrition tracking, habit building, and AI-powered personal growth. It integrates diverse features such as meal/workout planning, daily challenges, step counting, and menstrual cycle monitoring. The platform provides AI-driven guidance, text-to-speech, voice control, motivational aesthetics, and advanced accessibility, complemented by educational content on drug information and cycle-aware training. MentoraI aims to facilitate holistic wellness transformation through a mobile-first, full-stack web application.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend
-   **Frameworks**: React 18 with TypeScript, Vite, Wouter for routing.
-   **UI**: Shadcn/ui, Radix UI, Tailwind CSS, custom design tokens, dark mode, Material Design principles, wellness-focused color palette, custom fonts.
-   **State Management**: TanStack Query for server state, React hooks for local state, custom AuthContext, localStorage.
-   **UI/UX**: Mobile-first responsive design, card-based layouts, gamification, sidebar navigation, responsive grids, tab-based content, modal dialogs, interactive calendar, customizable UI, dynamic weather backgrounds, Privacy Mode, Leaderboards, Accountability Partners, Crews, personalized N-of-1 experiments.
-   **Mobile Optimization**: Comprehensive mobile optimization including safe area support, resolution optimization, touch target standards, preventing iOS zoom, smooth scrolling, Retina display optimizations, landscape mode, PWA pull-to-refresh prevention, responsive typography, mobile-friendly focus states, and responsive grid layouts. **Recent UI fixes (Nov 2025)**: Health Education Libraries (RecoveryScience, Physiotherapy, Hydrotherapy) and Workout Plans exercise library all use consistent responsive card patterns with text-xs sm:text-sm responsive typography, break-words text wrapping, flex-1 min-w-0 containers, flex-shrink-0 icons/badges, and responsive icon sizing (h-5 w-5 sm:h-6 sm:w-6) to eliminate text overflow and clipping on mobile devices. All cards tested on iPhone SE viewport (375x667) with no horizontal scroll.

### Backend
-   **Server**: Express.js with TypeScript, RESTful API design.
-   **Authentication**: Hybrid authentication system supporting:
    -   **Traditional Auth**: Username/password with bcrypt hashing, email verification (lenient mode), WebAuthn biometric authentication
    -   **OAuth (Replit Auth)**: Google, GitHub, Apple, and X (Twitter) login via Replit Auth integration with **user-chosen usernames** (OAuth users select their own username on first login via /choose-username page with real-time availability checking, 3-20 characters, alphanumeric + underscores, uniqueness enforced)
    -   **Email Verification**: SendGrid-powered verification emails with 24-hour token expiration, lenient mode (users can use app but see banner until verified)
    -   **Session Management**: PostgreSQL-backed sessions (connect-pg-simple) with 7-day TTL for OAuth flows
-   **Security**: Helmet.js, rate limiting, password complexity, input validation with Zod schemas.
-   **API Design**: Resource-based endpoints, consistent error handling, Zod for request validation, shared TypeScript schemas.

### Data Storage
-   **Database**: PostgreSQL (Neon serverless) with WebSocket support.
-   **ORM**: Drizzle ORM.
-   **Schemas**: Comprehensive schemas covering Users (with email verification fields and OAuth support), Sessions (OAuth session storage), Preferences, Health metrics, Nutrition, Supplements, Challenges, Reflections, Stats, Water intake, Steps, Notes, AI conversations, Workout plans, Exercise library, Drug Library, Calendar Events, Personal Experiments, Accountability, Crews, Recipes, Running Circuits, Trails, and Biohacking.
-   **Data Access**: IStorage interface, Repository pattern, cascade deletion, date-based queries.

### Design System
-   **Color Scheme**: Dark mode primary (deep navy-black), vibrant teal primary, soft purple accent, semantic colors, with light mode support.

### Key Features
-   **AI-Powered Fitness & Nutrition**: AI Workout Generator (GPT-4 powered) with comprehensive multi-day weekly plans (1-7 days), warm-up/main/cooldown structure, progression plans, recovery/nutrition guidance, save/schedule functionality with **direct calendar integration** (schedule workouts to calendar for 4 weeks, customizable training days and time slots, automatic event creation with proper date calculation), **AI Meal Planner with History** (auto-saved plans, load previous plans, rename/delete, one-click meal logging to nutrition tracker, **clickable meal cards with detailed cooking instructions**, step-by-step recipes, prep/cook times, difficulty levels, pro tips), Injury Prevention Alert System, Voice Coach (OpenAI TTS).
-   **Workout Scheduling & Tracking**: Week-based scheduling, multi-day program automation, drag-and-drop, set-by-set logging, Guided Workout Builder, AI-generated plan calendar integration with smart date calculation.
-   **Workout History & Analytics**: Comprehensive workout history page with timeline view, statistics dashboard (total workouts, exercises, sets, volume), monthly grouping, detailed session views showing exercise performance (sets/reps/weight), workout duration tracking, status filtering (completed/in-progress/abandoned), and full integration with leaderboards system for tracking workout achievements across weekly/monthly/all-time periods.
-   **Running Circuit Tracking with GPS**: Live GPS tracking, distance, elevation, live stats, pause/resume, circuit metadata, waypoint storage.
-   **Mood & Mental State Tracking**: Daily logging, 30-day trend analysis.
-   **Training Load Analysis**: Exponential Moving Averages (ATL, CTL), Training Stress Balance (TSB), multi-source data integration.
-   **Push Notifications**: Customizable reminders for various wellness activities.
-   **Analytics & Insights Dashboard**: Comprehensive analytics with interactive charts for training load, recovery, nutrition, mood/energy, habit streaks, and an Advanced Analytics Dashboard with recovery impact, sleep quality, HRV trends, injury risk, and performance forecasts. Includes **Correlation Matrix** feature that calculates Pearson correlation coefficients between health metrics (sleep, workouts, nutrition, mood, recovery, HRV, glucose) to discover relationships and patterns across 90 days of data.
-   **Biohacking**: Fasting tracker, cold/heat therapy logger, multi-biomarker tracking with **WHOOP Auto-Sync** (HRV, Resting Heart Rate, Respiratory Rate, Recovery Score), correlation analysis.
-   **Automatic Habit Tracking from WHOOP**: WHOOP workouts automatically log matching habits (Running, Swimming, Cycling, Weightlifting, etc.) using intelligent fuzzy matching, supporting both manual sync and real-time webhook updates, with automatic streak updates and detailed sync reporting.
-   **Health Education Libraries**: Comprehensive educational resources including Physiotherapy Library (with Shoulder Rehabilitation Programs) and Hydrotherapy Library, featuring search, filtering, TTS, and video demonstrations.
-   **Social & Community Features**: Social Feed, Crews & Accountability Partners, Recipe Marketplace, and robust Authorization & Security with 11 supporting database tables and 40+ API endpoints.
-   **User Safety & Moderation (Google Play Store Compliant)**: Comprehensive blocking and reporting system for user safety implemented across all social features. Features include: Block/unblock users with optional reason, report inappropriate content (spam, harassment, hate speech, violence, misinformation), Blocked Users management page with unblock functionality, bidirectional blocking filters (users can't see or interact with anyone they block OR who blocks them), content reports with status tracking (pending, reviewing, resolved, dismissed), proper error handling with toast notifications, and full CRUD API endpoints with Zod validation. Backend: blockedUsers and contentReports database tables with bidirectional filtering in getCrewMembers() and getAllUsers() methods. Fully implemented across: Social Feed, Crews (member lists), Accountability Partners (browse users, partner management), and Recipe Marketplace with consistent UI patterns (dropdown menus, confirmation dialogs).
-   **Coach Dashboard System**: Professional coaching platform with client management, relationship tracking, detailed client profiles (health conditions, injuries, medications, diet preferences, lifestyle data), body metrics history with comparison analytics, experience logs with coach feedback, and comprehensive authorization framework. Supports 5 database tables, 20+ storage methods, and 25+ API endpoints with Zod validation.
-   **Client Check-In System**: Weekly check-in system with progress tracking including weight, body fat %, measurements, progress photos (front/side/back), energy levels, nutrition/training adherence, and notes. Features interactive before/after photo comparison slider with drag-based interaction, fullscreen viewer, tabbed photo views, week selector, and body metrics delta visualization. Available on both client self-check-in and coach review pages.
-   **Bug Reporting System (Nov 2025)**: Comprehensive in-app bug reporting with auto-captured environment data (browser info, device info, OS, screen resolution, current URL), severity levels (critical, high, medium, low), category classification (bug, feature request, general feedback), and optional email follow-up. Stores reports in database with status tracking (pending, reviewing, resolved, dismissed). Email notifications sent to newyice@gmail.com when configured. Accessible via sidebar "Report Bug" link.

### Email Configuration (Required for Email Verification)

**SendGrid Setup (Required)**
Email verification requires SendGrid API key configuration:
1. Sign up for a free SendGrid account at https://sendgrid.com
2. Create an API key with "Mail Send" permissions
3. Add environment variable: `SENDGRID_API_KEY` with your API key
4. Verify your sender email address in SendGrid (newyice@gmail.com or your domain)

**Email Verification Flow:**
- New users receive verification email upon registration (traditional auth only, OAuth users auto-verified)
- Verification tokens expire in 24 hours
- Users can resend verification emails from the banner or verify-email page
- Lenient mode: Users can access the app while unverified but see a reminder banner
- Email verification status syncs across components using localStorage events

**Bug Report Email Notifications (Optional)**
Bug reports can also send email notifications to newyice@gmail.com using the same SendGrid configuration.
Add environment variable `BUG_REPORT_EMAIL` with value `newyice@gmail.com` to enable.

### Voice Control & Accessibility
-   **Voice Activation**: "Mentor" wake word, two-phase recognition, auto-listen/manual activation.
-   **Voice Navigation**: 30+ commands for major pages.
-   **Text-to-Speech (OpenAI Powered)**: Natural-sounding AI voices integrated across 15 educational content pages with user-selectable voice preference, playback controls, and `useSpeech` hook.
-   **Voice Input for Forms**: Continuous recognition for text areas like reflections, notes, and AI chats.
-   **Accessibility Standards**: Browser compatibility, `data-testid` attributes, visual feedback, keyboard-accessible fallbacks, screen reader compatibility.

### Blockchain & Token System (N+ICE Token) - **DISABLED / COMING SOON**
-   **Status**: Currently disabled to simplify initial app store deployment. Will be re-enabled when user base grows.
-   **Platform**: Solana (devnet/mainnet-ready).
-   **Token Standard**: SPL Token (N+ICE).
-   **Planned Features** (when re-enabled):
    -   Solana service for wallet operations, reward service for distribution
    -   Tokenomics: Rewards for workout completion, challenges, fasting, hydration, steps, supplements, mood, habits, therapy, biomarkers, crew challenges, and streaks
    -   Crypto Wallet page, sidebar integration, real-time balance
    -   Marketplace: Token redemption for Premium Features, Wellness Courses, Consultations, Exclusive Content, and Physical Rewards
    -   External Wallet Integration: Phantom, Solflare, Backpack with ownership verification, secure withdrawal/deposit
-   **Implementation**: Backend services (solana.ts, reward-service.ts, marketplace-service.ts) and database schemas remain in codebase but frontend features are commented out and routes disabled.

## External Dependencies
-   **AI Integration**: OpenAI API (GPT-4o-mini, TTS-1).
-   **Authentication**: Replit Auth (OAuth for Google, GitHub, Apple, X).
-   **Email Service**: SendGrid (email verification, optional bug report notifications).
-   **Fonts**: Google Fonts CDN.
-   **Health Data Sync**: WHOOP API (recovery, sleep, workouts, cycles + auto-sync to biomarkers), Strava API v3.
-   **Nutrition Database**: FatSecret Nutrition API.
-   **Accessibility & Input**: Web Speech API.
-   **Scanning**: `html5-qrcode` (barcode), `Tesseract.js` (OCR).
-   **Exercise Content**: ExerciseDB API.
-   **Weather**: Open-Meteo API.
-   **Trail Discovery**: National Park Service API.
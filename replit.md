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
-   **Progressive Web App (PWA)**: Full PWA implementation with manifest.json, service worker for offline support, app icons (192x192, 512x512), mobile-optimized meta tags, theme colors, and installability. Ready for Google Play Store via TWA (Trusted Web Activity) using Bubblewrap.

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
-   **ORM & Schema Management**: Drizzle ORM. Schemas cover Users, Preferences, Health metrics, Nutrition, Supplements, Challenges, Reflections, Stats, Water intake, Steps, Notes, AI conversations, Workout plans, Exercise library, Price alerts, Financial Transactions, Drug Library, Calendar Events, Personal Experiments, Accountability, Crews, Recipes, Running Circuits, and Trails.
-   **Data Access Layer**: IStorage interface, Repository pattern, cascade deletion, date-based queries.

### Design System
-   **Color Scheme**: Dark mode primary (deep navy-black), vibrant teal primary, soft purple accent, semantic colors. Light mode support.

### Key Features (Technical Implementations)
-   **Workout Scheduling & Calendar Integration**: Week-based scheduling, rest day support, multi-day program automation, calendar cache optimization, drag-and-drop event management, workout tracking from calendar.
-   **Exercise Performance Tracking & Progression**: Set-by-set logging, performance history, progression analysis with AI recommendations (weight increases/decreases/maintenance), dashboard metrics.
-   **Pre-Built Workout Programs**: Example program "For The Ladies - Advanced" demonstrating progressive overload, advanced techniques, and detailed exercise breakdowns.
-   **Mood & Mental State Tracking**: Daily logging, 30-day trend analysis, aggregated insights, date-based queries.
-   **Training Load Analysis**: Exponential Moving Averages (ATL, CTL), Training Stress Balance (TSB), multi-source data integration (WHOOP, Strava, workouts), personalized AI-driven recommendations, 30-day trend visualization.
-   **AI Pantry/Fridge Scanner**: OpenAI Vision (GPT-4o) powered image analysis to automatically detect food items from photos. Features camera capture, file upload, batch-add detected items, confidence levels, and smart categorization. Integrated on Pantry & Fridge pages with review/edit capabilities before adding items to inventory.

## External Dependencies
-   **AI Integration**: OpenAI API (GPT-4o-mini for chat, GPT-4o for vision-based pantry scanning).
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

## Mobile Deployment
-   **PWA Implementation**: Progressive Web App with manifest.json, service worker, offline support, app icons, and mobile-optimized meta tags.
-   **Google Play Store Readiness**: Configured for TWA (Trusted Web Activity) deployment using Bubblewrap CLI. Includes Digital Asset Links setup, icon generation, and complete submission guide in `GOOGLE_PLAY_STORE_GUIDE.md`.
-   **Installation**: Users can install app directly from browser or download from Google Play Store (after submission).
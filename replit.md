# MentoraI - Holistic Wellness Intelligence Platform

## Overview
MentoraI is a comprehensive Holistic Wellness Intelligence Platform empowering users with personalized health metrics, nutrition tracking, habit building, and AI-powered personal growth. It integrates diverse features like meal/workout planning, daily challenges, and menstrual cycle monitoring. The platform offers AI-driven guidance, text-to-speech, voice control, motivational aesthetics, and advanced accessibility, complemented by educational content. MentoraI aims to facilitate holistic wellness transformation through a mobile-first, full-stack web application, focusing on a premium user experience and community engagement for improved health outcomes.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend
-   **Frameworks**: React 18 with TypeScript, Vite, Wouter.
-   **UI**: Shadcn/ui, Radix UI, Tailwind CSS, custom design tokens, dark mode, Material Design, wellness-focused color palette, custom fonts. Mobile-first responsive design with card-based layouts, gamification, and customizable UI.
-   **State Management**: TanStack Query for server state, React hooks for local state, custom AuthContext, localStorage.
-   **Key UI/UX Features**: Dynamic weather backgrounds, Privacy Mode, Leaderboards, Accountability Partners, Crews, personalized N-of-1 experiments.

### Backend
-   **Server**: Express.js with TypeScript, RESTful API.
-   **Authentication**: Hybrid system supporting traditional username/password (bcrypt, email verification via SendGrid) and OAuth (Replit Auth for Google, GitHub, Apple, X) with user-chosen usernames. PostgreSQL-backed sessions. All auth routes use Zod validation schemas with consistent error handling (400 for validation errors, 500 for server errors).
-   **Security**: Helmet.js, rate limiting, password complexity, comprehensive Zod input validation across all authentication endpoints.

### Data Storage
-   **Database**: PostgreSQL (Neon serverless) with WebSocket support.
-   **ORM**: Drizzle ORM.
-   **Schemas**: Comprehensive schemas for Users, Sessions, Preferences, Health metrics, Nutrition, Supplements, Challenges, Reflections, Stats, Water intake, Steps, Notes, AI conversations, Workout plans, Exercise library, Drug Library, Calendar Events, Personal Experiments, Accountability, Crews, Recipes, Running Circuits, Trails, Biohacking, Bug Reports, and Templates.

### Design System
-   **Color Scheme**: Dark mode primary (deep navy-black), vibrant teal primary, soft purple accent, semantic colors, with light mode support.

### Key Features
-   **AI-Powered Wellness**: AI Workout Generator (GPT-4) with multi-day plans, progression, recovery/nutrition guidance, and direct calendar integration. AI Meal Planner with history, detailed recipes, and one-click logging. Injury Prevention Alert System, Voice Coach (OpenAI TTS).
-   **Tracking & Analytics**: Comprehensive workout scheduling, history, and analytics (timeline, statistics, leaderboards). Running circuit tracking with GPS. Mood & mental state tracking, Training Load Analysis (ATL, CTL, TSB). Advanced Analytics Dashboard with correlation matrix for health metrics.
-   **Biohacking & Habits**: Fasting tracker, cold/heat therapy logger, multi-biomarker tracking with WHOOP Auto-Sync (HRV, RHR, Recovery Score). Automatic habit tracking from WHOOP workouts with intelligent fuzzy matching.
-   **Educational Content**: Health Education Libraries (Physiotherapy, Hydrotherapy) with search, filtering, TTS, and video demonstrations.
-   **Community & Safety**: Social Feed, Crews & Accountability Partners, Recipe Marketplace. Robust user safety features including blocking and reporting system compliant with Google Play Store guidelines.
-   **Coaching System**: Coach Dashboard for client management, profiles, body metrics history, experience logs, and authorization. Client Check-In System with progress tracking, photo comparison, and delta visualization.
-   **System Features**: In-app Bug Reporting with auto-captured environment data and severity levels. Universal Tags & Templates System for content organization and reusability across challenges, reflections, habits, workout plans, and meal plans.
-   **Voice Control & Accessibility**: "Mentor" wake word activation, voice navigation (30+ commands), OpenAI-powered Text-to-Speech across educational content, voice input for forms, and adherence to accessibility standards.

## Recent Technical Improvements
-   **Authentication Validation (Nov 2025)**: Implemented comprehensive Zod schemas for all auth endpoints (register, login, password reset, username selection, email verification). Eliminated ~50 lines of redundant manual validation code. Improved type safety and reduced TypeScript warnings from 452 to 450. All auth routes now provide clear validation error messages to users while properly handling server errors.
-   **AI Type Safety (Nov 2025)**: Created shared/ai-schemas.ts with comprehensive Zod validation for all AI-generated content (workout programs, meal plans, progress summaries). Added runtime validation on backend before sending responses and frontend before setting state. Eliminated `any` types from AI features. Schemas use permissive validation - focusing on structural correctness (required arrays, objects, core fields) while allowing AI flexibility in optional fields and string values. This prevents malformed AI responses from causing runtime errors without rejecting valid variations in AI output.
-   **AI Progress Reports (Nov 2025)**: Completed weekly/monthly summary feature with OpenAI integration, aggregating workout, nutrition, and recovery data. Fixed date calculation bugs to properly analyze completed periods.
-   **Database Schema Updates (Nov 2025)**: Added weeklySummaries table for AI-generated progress reports. Fixed missing imports for foodLogs, healthMetrics, and moodLogs tables.
-   **BMI Scanner History & Profile Display (Nov 2025)**: Added comprehensive scan history tracking to BMI Scanner with dedicated History tab displaying past scans, photos (front/side/back), body composition metrics, and progress comparison between consecutive scans. Implemented BMI display on Profile page showing latest scan value with color-coded health categories (underweight/normal/overweight/obese). Features full dark mode support with proper color variants, PrivateData wrapping for privacy mode compliance, loading/error states for all queries, and responsive mobile layout with flex-wrap. All UI elements include data-testid attributes for automated testing.

## External Dependencies
-   **AI Integration**: OpenAI API (GPT-4o-mini, TTS-1).
-   **Authentication**: Replit Auth (Google, GitHub, Apple, X).
-   **Email Service**: SendGrid.
-   **Fonts**: Google Fonts CDN.
-   **Health Data Sync**: WHOOP API, Strava API v3.
-   **Nutrition Database**: FatSecret Nutrition API.
-   **Accessibility & Input**: Web Speech API.
-   **Scanning**: `html5-qrcode` (barcode), `Tesseract.js` (OCR).
-   **Exercise Content**: ExerciseDB API.
-   **Weather**: Open-Meteo API.
-   **Trail Discovery**: National Park Service API.
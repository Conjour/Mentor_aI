# WellPath - Personal Wellness & Development App

## Overview

WellPath is a comprehensive personal wellness and development application that combines nutrition tracking, habit building, personal growth through AI-powered insights, cryptocurrency market tracking, AI nutritionist chat, AI personal trainer for workout plans, text-to-speech accessibility, voice control navigation, step counter for walking, and notes section with speech-to-text capability. The application helps users track their health metrics, plan meals and workouts, complete daily challenges, monitor crypto markets with price alerts, count steps, take voice notes, receive personalized nutrition and fitness guidance through conversational AI, listen to content hands-free with browser-based TTS, navigate the app using voice commands, fill forms through speech recognition, and reflect on their wellness journey. Built as a full-stack web application with a focus on mobile-first design, motivational aesthetics, and accessibility.

## Recent Changes

**October 8, 2025**
- Implemented comprehensive privacy and data control features:
  - Added data export functionality (JSON download of all user data)
  - Implemented account deletion with confirmation dialog
  - Built biometric login using WebAuthn API for fingerprint/face recognition
  - Created privacy mode toggle to quickly hide sensitive health statistics
- Enhanced dietary restriction system with comprehensive allergen and preference filters:
  - Added allergens array (peanuts, tree nuts, dairy, eggs, wheat/gluten, soy, fish, shellfish, sesame)
  - Added dietary preferences array (vegan, vegetarian, halal, kosher, low-FODMAP, paleo, keto, etc.)
  - Updated AI meal plan generation to incorporate detailed allergen/preference filters
- Implemented new advanced features:
  - **Supplement Interaction Checker**: Database schema for flagging conflicts with medications and health conditions
  - **Women's Health Tracking**: Menstrual cycle tracking with cycle-aware training/nutrition adjustments and symptom logging
  - **Social Ecosystem**: Team challenges, private groups, leaderboards, accountability buddy matching system
  - **Coach Marketplace**: Platform for connecting users with certified wellness coaches
  - **N-of-1 Experiments**: Personal protocol tracking system (e.g., "30 days of magnesium") with outcome metrics and significance insights
  - **Habit Contracts**: Optional deposit system where users "win back" money by hitting goals with safeguards
  - Database schemas added for all new features with proper relationships and cascade deletion
- Fixed MoodInsights runtime error with null-safe averageMood and averageEnergy handling

**October 7, 2025**
- Implemented AI personal trainer feature for personalized workout plan generation
- Added workoutPlans database schema with JSONB storage for exercises (sets, reps, muscle groups, equipment, difficulty)
- Created backend API routes for workout generation with OpenAI GPT-4o-mini integration
- Built WorkoutPlans frontend page with exercise cards, difficulty badges, duration tracking, and shuffle functionality
- AI workout prompts include user health metrics, fitness level, and any injuries/conditions for safe personalization
- Comprehensive data-testid coverage on all dynamic workout content for testing
- Integrated workout plans into sidebar navigation with Dumbbell icon
- Enhanced workout plans with muscle subcategories and movement patterns:
  - Added specific muscle subcategories (e.g., upper chest, lower chest, front delts, side delts)
  - Included movement patterns for each exercise (push, pull, hinge, squat, lunge, rotation, carry, combination)
  - Updated UI to display movement patterns as badges and subcategories with visual hierarchy
- Implemented browser-based text-to-speech feature for accessibility:
  - Created useSpeech hook with shared global state to prevent conflicts between multiple audio instances
  - Built SpeakButton component with play/pause/stop controls
  - Added TTS support to Workout Plans (exercise descriptions), AI Nutritionist Chat (messages), and Tips pages
  - Uses Web Speech API (browser-native, no API keys required)
  - Fixed critical state synchronization issues using unique instance IDs and utterance tracking
  - Prevents zombie controls and duplicate audio playback through stale event protection
- Implemented voice control system for navigation and form input:
  - Created useSpeechRecognition hook with Web Speech API (webkit prefix for Safari compatibility)
  - Built VoiceControl component with visual listening indicator and command display
  - Implemented 60+ voice navigation commands (e.g., "go to dashboard", "show workout plans", "open nutritionist")
  - Created VoiceInput component for speech-to-text in forms (chat messages, reflections, goals)
  - Added microphone button in app header for global voice control access
  - Fixed transcript accumulation by using latest-result-only approach instead of cumulative transcripts
  - Proper state management with cleanup on component unmount and popover close
  - Stop commands ("stop listening") always work with priority handling
  - Browser-native implementation (Chrome and Safari supported, no API keys required)
- Implemented step counter feature for tracking daily walking activity:
  - Reused existing stepsLogs database schema with date-based tracking
  - Built Steps.tsx page with manual step input, quick-add buttons (500, 1000, 2000 steps), and daily progress visualization
  - Backend API routes for retrieving and updating daily step totals
  - Integrated into sidebar navigation with Footprints icon
  - Added voice commands for navigation ("go to steps", "show step counter")
  - Comprehensive data-testid coverage for testing
- Implemented notes section with speech-to-text capability:
  - Added notes database table with title, content, timestamps, and user relationships
  - Built Notes.tsx page with full CRUD operations (create, read, update, delete)
  - Integrated VoiceInput component for hands-free note creation and editing
  - Backend API routes with proper authentication and ownership validation
  - Card-based UI with edit/delete actions and timestamp display
  - Integrated into sidebar navigation with StickyNote icon
  - Added voice commands for navigation ("go to notes", "show notes")
  - Comprehensive data-testid coverage for testing
- Implemented barcode and OCR nutrition label scanning for food logging:
  - Created BarcodeScanner component using html5-qrcode library for camera-based barcode scanning
  - Integrated Open Food Facts API for automatic nutrition data lookup from barcodes
  - Built NutritionLabelScanner component using Tesseract.js for OCR text recognition from photos
  - Added parseNutritionLabel function to extract calories, protein, carbs, and fat from OCR text
  - Integrated scanner buttons into Track page food dialog with seamless mode switching
  - Scanner results automatically populate food log form fields with option to review/edit before saving
  - Error handling with user-friendly toasts for failed scans or missing product data
  - Manual entry always available as fallback option
  - Comprehensive data-testid coverage for testing

**October 6, 2025**
- Implemented AI nutritionist chat feature with conversation management and OpenAI integration
- Added database schema for nutritionist conversations and messages with proper relationships
- Built backend API routes with conversation ownership validation for security
- Created NutritionistChat frontend page with two-column layout (conversations list + chat interface)
- AI context includes user health metrics, recent food logs, and current nutrition plans for personalized advice
- Added 15 philosophical tips from "Think and Grow Rich" by Napoleon Hill to the Tips page
- Fixed Messari API integration by updating base URL from `api.messari.io` to `data.messari.io`
- Added proper field parameters for crypto market data retrieval
- Enhanced error logging for Messari API calls
- Updated browserslist database to latest version

## User Preferences

Preferred communication style: Simple, everyday language.

## Feature Requests & Integration Notes

**Calendar Integration (October 7, 2025)**
- User interested in auto-scheduling workouts, meal prep, and reflections to calendar
- Google Calendar integration was proposed but dismissed during setup
- Alternative approaches:
  - Manual iCal export feature for importing into any calendar app
  - External calendar API integration with user-provided credentials
  - Built-in scheduling/reminder system (already have reminders table)
- Current Status: Not implemented - user chose not to authorize Google Calendar connector

## System Architecture

### Frontend Architecture

**Framework & Build System**
- React 18 with TypeScript for type-safe component development
- Vite as the build tool and development server for fast HMR and optimized production builds
- Wouter for lightweight client-side routing instead of React Router
- Mobile-first responsive design approach

**UI Component System**
- Shadcn/ui component library with Radix UI primitives for accessible, customizable components
- Tailwind CSS for utility-first styling with custom design tokens
- CSS variables for theming with dark mode support (primary mode)
- Material Design principles with wellness-focused color palette (teal primary, purple accents)
- Custom fonts: Inter (UI/body), Manrope (headings), JetBrains Mono (numerical data)

**State Management & Data Fetching**
- TanStack Query (React Query) for server state management, caching, and API synchronization
- Local state with React hooks (useState, useEffect)
- Custom AuthContext for global authentication state management
- localStorage for persisting user session and theme preferences

### Backend Architecture

**Server Framework**
- Express.js as the HTTP server framework
- RESTful API design with cookie-based authentication
- TypeScript for type safety across the full stack
- Session management using HTTP-only cookies for security

**Authentication & Authorization**
- Cookie-based authentication with bcrypt for password hashing
- Custom middleware (requireAuth, validateUserAccess) for route protection
- User ownership validation to prevent unauthorized data access
- Secure cookie configuration with httpOnly, sameSite, and secure flags

**API Design Pattern**
- Resource-based endpoints organized by feature domain
- Consistent error handling with appropriate HTTP status codes
- Request validation using Zod schemas
- Shared schema definitions between client and server via TypeScript

### Data Storage Solutions

**Database**
- PostgreSQL as the primary relational database
- Neon serverless PostgreSQL for cloud deployment
- WebSocket support via @neondatabase/serverless for real-time capabilities

**ORM & Schema Management**
- Drizzle ORM for type-safe database queries and migrations
- Schema-first approach with shared TypeScript types
- Database schema includes:
  - Users table with authentication
  - Health metrics for personalized recommendations
  - Nutrition plans and food logs
  - Supplement tracking
  - Challenges and tasks with completion status
  - Reflections for weekly self-assessment
  - User stats and achievements for gamification
  - Water intake tracking
  - Steps logs for daily walking/activity tracking
  - Notes with title, content, and timestamps for user journaling
  - AI nutritionist conversations and messages
  - Workout plans with exercises stored as JSONB (sets, reps, muscle groups, equipment, difficulty)

**Data Access Layer**
- Storage interface pattern (IStorage) for abstraction
- Repository pattern implementation for database operations
- Cascade deletion for data integrity
- Date-based queries for daily tracking features

**Crypto Market Integration**
- Messari API integration (https://data.messari.io) for real-time crypto market data
- Fetches top 100 assets with market metrics (price, volume, market cap, 24h changes)
- Backend proxy routes to keep API keys secure
- Price alerts with user-configurable conditions (above/below target price)
- Favorite assets tracking for quick access
- Live news feed from crypto markets
- Database tables: priceAlerts, favoriteAssets
- Auto-refresh: assets every 60 seconds, news every 5 minutes

### External Dependencies

**AI Integration**
- OpenAI API (GPT-4o-mini) for generating personalized nutrition and workout plans
- AI-powered meal recommendations based on user metrics, location, and budget
- Context-aware suggestions using health conditions and dietary restrictions
- AI nutritionist chat feature for conversational nutrition guidance
  - Real-time chat interface with message history
  - Context includes user health metrics, recent food logs, and nutrition plans
  - Conversation management with create, list, and delete operations
  - Database tables: nutritionist_conversations, nutritionist_messages
- AI personal trainer for workout plan generation
  - Personalized exercise routines based on fitness level, health metrics, and goals
  - Workout plans include exercises with sets, reps, rest times, muscle groups, and equipment
  - Safety-first approach considering user injuries and health conditions
  - Database table: workoutPlans with JSONB exercise storage

**Third-Party Services**
- Google Fonts CDN for custom typography (Inter, Manrope, JetBrains Mono)
- No explicit payment processing or external analytics integrations in current implementation

**Key NPM Dependencies**
- **UI/Component Libraries**: @radix-ui/* components, recharts for data visualization
- **Form Management**: react-hook-form with @hookform/resolvers and Zod validation
- **Utilities**: class-variance-authority for component variants, clsx/tailwind-merge for className handling
- **Development**: tsx for TypeScript execution, esbuild for production builds

**Build & Deployment**
- Separate build processes for client (Vite) and server (esbuild)
- Static asset serving in production
- Environment-based configuration (DATABASE_URL, OPENAI_API_KEY, NODE_ENV)
- Replit-specific plugins for development experience

### Design System

**Color Scheme**
- Dark mode primary with deep navy-black backgrounds (220 13% 9%)
- Vibrant teal primary color (160 84% 39%) for wellness/growth theme
- Soft purple accent (280 65% 60%) for rewards and achievements
- Semantic colors for success (green), warning (amber), and error (red)
- Light mode support with high contrast ratios

**Component Patterns**
- Elevation system using hover-elevate and active-elevate utility classes
- Card-based layouts with consistent border radius (12px)
- Badge system for status indicators and categorization
- Progress visualization with charts and progress bars
- Gamification elements: currency display, reward badges, streak tracking

**Layout Strategy**
- Sidebar navigation for main app sections
- Responsive grid layouts (adapts from mobile to desktop)
- Tab-based content organization for complex views
- Modal dialogs for forms and detailed interactions
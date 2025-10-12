# MentoraI - Holistic Wellness Intelligence Platform

## Overview

MentoraI (formerly WellPath) is a comprehensive Holistic Wellness Intelligence Platform designed to integrate nutrition tracking, habit building, AI-powered personal growth, cryptocurrency market monitoring, and advanced accessibility features. Its core purpose is to empower users through personalized health metrics tracking, meal and workout planning, daily challenges, step counting, and menstrual cycle monitoring. The application also provides AI-driven nutritional and fitness guidance, text-to-speech for hands-free content consumption, and voice control for navigation and input. Built as a mobile-first, full-stack web application, MentoraI emphasizes motivational aesthetics and accessibility to support users on their wellness transformation.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

-   **Framework & Build System**: React 18 with TypeScript, Vite for building, Wouter for routing.
-   **UI Component System**: Shadcn/ui and Radix UI for accessible components, Tailwind CSS for styling, custom design tokens, dark mode support, Material Design principles with a wellness-focused color palette (teal primary, purple accents). Custom fonts: Inter, Manrope, JetBrains Mono.
-   **State Management & Data Fetching**: TanStack Query for server state, React hooks for local state, custom AuthContext, localStorage for session/theme.
-   **UI/UX Decisions**: Mobile-first responsive design, elevation system for components, card-based layouts, badge system, charts and progress bars for visualization, gamification elements (currency, reward badges, streak tracking). Sidebar navigation, responsive grid layouts, tab-based content, modal dialogs.

### Backend Architecture

-   **Server Framework**: Express.js with TypeScript, RESTful API design.
-   **Authentication & Authorization**: Cookie-based authentication with bcrypt, custom middleware for route protection, user ownership validation, secure cookie configuration.
-   **API Design Pattern**: Resource-based endpoints, consistent error handling, Zod for request validation, shared TypeScript schemas.

### Data Storage Solutions

-   **Database**: PostgreSQL (Neon serverless for cloud deployment) as the primary relational database, WebSocket support for real-time capabilities.
-   **ORM & Schema Management**: Drizzle ORM for type-safe queries and migrations. Schema includes: Users, User preferences (UI customization), Health metrics, Nutrition plans/food logs, Supplement tracking, Challenges, Reflections, User stats/achievements, Water intake, Steps logs, Notes, AI nutritionist conversations/messages, Workout plans (JSONB for exercises), Exercise library (with video URLs and muscle data), Price alerts, Favorite assets.
-   **Data Access Layer**: IStorage interface, Repository pattern, cascade deletion, date-based queries.

### Design System

-   **Color Scheme**: Dark mode primary (deep navy-black), vibrant teal primary, soft purple accent, semantic colors for status. Light mode support with high contrast.

## External Dependencies

-   **AI Integration**: OpenAI API (GPT-4o-mini) for personalized nutrition/workout plans, AI nutritionist chat, and AI personal trainer.
-   **Third-Party Services**: Google Fonts CDN for typography.
-   **Crypto Market Integration**: Messari API (data.messari.io) for real-time crypto market data, price alerts, favorite assets tracking, and live news feed.
-   **Accessibility & Input**: Web Speech API (browser-native) for text-to-speech and speech recognition (voice control, voice input).
-   **Barcode & OCR Scanning**: `html5-qrcode` for camera-based barcode scanning, Open Food Facts API for nutrition data lookup, `Tesseract.js` for OCR nutrition label scanning.
-   **Exercise Video Library**: YouTube embeds from Muscle & Strength (muscleandstrength.com) for exercise form demonstrations. Currently integrated: Bench Press, Overhead Press. Videos displayed in responsive iframe players with proper security attributes in exercise detail dialogs.
-   **Key NPM Dependencies**: @radix-ui/*, recharts, react-hook-form, @hookform/resolvers, Zod, class-variance-authority, clsx/tailwind-merge, tsx, esbuild.

## Recent Changes

### Monthly Calendar Itinerary Feature (October 2025)
- Implemented comprehensive monthly calendar view for wellness planning and event management
- Created calendarEvents database table with fields for event details, type, timing, and notes
- Added CRUD API endpoints: GET /api/users/:userId/calendar-events (with date range query), POST, PUT, DELETE
- Built interactive calendar UI component with:
  - Monthly grid view showing all days with visual event indicators
  - Month navigation (previous/next buttons)
  - Event creation dialog with type selection (workout, meal, appointment, supplement, meditation, habit, other)
  - Event editing and deletion functionality
  - Color-coded event types for easy visual identification
  - Time-based events with start/end time support
  - Event details including title, description, location, and notes
- Integrated calendar into sidebar navigation under Tools section with CalendarDays icon
- Events support multiple types to organize different wellness activities throughout the month
- Calendar automatically filters events by month for performance
- Each day cell shows up to 3 events with "+X more" indicator for additional events

### Brand Relaunch - MentoraI (October 2025)
- Renamed application from "WellPath" to "MentoraI" - Holistic Wellness Intelligence Platform
- Updated all branding, page titles, and meta descriptions
- Migrated localStorage keys (mentorai_recent_tools, mentorai_pinned_tools) with backward compatibility
- Updated theme storage key to mentorai-theme
- Changed data export filename format to mentorai-data-*.json
- Refreshed messaging throughout application to emphasize holistic wellness transformation

### Cloud White Landing Page (October 2025)
- Redesigned dashboard with cloud white theme featuring gradient backgrounds and blur effects
- Implemented three-tab system: Recent, Pinned, and All Tools for tool organization
- Created useRecentTools hook to track navigation patterns and manage pinned tools
- Added tracking to both sidebar navigation and dashboard tool cards
- Built quick stats display showing Streak, Currency, Level, and Challenges
- Tool cards now properly track visits when clicked from any location (dashboard or sidebar)

### Exercise Video Integration (October 2025)
- Added `videoUrl` and `thumbnailUrl` fields to exercise library schema
- Integrated YouTube video demonstrations from Muscle & Strength website
- Implemented responsive video player in exercise detail dialogs with max-w-3xl sizing
- Added security attributes to iframe embeds (allowFullScreen, appropriate permissions)
- Currently includes videos for: Bench Press, Overhead Press
- Future expansion: Additional exercises can be added by fetching video URLs from Muscle & Strength and updating seed data

### Comprehensive UI Customization System (October 2025)
- Created `userPreferences` database table to store per-user customization settings
- Implemented Settings page (`/settings`) with 4 comprehensive tabs: Theme, Typography, Layout, and Accessibility
- Added theme customization: 6 color presets (Teal, Blue, Green, Pink, Orange, Purple) with primary/accent colors, background styles (Default, Solid, Gradient)
- Typography controls: Font size (Small, Medium, Large, XL) and font family selection (Inter, Manrope, JetBrains Mono)
- Layout preferences: Density (Compact, Comfortable, Spacious), sidebar behavior, dashboard layout, compact mode toggle
- Accessibility options: High contrast mode, reduced motion, large click targets, show/hide animations
- Preferences persist in database and are locked to user accounts for cross-device consistency
- API endpoints: GET/PUT `/api/users/:userId/preferences` with Zod validation
- Settings page integrated into sidebar footer navigation with visual icon
- End-to-end tested: all customization options save, persist, and reload correctly
- Future enhancement: Replace page reload with context-based preference application for seamless updates

### Cycle-Aware Training Educational Content (October 2025)
- Added comprehensive training guide to Women's Health (CycleTracking) page
- Organized by 4-tab system matching menstrual cycle phases: Menstrual, Follicular, Ovulation, Luteal
- Each phase includes detailed guidance for:
  - Strength training recommendations (weight ranges, rep schemes, frequency)
  - Cardio exercise types and intensity levels
  - Safety considerations and injury prevention
  - Nutrition and recovery tips
  - Sample workout structures
- Content based on peer-reviewed research (PubMed, Cleveland Clinic, Harvard studies)
- Key insights: Follicular phase optimal for muscle building, ovulation for peak performance, luteal for maintenance
- Includes safety warnings: ACL injury risk during ovulation, heat sensitivity during luteal phase
- Responsive design with icon-based tabs for mobile and desktop
- End-to-end tested: all tabs navigate correctly and display appropriate educational content

### Steroids & PEDs Educational Page (October 2025)
- Created comprehensive educational resource on anabolic steroids and performance-enhancing drugs
- Implemented prominent medical disclaimers warning users to consult licensed physicians before use
- Clear statements that content is for educational purposes only - no promotion or endorsement
- Four-tab content organization:
  - Overview: Definition, legal status, medical uses, and why people use them
  - Types: Common steroids (Testosterone, Nandrolone, Stanozolol, Oxandrolone) and other PEDs (HGH, EPO, SARMs)
  - Risks: Comprehensive health risks (cardiovascular, endocrine, liver, psychological, gender-specific effects)
  - Alternatives: Natural performance enhancement methods (proper training, nutrition, recovery, legal supplements)
- Top and bottom medical disclaimer alerts using destructive variant styling
- Added to sidebar navigation under Tools section with AlertTriangle icon for visibility
- Route: /steroids-info
- End-to-end tested: all tabs, disclaimers, and navigation verified
- Fully compliant with no-emoji policy using only icon components

### Daily Planner Weather Integration & Workout Selection (October 2025)
- Integrated real-time weather data using Open-Meteo API (no API key required)
- Weather features:
  - Browser geolocation API to detect user's current location
  - Displays temperature (°F), weather condition, location name, and wind speed (mph)
  - Dynamic weather icons based on conditions (Sun, Cloud, Rain, Snow, Drizzle, Fog)
  - Intelligent weather-based recommendations for indoor/outdoor activities
  - Recommendations consider: rain, snow, extreme temperatures, high winds
  - Uses reverse geocoding to display city/region name
- Animated weather backgrounds with conditional glassmorphism UI:
  - WeatherBackground component with weather-specific animations (rain streaks, snow particles, floating clouds, sun rays)
  - Dynamic gradient backgrounds matching weather conditions (blue for sunny, gray for cloudy, dark for rain, light slate for snow)
  - Semi-transparent planner cards with backdrop blur when weather data is available
  - White text with drop shadows for readability over animated backgrounds
  - Conditional styling that falls back to normal UI if geolocation is denied or weather API fails
  - CSS animations: animate-rain, animate-snow, animate-float for smooth weather effects
- Workout plan integration:
  - Added workoutPlanId field to tasks table (nullable, references workout_plans with cascade set null)
  - Two-tab task creation dialog: "Manual Task" and "Select Workout"
  - Users can select from saved workout plans and add them to daily planner
  - Auto-generates task titles from workout plan focus area (e.g., "Workout: Full Body")
  - Workout details shown in selector: focus, difficulty, duration
- Technical implementation:
  - Open-Meteo Forecast API with fahrenheit and mph units
  - Open-Meteo Reverse Geocoding API for location names
  - Database schema updated via Drizzle migration
  - Weather card with responsive design and weather-based activity alerts
  - Conditional styling pattern ensures readability in all scenarios (weather available or unavailable)
- End-to-end tested: weather display, location detection, workout selection, task creation all verified
# MentoraI - Holistic Wellness Intelligence Platform

## Overview
MentoraI is a comprehensive Holistic Wellness Intelligence Platform empowering users with personalized health metrics tracking, nutrition tracking, habit building, and AI-powered personal growth. It integrates meal/workout planning, daily challenges, step counting, menstrual cycle monitoring, and cryptocurrency market monitoring. The platform offers AI-driven guidance, text-to-speech, voice control, motivational aesthetics, and advanced accessibility, supporting users with educational content on drug information and cycle-aware training. MentoraI aims for holistic wellness transformation via a mobile-first, full-stack web application.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend
-   **Framework & Build System**: React 18 with TypeScript, Vite, Wouter for routing.
-   **UI Component System**: Shadcn/ui, Radix UI, Tailwind CSS, custom design tokens, dark mode, Material Design principles with a wellness-focused color palette (teal primary, purple accents). Custom fonts: Inter, Manrope, JetBrains Mono.
-   **State Management & Data Fetching**: TanStack Query for server state, React hooks for local state, custom AuthContext, localStorage for session/theme.
-   **UI/UX Decisions**: Mobile-first responsive design, elevation system, card-based layouts, badge system, charts and progress bars, gamification elements, sidebar navigation, responsive grid layouts, tab-based content, modal dialogs. Features include an interactive calendar, tool organization, customizable UI preferences, dynamic weather backgrounds, Privacy Mode, Leaderboards, Accountability Partners, Crews with challenges, and personalized N-of-1 experiments.

### Backend
-   **Server Framework**: Express.js with TypeScript, RESTful API design, express-session for WebAuthn session management.
-   **Authentication & Authorization**: Cookie-based authentication with bcrypt, custom middleware, user ownership validation, secure cookie configuration. WebAuthn biometric authentication with mobile support.
-   **Security Features**: Helmet.js, rate limiting, password complexity, input validation with Zod schemas.
-   **API Design Pattern**: Resource-based endpoints, consistent error handling, Zod for request validation, shared TypeScript schemas.

### Data Storage Solutions
-   **Database**: PostgreSQL (Neon serverless) with WebSocket support.
-   **ORM & Schema Management**: Drizzle ORM. Schemas cover Users, Preferences, Health metrics, Nutrition, Supplements, Challenges, Reflections, Stats, Water intake, Steps, Notes, AI conversations, Workout plans, Exercise library, Price alerts, Financial Transactions, Drug Library, Calendar Events, Personal Experiments, Accountability, Crews, Recipes, Running Circuits, Trails, and Biohacking.
-   **Data Access Layer**: IStorage interface, Repository pattern, cascade deletion, date-based queries.

### Design System
-   **Color Scheme**: Dark mode primary (deep navy-black), vibrant teal primary, soft purple accent, semantic colors. Light mode support.

### Key Features (Technical Implementations)
-   **Workout Scheduling & Calendar Integration**: Week-based scheduling, rest day support, multi-day program automation, calendar cache optimization, drag-and-drop event management, workout tracking from calendar.
-   **Exercise Performance Tracking & Progression**: Set-by-set logging, performance history, progression analysis with AI recommendations, dashboard metrics.
-   **Pre-Built Workout Programs**: Example program "For The Ladies - Advanced" demonstrating progressive overload, advanced techniques, and detailed exercise breakdowns.
-   **Mood & Mental State Tracking**: Daily logging, 30-day trend analysis, aggregated insights, date-based queries.
-   **Training Load Analysis**: Exponential Moving Averages (ATL, CTL), Training Stress Balance (TSB), multi-source data integration, personalized AI-driven recommendations, 30-day trend visualization.
-   **Push Notifications System**: Capacitor LocalNotifications for mobile reminders, customizable notification preferences (workout, hydration, mood, supplement, challenge, recovery, training load warnings).
-   **Analytics & Insights Dashboard**: Comprehensive analytics with interactive charts showing training load, recovery patterns, nutrition tracking, mood/energy trends, habit streaks, workout completion rates, and key performance metrics overview.
-   **Biohacking Features**:
    -   **Fasting Tracker**: Intermittent fasting timer with protocol selection, live countdown, autophagy milestones, history with mood/energy logging, statistics, and streak tracking.
    -   **Cold/Heat Therapy Logger**: Session tracking for ice baths, cold showers, saunas, hot tubs, and contrast therapy, recording duration, temperature, intensity, mood, recovery impact, and notes. Includes insights dashboard with statistics and trend analysis.
    -   **Biomarker Tracking**: Multi-biomarker monitoring (blood glucose, ketones, HRV, RHR, testosterone, cortisol, custom) with 30-day trend charts, statistical analysis, context tagging, custom biomarker types, and visual goal range indicators.
    -   **Biohacking Insights**: Correlation analysis between fasting sessions, therapy sessions, and biomarker readings. Features activity overview, correlation analysis with data-driven insights, scatter plots, time range filtering, and quick stats.

### Blockchain & Token System (N+ICE Token)
-   **Blockchain Platform**: Solana (devnet for testing, mainnet-ready architecture).
-   **Token Standard**: SPL Token with 9 decimals.
-   **Token Details**:
    -   **Name**: N+ICE Token
    -   **Symbol**: NICE
    -   **Mint Address**: HHvZxS6XskQnxNcrnfu48c47fhf74THw1XvvC3pJD1c (devnet)
    -   **Platform Wallet**: 25WAPYEWnN2Q7gNhiurFQZeUA2wNVHFAEza3swN1J8nB
    -   **Network**: Solana Devnet (RPC: https://api.devnet.solana.com)
-   **Reward System Architecture**:
    -   **Solana Service** (`server/solana.ts`): Manages wallet operations, token minting, and blockchain interactions
    -   **Reward Service** (`server/reward-service.ts`): Handles reward distribution logic, validation, and transaction recording
    -   **Database Schema**: 4 tables (token_balances, token_transactions, reward_configs, solana_config)
-   **Tokenomics & Reward Structure**:
    -   **Workout Completion**: 10 base tokens (multipliers: 5-7 exercises: 1.2x, 8+ exercises: 1.5x)
    -   **Challenge Completion**: 100 base tokens (multipliers: easy: 1x, medium: 1.5x, hard: 2x)
    -   **Fasting Sessions**: 25 base tokens (multipliers: <16h: 1x, 16-24h: 1.5x, 24h+: 2x)
    -   **Daily Hydration Goal**: 3 tokens
    -   **Daily Steps Goal**: 5 tokens
    -   **Supplement Logged**: 2 tokens
    -   **Mood Tracking**: 2 tokens
    -   **Habit Completion**: 5 tokens
    -   **Cold/Heat Therapy**: 15 tokens
    -   **Biomarker Logged**: 5 tokens
    -   **Crew Challenge**: 150 tokens
    -   **Daily Login**: 1 token
    -   **Weekly Streak**: 20 tokens
    -   **Monthly Streak**: 100 tokens
-   **Transaction Costs**: ~$0.001 per reward on Solana (extremely low, enabling frequent micro-rewards)
-   **Frontend Integration**:
    -   **Crypto Wallet Page** (`/crypto-wallet`): Full balance display, transaction history, earning opportunities
    -   **Sidebar Integration**: Quick access via "N+ICE Wallet" link in Activities section
    -   **Real-time Balance**: Users can view current balance, total earned, and total spent
-   **API Endpoints**:
    -   `GET /api/crypto/info` - Token information
    -   `GET /api/crypto/balance/:userId` - User token balance
    -   `GET /api/crypto/stats/:userId` - Earning/spending statistics
    -   `GET /api/crypto/transactions/:userId` - Transaction history
    -   `POST /api/crypto/reward` - Manual reward distribution
    -   `POST /api/crypto/spend` - Token spending/redemption
    -   `GET /api/crypto/rewards` - Reward configuration list
-   **Token Redemption Marketplace** (`/marketplace`):
    -   **Database Schema**: `reward_items` and `user_redemptions` tables tracking inventory, pricing, and purchase history
    -   **Marketplace Service** (`server/marketplace-service.ts`): Redemption logic with balance verification, stock management, and transaction safety
    -   **Marketplace API Endpoints**:
        -   `GET /api/marketplace/categories` - Reward categories list
        -   `GET /api/marketplace/items` - Browse all rewards with filters
        -   `GET /api/marketplace/items/:id` - Reward item details
        -   `POST /api/marketplace/redeem` - Redeem reward (authenticated)
        -   `GET /api/marketplace/redemptions` - User redemption history
    -   **Available Reward Categories** (See `docs/MARKETPLACE_CATEGORIES.md` for detailed guide):
        -   **Premium Features** (`premium_features`): Advanced features like program builders, AI coaches, and premium memberships
        -   **Wellness Courses** (`wellness_courses`): Educational courses on nutrition, biohacking, mental resilience, and holistic health
        -   **Consultations** (`consultations`): 1-on-1 sessions with certified wellness coaches and health professionals
        -   **Exclusive Content** (`exclusive_content`): Premium meal plans, workout programs, and expert-curated content
        -   **Physical Rewards** (`physical_rewards`): Branded merchandise, athletic wear, and wellness products
    -   **Marketplace UI Features**:
        -   Real-time token balance display
        -   Category filtering and featured items
        -   Redemption confirmation dialog with balance preview
        -   Purchase history with status tracking (pending, fulfilled, cancelled)
        -   Stock availability indicators
        -   Insufficient balance warnings
-   **External Wallet Integration**:
    -   **Supported Wallets**: Phantom, Solflare, Backpack (custom implementation without @solana/wallet-adapter packages)
    -   **Wallet Connection Hook** (`client/src/hooks/useSolanaWallet.ts`): Auto-detects installed wallets, manages connection state
    -   **Wallet Registration System**:
        -   Database Schema: `externalWallets` table with unique constraints on `userId` and `walletAddress`
        -   One wallet per user, one user per wallet (prevents wallet theft)
        -   API: `POST /api/crypto/wallet/register` - Registers wallet with ownership verification
        -   API: `GET /api/crypto/wallet/status` - Check registration status
    -   **Secure Withdraw Flow**:
        -   User must register wallet before withdrawing
        -   Destination wallet verified against registered wallet
        -   Server-side validation prevents unauthorized withdrawals
        -   API: `POST /api/crypto/withdraw` - Send tokens to registered external wallet
    -   **Secure Deposit Flow**:
        -   User must register wallet before depositing
        -   Transaction signature verified on-chain via Solana RPC
        -   Wallet ownership verified (transaction must come from user's registered wallet)
        -   Replay attack prevention: `processedDeposits` table tracks transaction signatures
        -   Unique constraint on transaction signatures prevents double-processing
        -   API: `POST /api/crypto/deposit` - Verify and credit deposit from external wallet
-   **Security & Storage**:
    -   Platform wallet keypair stored in `.solana-wallet.json` (excluded from version control)
    -   Environment variable: `SOLANA_WALLET_SECRET_KEY` for deployment
    -   All token operations are server-side for security
    -   User cannot directly mint tokens; rewards are validated server-side
    -   Marketplace redemptions use server-side balance checks and atomic token deductions
    -   **Multi-Layer Security for External Wallets**:
        -   **Application Layer**: RequireAuth middleware, wallet ownership validation, replay checks
        -   **Database Layer**: Unique constraints prevent duplicate registrations and transaction processing
        -   **Blockchain Layer**: On-chain transaction verification via Solana RPC
-   **Future Enhancements**:
    -   Token staking for passive rewards
    -   Social features (send tokens to accountability partners)
    -   Migration to Solana mainnet for real value
    -   Integration with DeFi protocols for additional yield
    -   Automated reward fulfillment workflows

## External Dependencies
-   **AI Integration**: OpenAI API (GPT-4o-mini).
-   **Third-Party Services**: Google Fonts CDN.
-   **Crypto Market Integration**: Messari API (data.messari.io).
-   **WHOOP Integration**: WHOOP API (api.prod.whoop.com) for health and fitness data sync.
-   **Strava Integration**: Strava API v3 for activity tracking and social fitness features.
-   **FatSecret Nutrition API**: Comprehensive nutrition database integration.
-   **Accessibility & Input**: Web Speech API for text-to-speech and speech recognition.
-   **Barcode & OCR Scanning**: `html5-qrcode` for barcode scanning, `Tesseract.js` for OCR.
-   **Exercise Video Library**: ExerciseDB API (exercisedb-api-teal.vercel.app).
-   **Weather Integration**: Open-Meteo API.
-   **Trail Discovery**: National Park Service API (nps.gov).
# Design Guidelines: Personal Wellness & Development App

## Design Approach
**Design System**: Material Design with wellness-focused customization
**Reference Apps**: MyFitnessPal (tracking), Calm (wellness), Notion (organization), Fitbit (progress visualization)
**Key Principles**: Clean data presentation, motivational aesthetics, intuitive navigation, mobile-first design

## Core Design Elements

### A. Color Palette

**Dark Mode (Primary)**
- Background: 220 13% 9% (deep navy-black)
- Surface: 220 13% 13% (elevated dark)
- Surface Variant: 220 10% 18% (cards, inputs)
- Primary: 160 84% 39% (vibrant teal - wellness/growth)
- Primary Variant: 160 70% 50% (lighter teal for hover states)
- Accent: 280 65% 60% (soft purple - rewards/achievements)
- Text Primary: 0 0% 98%
- Text Secondary: 0 0% 70%
- Success: 142 71% 45% (green - goals achieved)
- Warning: 38 92% 50% (amber - challenges)
- Error: 0 72% 51%

**Light Mode**
- Background: 0 0% 100%
- Surface: 0 0% 98%
- Surface Variant: 220 13% 95%
- Primary: 160 84% 35%
- Text Primary: 220 13% 15%
- Text Secondary: 220 9% 46%

### B. Typography

**Font System** (Google Fonts via CDN)
- Primary: 'Inter' - UI, body text, data displays
- Display: 'Manrope' - headings, feature titles
- Mono: 'JetBrains Mono' - numerical data, tracking stats

**Scale**
- Display: 2.5rem/3rem (40px/48px), font-weight 700
- H1: 2rem (32px), font-weight 600
- H2: 1.5rem (24px), font-weight 600
- H3: 1.25rem (20px), font-weight 600
- Body: 1rem (16px), font-weight 400
- Small: 0.875rem (14px), font-weight 400
- Caption: 0.75rem (12px), font-weight 500

### C. Layout System

**Spacing Units**: Use Tailwind units of 2, 4, 6, 8, 12, 16, 20 for consistent rhythm
- Compact spacing: p-2, gap-2 (input fields, tight layouts)
- Standard spacing: p-4, gap-4 (cards, list items)
- Section spacing: p-6 to p-8 (major containers)
- Large gaps: gap-12, gap-16 (between major sections)

**Grid System**
- Mobile: Single column, full-width cards
- Tablet: 2-column grid for features/stats
- Desktop: 3-column dashboard layout, max-w-7xl container

### D. Component Library

**Navigation**
- Bottom tab bar (mobile): 5 primary sections with icons
  - Home/Dashboard, Nutrition, Track, Challenges, Profile
- Sidebar (desktop): Collapsible with icon + label
- Clean dropdown menus for sub-features

**Cards & Containers**
- Rounded corners: rounded-xl (0.75rem)
- Subtle shadows: shadow-md for elevation
- Border: 1px solid with surface variant color
- Padding: p-6 standard, p-4 for compact variants

**Data Displays**
- Progress rings/bars: Use teal gradient fills
- Stat cards: Large number (mono font) + label + trend indicator
- Charts: Line graphs for trends, bar charts for comparisons
- Streak counters: Visual calendar grid with filled dots

**Forms & Inputs**
- Input fields: Dark surface with border, focus ring in primary color
- Rounded: rounded-lg
- Height: h-12 standard, h-10 compact
- Photo upload: Dashed border card with camera icon
- Sliders for numerical inputs (portion sizes, effort scales)

**Buttons**
- Primary: bg-primary, rounded-lg, px-6 py-3, font-medium
- Secondary: border-2 with primary color, transparent bg
- Floating Action Button: Fixed bottom-right, circular, primary color with shadow-lg
- Icon buttons: p-2, hover state with subtle bg

**Tracking Components**
- Daily checklist: Checkboxes with smooth check animations
- Supplement timers: Circular countdown with time remaining
- Food log entries: Card with thumbnail + calorie badge
- Challenge cards: Bold colored backgrounds with completion status

**Rewards & Gamification**
- Achievement badges: Circular icons with metallic gradient borders
- Currency display: Coin icon with running count (top-right)
- Level progress bar: Horizontal with milestone markers
- Streak flames: Animated fire icon with day count

**Modals & Overlays**
- Centered modal: max-w-lg, rounded-2xl, backdrop blur
- Bottom sheets (mobile): Slide up with handle indicator
- Tooltips: Small rounded boxes, subtle shadow

### E. Micro-interactions

Use sparingly for feedback:
- Button press: Subtle scale (0.98) on active state
- Checkbox/toggle: Smooth slide/check transition
- Card hover: Slight elevation increase
- Success actions: Brief green checkmark animation
- Progress updates: Smooth number count-up

## Page-Specific Guidelines

**Dashboard/Home**
- Hero metric card: Today's progress overview (calories, steps, challenges)
- 2-column grid: Quick stats (supplement timings, upcoming tasks)
- Daily challenge card: Prominent with "Accept Challenge" CTA
- Recent activity feed: Scrollable list of logged items

**Nutrition Planner**
- AI-generated plan display: Card-based meal sections (breakfast, lunch, dinner, snacks)
- Meal cards: Food image + macros + local cost estimate
- Edit mode: Swap meal suggestions, adjust portions
- Shopping list generator: Checkbox list organized by category

**Tracking Pages**
- Tab navigation: Food, Supplements, Water, Exercise
- Quick-add buttons: Common items for fast logging
- Photo capture: Large circular button, gallery view of logged photos
- Manual entry form: Structured inputs with smart suggestions

**Challenge Section**
- Daily discomfort prompt: Full-width card with motivational copy
- Challenge categories: Grid of activity types (food, exercise, social, mental)
- Completion log: Calendar view with completed days highlighted
- Tips & science: Expandable cards with research citations

**Profile & Settings**
- Stats overview: Total achievements, current streak, level
- Weekly reflection prompts: Text area with guided questions
- Dedication survey results: Line graph showing effort vs. outcomes
- Settings: Clean list with toggle switches

## Images

**Dashboard Hero**: Abstract gradient background (teal to purple) representing wellness journey - subtle, non-distracting

**Nutrition Cards**: Placeholder food photography (vibrant, appetizing close-ups of meals)

**Challenge Prompts**: Illustrative icons for challenge types (ice cube for cold shower, fork for new food, etc.)

**Achievement Badges**: Abstract geometric shapes with gradients - no photography needed

**Onboarding**: Simple line illustrations showing app features - welcoming and informative

This design creates a motivational, data-rich experience that feels modern, trustworthy, and encouraging - balancing functionality with emotional engagement to support users' wellness journeys.
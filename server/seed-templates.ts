import { db } from "./db";
import { templates } from "@shared/schema";
import { sql } from "drizzle-orm";

/**
 * Seed the database with predefined system templates
 * These are accessible to all users and provide starting points for various wellness activities
 */
export async function seedSystemTemplates() {
  console.log('🌱 Seeding system templates...');

  const systemTemplates = [
    // Workout Log Templates
    {
      id: sql`gen_random_uuid()`,
      userId: null,
      isSystem: true,
      category: 'workout_log',
      name: 'Full Body Strength Training',
      description: 'Complete full-body workout template with compound movements',
      content: `## Warm-up (10 minutes)
- Dynamic stretching
- Light cardio
- Mobility work

## Main Workout
### Upper Body
- Bench Press: 3 sets x 8-12 reps
- Pull-ups/Lat Pulldowns: 3 sets x 8-12 reps
- Overhead Press: 3 sets x 8-12 reps
- Rows: 3 sets x 8-12 reps

### Lower Body
- Squats: 4 sets x 8-12 reps
- Romanian Deadlifts: 3 sets x 10-12 reps
- Lunges: 3 sets x 10-12 reps per leg

### Core
- Planks: 3 sets x 45-60 seconds
- Russian Twists: 3 sets x 20 reps

## Cool Down (5-10 minutes)
- Static stretching
- Foam rolling`,
      tags: ['strength', 'full-body', 'compound', 'beginner-friendly']
    },
    {
      id: sql`gen_random_uuid()`,
      userId: null,
      isSystem: true,
      category: 'workout_log',
      name: 'HIIT Cardio Session',
      description: 'High-intensity interval training for fat burning and endurance',
      content: `## Warm-up (5 minutes)
- Light jog
- Dynamic leg swings
- Arm circles

## HIIT Circuit (20 minutes)
Perform each exercise for 45 seconds, rest for 15 seconds

### Round 1-4 (repeat 4 times)
1. Burpees
2. Mountain Climbers
3. Jump Squats
4. High Knees
5. Push-ups

Rest 1 minute between rounds

## Cool Down (5 minutes)
- Walking
- Deep breathing
- Stretching`,
      tags: ['cardio', 'HIIT', 'fat-loss', 'endurance']
    },
    {
      id: sql`gen_random_uuid()`,
      userId: null,
      isSystem: true,
      category: 'workout_log',
      name: 'Yoga Flow for Recovery',
      description: 'Gentle yoga sequence for flexibility and recovery',
      content: `## Opening (5 minutes)
- Seated meditation
- Pranayama breathing
- Neck rolls

## Sun Salutations (10 minutes)
- 5 rounds of Surya Namaskar A
- 3 rounds of Surya Namaskar B

## Standing Poses (10 minutes)
- Warrior I (1 minute each side)
- Warrior II (1 minute each side)
- Triangle Pose (1 minute each side)
- Tree Pose (1 minute each side)

## Floor Poses (10 minutes)
- Pigeon Pose (2 minutes each side)
- Seated Forward Fold (3 minutes)
- Supine Twist (1 minute each side)

## Closing (5 minutes)
- Savasana
- Final meditation`,
      tags: ['yoga', 'recovery', 'flexibility', 'mindfulness']
    },

    // Meal Plan Templates
    {
      id: sql`gen_random_uuid()`,
      userId: null,
      isSystem: true,
      category: 'meal_plan',
      name: 'High-Protein Muscle Building Day',
      description: 'Nutrient-dense meals optimized for muscle growth and recovery',
      content: `## Breakfast (7:00 AM)
- 4 egg omelet with spinach, mushrooms, peppers
- 2 slices whole grain toast with avocado
- Greek yogurt with berries
- Coffee or green tea
**Protein: ~45g | Calories: ~650**

## Mid-Morning Snack (10:00 AM)
- Protein shake with banana and almond butter
- Handful of almonds
**Protein: ~30g | Calories: ~400**

## Lunch (1:00 PM)
- Grilled chicken breast (8oz)
- Quinoa (1 cup cooked)
- Steamed broccoli and carrots
- Olive oil dressing
**Protein: ~50g | Calories: ~700**

## Pre-Workout Snack (4:00 PM)
- Rice cakes with peanut butter
- Apple
**Protein: ~10g | Calories: ~300**

## Post-Workout Dinner (7:00 PM)
- Lean beef or salmon (8oz)
- Sweet potato (1 large)
- Mixed green salad
- Roasted vegetables
**Protein: ~50g | Calories: ~800**

## Evening Snack (9:00 PM)
- Cottage cheese with berries
- Casein protein shake
**Protein: ~35g | Calories: ~300**

**Daily Total: ~220g protein | ~3,150 calories**`,
      tags: ['high-protein', 'muscle-building', 'bulking', 'meal-timing']
    },
    {
      id: sql`gen_random_uuid()`,
      userId: null,
      isSystem: true,
      category: 'meal_plan',
      name: 'Plant-Based Whole Foods Day',
      description: 'Complete vegan nutrition with whole food sources',
      content: `## Breakfast (7:30 AM)
- Overnight oats with chia seeds, almond milk, berries
- Peanut butter and banana
- Green smoothie (spinach, mango, hemp seeds)
**Protein: ~20g | Calories: ~500**

## Lunch (12:00 PM)
- Buddha bowl: quinoa, roasted chickpeas, sweet potato, kale
- Tahini dressing
- Hummus and veggies on the side
**Protein: ~25g | Calories: ~600**

## Afternoon Snack (3:30 PM)
- Trail mix (nuts, seeds, dried fruit)
- Apple slices with almond butter
**Protein: ~12g | Calories: ~350**

## Dinner (6:30 PM)
- Lentil curry with brown rice
- Roasted vegetables (bell peppers, zucchini, eggplant)
- Side salad with pumpkin seeds
**Protein: ~30g | Calories: ~700**

## Evening Snack (8:30 PM)
- Soy yogurt with granola
- Handful of walnuts
**Protein: ~15g | Calories: ~300**

**Daily Total: ~102g protein | ~2,450 calories**`,
      tags: ['vegan', 'plant-based', 'whole-foods', 'sustainable']
    },

    // Reflection Templates
    {
      id: sql`gen_random_uuid()`,
      userId: null,
      isSystem: true,
      category: 'reflection',
      name: 'Weekly Wellness Check-In',
      description: 'Comprehensive reflection on physical and mental health progress',
      content: `## Physical Health
**What went well this week?**
- 
- 
- 

**What challenges did I face?**
- 
- 
- 

**Energy levels (1-10): ___**
**Sleep quality (1-10): ___**

## Mental & Emotional Health
**How did I feel this week?**
- 
- 

**What brought me joy?**
- 
- 

**What caused stress?**
- 
- 

## Nutrition & Fitness
**Workouts completed: ___**
**Nutrition adherence (1-10): ___**
**Hydration (glasses/day average): ___**

**Best meal/workout of the week:**
- 

## Learnings & Insights
**What did I learn about myself?**
- 
- 

**What patterns did I notice?**
- 
- 

## Goals for Next Week
1. 
2. 
3. 

**One word to describe this week: ___________**`,
      tags: ['weekly', 'comprehensive', 'wellness', 'self-awareness']
    },
    {
      id: sql`gen_random_uuid()`,
      userId: null,
      isSystem: true,
      category: 'reflection',
      name: 'Gratitude & Mindfulness Journal',
      description: 'Daily gratitude practice for mental well-being',
      content: `## Morning Intentions
**Today's intention:**
- 

**What I'm grateful for:**
1. 
2. 
3. 

**Affirmation for today:**
- 

## Mindful Moments
**What brought me peace today?**
- 

**When did I feel most present?**
- 

**What made me smile?**
- 

## Evening Reflection
**What went well today?**
- 
- 

**What could I improve?**
- 

**What am I proud of?**
- 

**How I took care of myself:**
- 

**Tomorrow I will focus on:**
- `,
      tags: ['gratitude', 'mindfulness', 'daily', 'mental-health']
    },

    // Goal Setting Templates
    {
      id: sql`gen_random_uuid()`,
      userId: null,
      isSystem: true,
      category: 'goal_setting',
      name: 'SMART Fitness Goal Framework',
      description: 'Structured goal-setting template for fitness objectives',
      content: `## My Fitness Goal

**Specific:** What exactly do I want to achieve?
- 

**Measurable:** How will I track progress?
- Metric: 
- Current: 
- Target: 
- Timeline: 

**Achievable:** Is this realistic given my current fitness level?
- Current fitness level: 
- Resources available: 
- Potential obstacles: 
- How I'll overcome them: 

**Relevant:** Why is this goal important to me?
- Personal motivation: 
- Long-term benefits: 
- Aligns with: 

**Time-Bound:** When will I achieve this?
- Start date: 
- End date: 
- Milestones:
  - Week 4: 
  - Week 8: 
  - Week 12: 

## Action Plan
**Weekly workouts:** 
**Nutrition strategy:** 
**Recovery plan:** 
**Accountability:** 

## Progress Check-Ins
- Week 1: 
- Week 4: 
- Week 8: 
- Week 12: 

**Reward for achieving goal:**
- `,
      tags: ['goals', 'SMART', 'fitness', 'structured']
    },
    {
      id: sql`gen_random_uuid()`,
      userId: null,
      isSystem: true,
      category: 'goal_setting',
      name: '30-Day Habit Challenge Blueprint',
      description: 'Build lasting habits with progressive tracking',
      content: `## Habit I Want to Build
**Habit:** 
**Why it matters:** 

## Habit Details
**When:** (time of day)
**Where:** (location/context)
**Duration:** (how long)
**Trigger:** (what comes before)
**Reward:** (what comes after)

## 30-Day Progression

### Week 1: Foundation
- [ ] Day 1: 
- [ ] Day 2: 
- [ ] Day 3: 
- [ ] Day 4: 
- [ ] Day 5: 
- [ ] Day 6: 
- [ ] Day 7: 
**Weekly reflection:** 

### Week 2: Consistency
- [ ] Day 8-14: 
**Challenges faced:** 
**Strategies used:** 

### Week 3: Optimization
- [ ] Day 15-21: 
**What's working:** 
**What to adjust:** 

### Week 4: Integration
- [ ] Day 22-30: 
**How it feels:** 
**Next steps:** 

## Accountability
**Tracking method:** 
**Support system:** 
**If I miss a day:** 

## Success Metrics
- Completion rate target: ___%
- How I'll celebrate: `,
      tags: ['habits', '30-day', 'challenge', 'behavior-change']
    },

    // Note Templates
    {
      id: sql`gen_random_uuid()`,
      userId: null,
      isSystem: true,
      category: 'note',
      name: 'Workout Session Notes',
      description: 'Quick capture template for workout observations',
      content: `## Session: __________
**Date:** 
**Time:** 
**Duration:** 
**Type:** 

## Performance Notes
**Felt strong on:**
- 

**Struggled with:**
- 

**PRs/Achievements:**
- 

## Physical Observations
**Energy level (1-10):** 
**Soreness/Pain:** 
**Sleep quality last night (1-10):** 
**Nutrition today:** 

## Next Session
**Focus areas:**
- 
**Weight/rep adjustments:**
- 
**Notes for next time:**
- `,
      tags: ['workout', 'quick-capture', 'progress', 'notes']
    },
    {
      id: sql`gen_random_uuid()`,
      userId: null,
      isSystem: true,
      category: 'note',
      name: 'Meal Idea & Recipe Notes',
      description: 'Capture meal ideas and quick recipes',
      content: `## Meal Idea: __________

**Type:** (breakfast/lunch/dinner/snack)
**Prep time:** 
**Cook time:** 
**Servings:** 

## Ingredients
- 
- 
- 
- 

## Instructions
1. 
2. 
3. 

## Nutrition Notes
**Estimated macros:**
- Protein: 
- Carbs: 
- Fats: 

**Good for:**
- 

## Variations
- 

## Next time try:**
- `,
      tags: ['meals', 'recipes', 'nutrition', 'cooking']
    }
  ];

  try {
    // Check if system templates already exist
    const existing = await db.select()
      .from(templates)
      .where(sql`${templates.isSystem} = true`)
      .limit(1);

    if (existing.length > 0) {
      console.log('⏭️  System templates already seeded, skipping...');
      return { count: 0, message: 'Already seeded' };
    }

    // Insert all system templates
    await db.insert(templates).values(systemTemplates);

    console.log(`✅ Successfully seeded ${systemTemplates.length} system templates`);
    return { count: systemTemplates.length, message: 'Success' };
  } catch (error) {
    console.error('❌ Error seeding system templates:', error);
    throw error;
  }
}

// Run if executed directly (ES module compatible)
if (import.meta.url === `file://${process.argv[1]}`) {
  seedSystemTemplates()
    .then((result) => {
      console.log(`\n✨ Template seeding complete: ${result.message}`);
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n❌ Template seeding failed:', error);
      process.exit(1);
    });
}

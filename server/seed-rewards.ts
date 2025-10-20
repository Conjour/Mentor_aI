import { storage } from './storage';

/**
 * Seed the database with reward configurations
 * This defines how many tokens users earn for different wellness activities
 */
async function seedRewardConfig() {
  console.log('🌱 Seeding reward configurations...');

  const rewardConfigs = [
    {
      activityType: 'workout_completed',
      baseReward: 10,
      minReward: 5,
      maxReward: 20,
      multiplierField: 'duration',
      description: 'Complete a workout (5-20 tokens based on duration)',
      isActive: true,
    },
    {
      activityType: 'fasting_completed',
      baseReward: 25,
      minReward: 10,
      maxReward: 50,
      multiplierField: 'duration',
      description: 'Complete a fasting session (10-50 tokens based on duration)',
      isActive: true,
    },
    {
      activityType: 'hydration_goal',
      baseReward: 3,
      minReward: 3,
      maxReward: 3,
      multiplierField: null,
      description: 'Meet daily hydration goal (3 tokens)',
      isActive: true,
    },
    {
      activityType: 'challenge_completed',
      baseReward: 100,
      minReward: 50,
      maxReward: 200,
      multiplierField: 'difficulty',
      description: 'Complete a challenge (50-200 tokens based on difficulty)',
      isActive: true,
    },
    {
      activityType: 'steps_goal',
      baseReward: 5,
      minReward: 5,
      maxReward: 10,
      multiplierField: 'steps',
      description: 'Meet daily steps goal (5-10 tokens)',
      isActive: true,
    },
    {
      activityType: 'therapy_session',
      baseReward: 5,
      minReward: 5,
      maxReward: 15,
      multiplierField: 'duration',
      description: 'Log cold/heat therapy session (5-15 tokens)',
      isActive: true,
    },
    {
      activityType: 'biomarker_logged',
      baseReward: 2,
      minReward: 2,
      maxReward: 2,
      multiplierField: null,
      description: 'Log a biomarker reading (2 tokens)',
      isActive: true,
    },
    {
      activityType: 'mood_logged',
      baseReward: 2,
      minReward: 2,
      maxReward: 2,
      multiplierField: null,
      description: 'Log daily mood and energy (2 tokens)',
      isActive: true,
    },
    {
      activityType: 'habit_streak_7',
      baseReward: 25,
      minReward: 25,
      maxReward: 25,
      multiplierField: null,
      description: '7-day habit streak bonus (25 tokens)',
      isActive: true,
    },
    {
      activityType: 'habit_streak_30',
      baseReward: 150,
      minReward: 150,
      maxReward: 150,
      multiplierField: null,
      description: '30-day habit streak bonus (150 tokens)',
      isActive: true,
    },
    {
      activityType: 'crew_challenge_won',
      baseReward: 200,
      minReward: 200,
      maxReward: 500,
      multiplierField: 'participants',
      description: 'Win a crew challenge (200-500 tokens)',
      isActive: true,
    },
    {
      activityType: 'supplement_logged',
      baseReward: 1,
      minReward: 1,
      maxReward: 1,
      multiplierField: null,
      description: 'Log supplement intake (1 token)',
      isActive: true,
    },
    {
      activityType: 'food_logged',
      baseReward: 1,
      minReward: 1,
      maxReward: 1,
      multiplierField: null,
      description: 'Log a meal (1 token)',
      isActive: true,
    },
    {
      activityType: 'daily_login',
      baseReward: 1,
      minReward: 1,
      maxReward: 1,
      multiplierField: null,
      description: 'Daily login bonus (1 token)',
      isActive: true,
    },
  ];

  for (const config of rewardConfigs) {
    try {
      // Check if it already exists
      const existing = await storage.getRewardConfig(config.activityType);
      
      if (existing) {
        console.log(`✓ Reward config already exists: ${config.activityType}`);
      } else {
        await storage.createRewardConfig(config);
        console.log(`✓ Created reward config: ${config.activityType} (${config.baseReward} tokens)`);
      }
    } catch (error) {
      console.error(`✗ Failed to create reward config for ${config.activityType}:`, error);
    }
  }

  console.log('✅ Reward configurations seeded successfully!');
}

export { seedRewardConfig };

// Run if executed directly
const isMainModule = import.meta.url === `file://${process.argv[1]}`;
if (isMainModule) {
  seedRewardConfig()
    .then(() => {
      console.log('Done!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Error seeding reward configs:', error);
      process.exit(1);
    });
}

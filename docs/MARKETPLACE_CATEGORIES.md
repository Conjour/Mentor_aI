# MentoraI Token Marketplace - Category Guide

## Overview

The MentoraI Token Marketplace uses an internal reward category system for the N+ICE token redemption platform. These categories are **not** Google Shopping product categories, as this is a wellness rewards system, not an e-commerce store.

## Valid Reward Categories

The marketplace supports **5 distinct categories** for reward items:

### 1. Premium Features (`premium_features`)
**Icon:** Sparkles ✨  
**Description:** Unlock advanced features like program builders, AI coaches, and premium memberships

**Examples:**
- Premium Membership (1 Month) - 500 tokens
- Workout Program Builder Access - 400 tokens
- Recovery Protocol Unlock - 350 tokens
- AI Coach Unlimited Access - 450 tokens

**Purpose:** Grant users access to advanced platform features and tools that enhance their wellness journey.

---

### 2. Wellness Courses (`wellness_courses`)
**Icon:** Graduation Cap 🎓  
**Description:** Educational courses on nutrition, biohacking, mental resilience, and holistic health

**Examples:**
- Advanced Nutrition Course - 300 tokens
- Biohacking Masterclass - 250 tokens
- Mental Resilience Training - 200 tokens
- Sleep Optimization Course - 280 tokens

**Purpose:** Provide structured educational content to help users learn and improve their wellness knowledge.

---

### 3. Consultations (`consultations`)
**Icon:** Users 👥  
**Description:** 1-on-1 sessions with certified wellness coaches and health professionals

**Examples:**
- 1-on-1 Wellness Consultation - 800 tokens
- Nutrition Coaching Session - 600 tokens
- Personal Training Session - 700 tokens
- Mindfulness Coaching - 550 tokens

**Purpose:** Offer personalized guidance from certified professionals for tailored wellness support.

---

### 4. Exclusive Content (`exclusive_content`)
**Icon:** Lock 🔒  
**Description:** Access premium meal plans, workout programs, and expert-curated content

**Examples:**
- Custom Meal Plan (1 Week) - 150 tokens
- Exclusive Exercise Library - 180 tokens
- Premium Recipe Collection - 120 tokens
- Advanced Workout Programs - 200 tokens

**Purpose:** Deliver curated, high-quality content created by wellness experts.

---

### 5. Physical Rewards (`physical_rewards`)
**Icon:** Gift 🎁  
**Description:** Branded merchandise, athletic wear, and wellness products shipped to you

**Examples:**
- MentoraI Premium T-Shirt - 600 tokens
- Athletic Performance Shorts - 550 tokens
- Resistance Band Set - 400 tokens
- Insulated Water Bottle - 350 tokens

**Purpose:** Provide tangible rewards and branded merchandise that users can use in their wellness journey.

---

## Category Validation

All reward items must use one of the **5 valid categories** listed above. The system includes built-in validation:

```typescript
export const VALID_CATEGORIES = [
  'premium_features',
  'wellness_courses', 
  'consultations',
  'exclusive_content',
  'physical_rewards'
] as const;

export function isValidCategory(category: string): boolean {
  return (VALID_CATEGORIES as readonly string[]).includes(category);
}
```

## Adding New Reward Items

When creating new reward items, ensure:

1. **Category Selection:** Choose the most appropriate category from the 5 options
2. **Naming Convention:** Use clear, descriptive names that explain the benefit
3. **Token Pricing:** Set fair pricing based on value and rarity
4. **Description:** Provide detailed information about what the user receives
5. **Stock Management:** Set stock limits for physical items (null = unlimited for digital items)
6. **Featured Status:** Mark premium or limited-time items as featured

### Example Reward Item

```typescript
{
  name: "Advanced Nutrition Course",
  description: "12-week comprehensive course on macros, meal timing, and supplement optimization",
  category: "wellness_courses",
  tokenCost: 300,
  stock: null, // Unlimited digital access
  isActive: true,
  featured: true,
  metadata: {
    duration: "12 weeks",
    modules: 24,
    includes: "Certificate of completion"
  }
}
```

## API Endpoints

- `GET /api/marketplace/categories` - Returns all available categories with icons and descriptions
- `GET /api/marketplace/items?category={category_id}` - Filter items by category
- `GET /api/marketplace/items?featured=true` - Get featured items

## Frontend Integration

The marketplace UI automatically displays:
- Category filter buttons with icons
- Category descriptions in tooltips (hover to see)
- Featured items section
- Real-time stock availability
- Token balance validation

## Why Not Google Shopping Categories?

MentoraI's marketplace is an **internal token rewards system**, not a traditional e-commerce platform. The categories are designed specifically for:

- **Gamification:** Rewarding user engagement with wellness activities
- **Ecosystem:** Keeping users engaged within the MentoraI platform
- **Value Alignment:** Categories that match wellness and personal growth themes
- **Token Economy:** Digital rewards that don't require external payment processing

Google Shopping categories are designed for product listings in Google's shopping search results and are not applicable to cryptocurrency/token reward systems.

## Best Practices

1. **Consistency:** Maintain clear category boundaries - don't mix physical and digital items
2. **Balance:** Offer rewards across all categories to appeal to different user preferences
3. **Pricing:** Consider token earning rates when setting prices (users should feel achievements are attainable)
4. **Updates:** Regularly rotate featured items to maintain engagement
5. **Fulfillment:** Ensure clear fulfillment processes for physical rewards and access grants

## Future Enhancements

Potential category additions being considered:
- **Community Events:** Access to exclusive webinars, workshops, and group challenges
- **Partner Rewards:** Discounts and offers from wellness brand partners
- **Charity Donations:** Option to donate tokens to health-focused charities

---

**Last Updated:** October 22, 2025  
**Version:** 1.0  
**Contact:** For questions about marketplace categories, see the main documentation or replit.md

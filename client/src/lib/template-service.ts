import type { Template } from "@shared/schema";
import { useLocation } from "wouter";

/**
 * Maps template categories to their destination routes
 * IMPORTANT: These must match the exact routes defined in App.tsx
 */
export const TEMPLATE_ROUTE_MAP: Record<string, string> = {
  workout_log: "/workout-plans", // Workout Plans page with Guided Workout Builder
  meal_plan: "/nutrition-tracker", // Nutrition Tracker page for manual food logging
  reflection: "/reflection", // Weekly reflection page (singular!)
  goal_setting: "/challenges", // Challenges/goals page
  note: "/notes", // Notes page
};

/**
 * Gets the destination route for a template category
 */
export function getTemplateDestination(category: string): string {
  return TEMPLATE_ROUTE_MAP[category] || "/";
}

/**
 * Navigates to the appropriate form with template data
 * Template data is stored in sessionStorage to persist across navigation
 */
export function useTemplateNavigation() {
  const [, setLocation] = useLocation();

  const navigateWithTemplate = (template: Template) => {
    // Store template data in sessionStorage for the destination page to pick up
    sessionStorage.setItem('pendingTemplate', JSON.stringify({
      id: template.id,
      name: template.name,
      category: template.category,
      content: template.content,
      timestamp: Date.now() // Add timestamp to ensure fresh data
    }));

    // Navigate to the destination
    const destination = getTemplateDestination(template.category);
    setLocation(destination);
  };

  const clearPendingTemplate = () => {
    sessionStorage.removeItem('pendingTemplate');
  };

  const getPendingTemplate = (): {
    id: string;
    name: string;
    category: string;
    content: any;
    timestamp: number;
  } | null => {
    const data = sessionStorage.getItem('pendingTemplate');
    if (!data) return null;

    try {
      const template = JSON.parse(data);
      // Clear old templates (older than 5 minutes)
      if (Date.now() - template.timestamp > 5 * 60 * 1000) {
        clearPendingTemplate();
        return null;
      }
      return template;
    } catch (e) {
      clearPendingTemplate();
      return null;
    }
  };

  return {
    navigateWithTemplate,
    clearPendingTemplate,
    getPendingTemplate
  };
}

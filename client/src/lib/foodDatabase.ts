// Open Food Facts API integration for barcode lookup
export interface FoodProduct {
  name: string;
  brands?: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  servingSize?: string;
  barcode: string;
}

export async function lookupBarcode(barcode: string): Promise<FoodProduct | null> {
  try {
    const response = await fetch(`https://world.openfoodfacts.org/api/v2/product/${barcode}.json`);
    
    if (!response.ok) {
      return null;
    }

    const data = await response.json();
    
    if (data.status !== 1 || !data.product) {
      return null;
    }

    const product = data.product;
    const nutriments = product.nutriments || {};

    // Extract nutrition per 100g (Open Food Facts standard)
    const caloriesPer100g = nutriments.energy_100g 
      ? Math.round(nutriments.energy_100g * 0.239006) // Convert kJ to kcal
      : nutriments['energy-kcal_100g'] || 0;

    return {
      name: product.product_name || 'Unknown Product',
      brands: product.brands || undefined,
      calories: Math.round(caloriesPer100g),
      protein: Math.round(nutriments.proteins_100g || 0),
      carbs: Math.round(nutriments.carbohydrates_100g || 0),
      fat: Math.round(nutriments.fat_100g || 0),
      servingSize: product.serving_size || '100g',
      barcode: barcode,
    };
  } catch (error) {
    console.error('Barcode lookup failed:', error);
    return null;
  }
}

// Parse OCR text to extract nutrition information
export function parseNutritionLabel(ocrText: string): Partial<FoodProduct> | null {
  try {
    const text = ocrText.toLowerCase();
    const result: Partial<FoodProduct> = {
      name: 'Scanned Product',
    };

    // Extract calories
    const calorieMatch = text.match(/calories?\s*:?\s*(\d+)/i) || 
                        text.match(/(\d+)\s*cal/i) ||
                        text.match(/energy\s*:?\s*(\d+)/i);
    if (calorieMatch) {
      result.calories = parseInt(calorieMatch[1]);
    }

    // Extract protein
    const proteinMatch = text.match(/protein\s*:?\s*(\d+\.?\d*)\s*g/i) ||
                        text.match(/(\d+\.?\d*)\s*g\s*protein/i);
    if (proteinMatch) {
      result.protein = Math.round(parseFloat(proteinMatch[1]));
    }

    // Extract carbs
    const carbsMatch = text.match(/carbohydrate[s]?\s*:?\s*(\d+\.?\d*)\s*g/i) ||
                      text.match(/(\d+\.?\d*)\s*g\s*carb/i) ||
                      text.match(/total\s*carb[s]?\s*:?\s*(\d+\.?\d*)\s*g/i);
    if (carbsMatch) {
      result.carbs = Math.round(parseFloat(carbsMatch[1]));
    }

    // Extract fat
    const fatMatch = text.match(/total\s*fat\s*:?\s*(\d+\.?\d*)\s*g/i) ||
                    text.match(/fat\s*:?\s*(\d+\.?\d*)\s*g/i) ||
                    text.match(/(\d+\.?\d*)\s*g\s*fat/i);
    if (fatMatch) {
      result.fat = Math.round(parseFloat(fatMatch[1]));
    }

    // Extract serving size
    const servingMatch = text.match(/serving\s*size\s*:?\s*([^\n]+)/i);
    if (servingMatch) {
      result.servingSize = servingMatch[1].trim();
    }

    // Only return if we found at least calories or some macros
    if (result.calories || result.protein || result.carbs || result.fat) {
      return result;
    }

    return null;
  } catch (error) {
    console.error('OCR parsing failed:', error);
    return null;
  }
}

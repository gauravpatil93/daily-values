// Standards based on Health Canada / FDA 2020-2025 Daily Values
export const MACRO_NUTRIENTS = [
    { id: 'calories', name: 'Calories', unit: 'kcal', dailyValue: 2000, color: '#FF7043' }, // Deep Orange
    { id: 'protein', name: 'Protein', unit: 'g', dailyValue: 50, color: '#42A5F5' }, // Blue
    { id: 'carbs', name: 'Carbohydrates', unit: 'g', dailyValue: 275, color: '#66BB6A' }, // Green
    { id: 'fats', name: 'Fats', unit: 'g', dailyValue: 78, color: '#FFCA28' }, // Amber
];

export const MICRO_NUTRIENTS = [
    { id: 'fiber', name: 'Fiber', unit: 'g', dailyValue: 28, color: '#8D6E63' }, // Brown
    { id: 'vit_c', name: 'Vitamin C', unit: 'mg', dailyValue: 90, color: '#FFEE58' }, // Yellow
    { id: 'vit_d', name: 'Vitamin D', unit: 'mcg', dailyValue: 20, color: '#FFA726' }, // Orange
    { id: 'iron', name: 'Iron', unit: 'mg', dailyValue: 18, color: '#8D6E63' },
    { id: 'calcium', name: 'Calcium', unit: 'mg', dailyValue: 1300, color: '#BDBDBD' },
    { id: 'potassium', name: 'Potassium', unit: 'mg', dailyValue: 3400, color: '#7E57C2' }, // Purple
    { id: 'sodium', name: 'Sodium', unit: 'mg', dailyValue: 2300, color: '#78909C' },
];

export const ALL_NUTRIENTS = [...MACRO_NUTRIENTS, ...MICRO_NUTRIENTS];

// Simple age-based adjustment helper
export const getDailyValues = (age) => {
    if (!age) return ALL_NUTRIENTS;

    // Example: Seniors need more Vitamin D and Calcium, less Sodium focus?
    if (age > 50) {
        return ALL_NUTRIENTS.map(n => {
            if (n.id === 'vit_d') return { ...n, dailyValue: 20 }; // Maintains high D
            if (n.id === 'calcium') return { ...n, dailyValue: 1200 };
            if (n.id === 'sodium') return { ...n, dailyValue: 1500 }; // Strict for 50+ often
            return n;
        });
    }
    return ALL_NUTRIENTS;
};

import { MACRO_NUTRIENTS, MICRO_NUTRIENTS } from '../constants/nutrients';

// Mifflin-St Jeor Equation
export const calculateBMR = (weightKg, heightCm, age, gender) => {
    // Default fallback values if no data
    if (!weightKg) weightKg = 70;
    if (!heightCm) heightCm = 175;
    if (!age) age = 30;

    let bmr = (10 * weightKg) + (6.25 * heightCm) - (5 * age);

    if (gender === 'female') {
        bmr -= 161;
    } else {
        // Male is default
        bmr += 5;
    }

    return Math.round(bmr);
};

export const calculateTargets = (profile) => {
    // Activity Factor: Sedentary 1.2 by default
    const activityFactor = 1.2;
    const bmr = calculateBMR(profile.weight, profile.height, profile.age, profile.gender);
    const tdee = Math.round(bmr * activityFactor); // Total Daily Energy Expenditure

    // Macronutrient Split (example: 50% Carbs, 20% Protein, 30% Fat)
    // Protein: 4 cal/g
    // Carbs: 4 cal/g
    // Fat: 9 cal/g

    const proteinCals = tdee * 0.20;
    const carbsCals = tdee * 0.50;
    const fatsCals = tdee * 0.30;

    const proteinG = Math.round(proteinCals / 4);
    const carbsG = Math.round(carbsCals / 4);
    const fatsG = Math.round(fatsCals / 9);

    const newMacros = MACRO_NUTRIENTS.map(n => {
        if (n.id === 'calories') return { ...n, dailyValue: tdee };
        if (n.id === 'protein') return { ...n, dailyValue: proteinG };
        if (n.id === 'carbs') return { ...n, dailyValue: carbsG };
        if (n.id === 'fats') return { ...n, dailyValue: fatsG };
        return n;
    });

    // Micros usually don't scale linearly with calories, so valid sources usually needed.
    // For this mock/MVP, we keep standard USDA values or allow override.
    // We update description/metadata if needed.

    return {
        macros: newMacros,
        micros: MICRO_NUTRIENTS // Unchanged for now, complex micro needs
    };
};

export const getFormulaInfo = (nutrientId) => {
    if (nutrientId === 'calories') return "Mifflin-St Jeor Equation * 1.2 (Sedentary)";
    if (nutrientId === 'protein') return "20% of TDEE / 4 cal/g";
    if (nutrientId === 'carbs') return "50% of TDEE / 4 cal/g";
    if (nutrientId === 'fats') return "30% of TDEE / 9 cal/g";
    return "Standard Daily Value (USDA)";
};

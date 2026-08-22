export function calculateBmi(weightKg, heightCm) {
  const weight = Number(weightKg);
  const height = Number(heightCm);
  if (!weight || !height || weight <= 0 || height <= 0) return null;
  const meters = height / 100;
  return Number((weight / (meters * meters)).toFixed(1));
}

export function getBmiCategory(bmi) {
  if (bmi == null || Number.isNaN(bmi)) return null;
  if (bmi < 18.5) return {label: 'UNDERWEIGHT', color: '#4A9EFF', segment: 0};
  if (bmi < 25) return {label: 'NORMAL', color: '#48BB78', segment: 1};
  if (bmi < 30) return {label: 'OVERWEIGHT', color: '#FF9F43', segment: 2};
  return {label: 'OBESE', color: '#FF6B6B', segment: 3};
}

export function getBmiMarkerPercent(bmi) {
  if (bmi == null) return 50;
  const min = 15;
  const max = 35;
  const clamped = Math.min(max, Math.max(min, bmi));
  return ((clamped - min) / (max - min)) * 100;
}

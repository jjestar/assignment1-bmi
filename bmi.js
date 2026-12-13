// The first exclusive upper bound above the BMI determines the category.
const ranges = [
  { upper: 18.5, name: 'Underweight', color: 'blue', band: 'Below 18.5' },
  { upper: 25, name: 'Normal weight', color: 'green', band: '18.5 to <25' },
  { upper: 30, name: 'Overweight', color: 'yellow', band: '25 to <30' },
  { upper: Infinity, name: 'Obese', color: 'red', band: '30 and above' }
];

function parseMeasurement(input) {
  if (typeof input !== 'string') return null;
  const text = input.trim().replace(',', '.');
  if (!/^(?:\d+(\.\d*)?|\.\d+)$/.test(text)) return null;

  const value = Number(text);
  return Number.isFinite(value) && value > 0 ? value : null;
}

function calculateBMI(weight, height) {
  const raw = weight / height ** 2;
  if (!Number.isFinite(raw) || raw <= 0) return null;

  // Remove floating-point noise at a boundary, e.g. 59.94 / 1.8² = 18.5.
  const bmi = Number(raw.toPrecision(15));
  if (!Number.isFinite(bmi)) return null;
  const range = ranges.find(item => bmi < item.upper);
  const rounded = bmi.toFixed(2);
  // A value such as 24.999 should never be displayed as 25.00 in the normal band.
  const value = Number(rounded) >= range.upper || Number(rounded) === 0
    ? String(bmi) : rounded;
  return { bmi, value, range };
}

module.exports = { ranges, parseMeasurement, calculateBMI };

/**
 * Server-Side Roofing Estimate Calculation Engine
 * 
 * Formula:
 * Base Material Cost = Roof Area × Material Rate × (1 + Waste Factor)
 * Tear-Off Cost = Roof Area × Tear-Off Rate
 * Adjusted Subtotal = (Base Material Cost + Tear-Off Cost) × Pitch Multiplier × Stories Multiplier
 * Mid Estimate = Adjusted Subtotal + Permit Fee
 * Low Estimate = Math.round(Mid Estimate × (1 - Spread))
 * High Estimate = Math.round(Mid Estimate × (1 + Spread))
 */

function calculateEstimate(config, answers) {
  if (!config || !config.questions) {
    throw new Error("Invalid configuration provided to calculator.");
  }
  if (!answers) {
    throw new Error("Invalid answers provided to calculator.");
  }

  // Helper to find question by key
  const findQuestion = (key) => config.questions.find(q => q.key === key);

  // Helper to find option rate/multiplier for a given question key & selected value
  const findSelectedOption = (questionKey, value) => {
    const question = findQuestion(questionKey);
    if (!question || !question.options) return null;
    return question.options.find(opt => String(opt.value) === String(value));
  };

  // 1. Roof Area
  const areaRaw = answers.roof_area;
  const area = Number(areaRaw);
  if (isNaN(area) || area <= 0) {
    throw new Error("Roof area must be a positive number.");
  }

  // 2. Material Rate
  const materialOpt = findSelectedOption("material", answers.material);
  if (!materialOpt || materialOpt.rate_per_sqft === null || materialOpt.rate_per_sqft === undefined) {
    throw new Error(`Invalid material selected: ${answers.material}`);
  }
  const materialRate = Number(materialOpt.rate_per_sqft);

  // 3. Tear-Off Rate (from layers question)
  const layersOpt = findSelectedOption("layers", answers.layers);
  const tearOffRate = (layersOpt && layersOpt.tear_off_per_sqft !== null && layersOpt.tear_off_per_sqft !== undefined)
    ? Number(layersOpt.tear_off_per_sqft)
    : 0;

  // 4. Pitch Multiplier
  const pitchOpt = findSelectedOption("pitch", answers.pitch);
  const pitchMultiplier = (pitchOpt && pitchOpt.multiplier !== null && pitchOpt.multiplier !== undefined)
    ? Number(pitchOpt.multiplier)
    : 1.0;

  // 5. Stories Multiplier
  const storiesOpt = findSelectedOption("stories", answers.stories);
  const storiesMultiplier = (storiesOpt && storiesOpt.multiplier !== null && storiesOpt.multiplier !== undefined)
    ? Number(storiesOpt.multiplier)
    : 1.0;

  // Modifiers
  const modifiers = config.modifiers || {};
  const wasteFactor = modifiers.waste_factor !== undefined ? Number(modifiers.waste_factor) : 0.10;
  const permitFee = modifiers.permit_flat_fee !== undefined ? Number(modifiers.permit_flat_fee) : 350;
  
  // Handle spread percentage (12 means 12%, 0.12 means 12%)
  let spreadPct = modifiers.range_spread_pct !== undefined ? Number(modifiers.range_spread_pct) : 0.12;
  if (spreadPct > 1) {
    spreadPct = spreadPct / 100;
  }

  // Cost Calculations
  const baseMaterialCost = area * materialRate * (1 + wasteFactor);
  const tearOffCost = area * tearOffRate;
  const adjustedSubtotal = (baseMaterialCost + tearOffCost) * pitchMultiplier * storiesMultiplier;
  const midEstimate = adjustedSubtotal + permitFee;

  const lowEstimate = Math.round(midEstimate * (1 - spreadPct));
  const highEstimate = Math.round(midEstimate * (1 + spreadPct));

  return {
    estimate_low: lowEstimate,
    estimate_high: highEstimate,
    mid_estimate: Math.round(midEstimate),
    breakdown: {
      roof_area: area,
      material_rate: materialRate,
      base_material_cost: Math.round(baseMaterialCost),
      tear_off_rate: tearOffRate,
      tear_off_cost: Math.round(tearOffCost),
      pitch_multiplier: pitchMultiplier,
      stories_multiplier: storiesMultiplier,
      adjusted_subtotal: Math.round(adjustedSubtotal),
      permit_fee: permitFee,
      spread_pct: spreadPct
    }
  };
}

module.exports = {
  calculateEstimate
};

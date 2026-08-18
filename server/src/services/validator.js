/**
 * Server-side Input & Answer Validation Service
 */

function validateLeadSubmission(payload, config) {
  const errors = [];

  // 1. Contact Details Validation
  const { name, phone, email, answers } = payload || {};

  if (!name || typeof name !== 'string' || !name.trim()) {
    errors.push("Full name is required.");
  }
  if (!phone || typeof phone !== 'string' || !phone.trim()) {
    errors.push("Phone number is required.");
  }
  if (!email || typeof email !== 'string' || !email.trim()) {
    errors.push("Email address is required.");
  } else {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      errors.push("A valid email address is required.");
    }
  }

  if (!answers || typeof answers !== 'object' || Array.isArray(answers)) {
    errors.push("Answers must be provided as an object.");
    return { valid: false, errors };
  }

  if (!config || !Array.isArray(config.questions)) {
    errors.push("Server configuration error: Active configuration unavailable.");
    return { valid: false, errors };
  }

  // 2. Validate answers against active questions in configuration
  const activeQuestions = config.questions.filter(q => q.active !== false);

  for (const question of activeQuestions) {
    const key = question.key;
    const answer = answers[key];

    // Check required
    if (question.required) {
      if (answer === undefined || answer === null || String(answer).trim() === '') {
        errors.push(`Missing required answer for: ${question.label || key}`);
        continue;
      }
    }

    // Skip validation if not provided and not required
    if (answer === undefined || answer === null || String(answer).trim() === '') {
      continue;
    }

    // Number type validation
    if (question.type === 'number') {
      const numVal = Number(answer);
      if (isNaN(numVal)) {
        errors.push(`Answer for '${question.label || key}' must be a valid number.`);
      } else {
        if (question.min !== null && question.min !== undefined && numVal < question.min) {
          errors.push(`Answer for '${question.label || key}' must be at least ${question.min} ${question.unit || ''}`.trim());
        }
        if (question.max !== null && question.max !== undefined && numVal > question.max) {
          errors.push(`Answer for '${question.label || key}' cannot exceed ${question.max} ${question.unit || ''}`.trim());
        }
      }
    }

    // Select type validation
    if (question.type === 'select') {
      const validOptionValues = (question.options || []).map(opt => String(opt.value));
      if (!validOptionValues.includes(String(answer))) {
        errors.push(`Invalid selection '${answer}' for question '${question.label || key}'.`);
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

module.exports = {
  validateLeadSubmission
};

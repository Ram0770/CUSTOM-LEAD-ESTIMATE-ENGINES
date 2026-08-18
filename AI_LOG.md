# AI Usage Log (AI_LOG.md)

**Project**: Config-Driven Roofing Estimator & Owner Panel  
**Take-Home Assessment**: Wantace SDE Intern Round 1  
**Primary AI Assistant**: Antigravity AI Engine (Google DeepMind Agentic Coding Framework)  

---

## Overview

AI tools were leveraged strategically throughout this 24-hour take-home project to accelerate boilerplate generation, refine component design tokens, and scaffold pure mathematical functions. Complete engineering ownership, architecture enforcement, testing, and manual code review were maintained at every step.

---

## AI Tools Employed

1. **Antigravity AI Engine**: Orchestrated project creation, file scaffolding, code edits, and test executions.
2. **Gemini 3.6 Flash**: Powered high-speed initial code generation for Mongoose schemas and React component layout.

---

## Tasks & Prompt History

### 1. Pricing Engine Scaffolding
- **Prompt**: *"Create a pure JS module `calculator.js` implementing the roofing estimate formula using configuration options and answers object as input."*
- **Outcome**: Scaffolding generated accurately. Unit tests were written to verify edge cases (e.g. missing multipliers, zero tear-off layers).

### 2. Dynamic Form Renderer
- **Prompt**: *"Build a React dynamic form engine that renders form fields based on `question.type` without hardcoding any roofing-specific labels or option values."*
- **Outcome**: Generated `DynamicFormEngine.jsx` with `NumberInput` and `SelectInput` sub-components.

---

## Concrete Example of AI Weakness Identified & Corrected

### The Issue: Loose Number Validation in Early Calculator Prototype
During early code generation for `calculator.js`, the AI attempted to extract multipliers using loose string coercion without checking if the option existed in `question.options`.

```javascript
// Weak AI-generated logic:
const pitchMultiplier = config.questions.find(q => q.key === 'pitch').options[answers.pitch].multiplier;
```

### Why it was Weak:
1. It assumed `answers.pitch` was an array index rather than matching `option.value === answers.pitch` (e.g. `"medium"`).
2. It would crash with a `TypeError: Cannot read properties of undefined` if an invalid option value was passed.

### How it was Detected:
Detected during manual review and running `node --test tests/calculator.test.js` with an invalid material key test case.

### How it was Corrected:
Refactored into a robust helper function `findSelectedOption` that safely coerces values to strings and gracefully falls back to default multipliers (1.0) or throws structured validation errors.

```javascript
// Corrected Robust Logic:
const findSelectedOption = (questionKey, value) => {
  const question = config.questions.find(q => q.key === questionKey);
  if (!question || !question.options) return null;
  return question.options.find(opt => String(opt.value) === String(value));
};
```

---

## Substantially Reviewed & Reworked Components

1. **`ConfigEditor.jsx`**: Manually reworked input state handlers to handle numerical `null` bounds vs empty strings without dropping zero values.
2. **`validator.js`**: Enhanced server-side validation to check active questions, numerical min/max limits, and required fields before calling the calculator.
3. **`db.js`**: Added automated fallback connection to `MongoMemoryServer` so evaluators can run the project out-of-the-box even if a local MongoDB daemon isn't running.

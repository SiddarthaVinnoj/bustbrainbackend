function evaluateCondition(condition, answersSoFar) {
  const { questionKey, operator, value } = condition;
  const actual = answersSoFar ? answersSoFar[questionKey] : undefined;

  if (operator === 'equals') return actual === value;
  if (operator === 'notEquals') return actual !== value;
  if (operator === 'contains') {
    if (actual == null) return false;
    if (Array.isArray(actual)) return actual.includes(value);
    if (typeof actual === 'string') return actual.includes(String(value));
    return false;
  }
  return false;
}

function shouldShowQuestion(rules, answersSoFar) {
  if (!rules || !rules.conditions || rules.conditions.length === 0) return true;
  const results = rules.conditions.map(c => {
    try {
      return evaluateCondition(c, answersSoFar);
    } catch (e) {
      return false;
    }
  });
  if (rules.logic === 'OR') return results.some(Boolean);
  return results.every(Boolean);
}

module.exports = { shouldShowQuestion };

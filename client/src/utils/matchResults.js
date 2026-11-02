export const pickAccuracy = history => history.length
  ? Math.round(history.filter(pick => pick.isCorrect).length / history.length * 100)
  : null;

export interface Chapter {
  id: string;
  title: string;
  weightage: number; // 1-10
  confidence: number; // 1-5
  time: number; // hours
  priorityScore?: number;
}

/**
 * Calculates the priority score of a chapter.
 * Formula: Weightage / (Confidence * Time)
 */
export const calculatePriority = (
  weightage: number,
  confidence: number,
  time: number,
): number => {
  // Prevent division by zero
  const safeConfidence = Math.max(0.1, confidence);
  const safeTime = Math.max(0.1, time);

  return weightage / (safeConfidence * safeTime);
};

/**
 * Sorts an array of chapters by their priority score in descending order.
 */
export const sortChaptersByPriority = (chapters: Chapter[]): Chapter[] => {
  return [...chapters].sort(
    (a, b) => (b.priorityScore || 0) - (a.priorityScore || 0),
  );
};

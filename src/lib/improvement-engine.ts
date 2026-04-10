export function getWeaknessFeedback(subject: string, accuracy: number) {
  if (accuracy < 50) {
    return `You Are Weak in ${subject}, practice more to get better.`;
  }
  return null;
}

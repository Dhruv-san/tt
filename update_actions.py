import os

filepath = "src/lib/actions/test-actions.ts"
with open(filepath, "r") as f:
    content = f.read()

search_text = """      await tx.user.update({
        where: { id: userId },
        data: {
          cumulativeScore: {
            increment: score,
          },
        },
      });

      return attempt;"""

replace_text = """      await tx.user.update({
        where: { id: userId },
        data: {
          cumulativeScore: {
            increment: score,
          },
        },
      });

      // Persistence of Academic Weaknesses Detected in this Attempt
      const subjectScores: Record<string, { correct: number; total: number }> = {};
      questionResults.forEach((qr: any) => {
        if (qr.subject && qr.subject !== "General" && qr.subject !== "GENERAL") {
          if (!subjectScores[qr.subject]) subjectScores[qr.subject] = { correct: 0, total: 0 };
          subjectScores[qr.subject].total += 1;
          if (qr.isCorrect) subjectScores[qr.subject].correct += 1;
        }
      });

      for (const [subject, stats] of Object.entries(subjectScores)) {
        const accuracy = (stats.correct / stats.total) * 100;
        if (accuracy < 50 && stats.total >= 3) {
          await tx.weakness.upsert({
            where: { userId_topic: { userId, topic: subject } },
            update: { lastDetectedAt: new Date(), priority: "HIGH" },
            create: { userId, topic: subject, priority: "HIGH" },
          });
        }
      }

      return attempt;"""

if search_text in content:
    new_content = content.replace(search_text, replace_text)
    with open(filepath, "w") as f:
        f.write(new_content)
    print("Successfully updated test-actions.ts")
else:
    print("Could not find search text in test-actions.ts")

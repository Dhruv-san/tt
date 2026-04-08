import os

filepath = "src/app/dashboard/page.tsx"
with open(filepath, "r") as f:
    content = f.read()

# 1. Update data logic to include derived weaknesses
old_logic = """  const subjectPerformances = Object.entries(subjectStats)
    .map(([subject, stats]) => ({
      subject,
      accuracy: stats.total > 0 ? (stats.correct / stats.total) * 100 : 0,
      attempts: stats.attempts.size,
    }))
    .sort((a, b) => a.accuracy - b.accuracy);"""

new_logic = """  const subjectPerformances = Object.entries(subjectStats)
    .map(([subject, stats]) => ({
      subject,
      accuracy: stats.total > 0 ? (stats.correct / stats.total) * 100 : 0,
      attempts: stats.attempts.size,
    }))
    .sort((a, b) => a.accuracy - b.accuracy);

  const derivedWeaknesses = subjectPerformances
    .filter(p => p.accuracy < 50)
    .slice(0, 5)
    .map(p => ({
      id: `derived-${p.subject}`,
      topic: p.subject,
      priority: "AUTO",
      lastDetectedAt: new Date().toISOString()
    }));

  const displayWeaknesses = user.weaknesses && user.weaknesses.length > 0
    ? user.weaknesses
    : derivedWeaknesses;

  const recommendedTopic = displayWeaknesses && displayWeaknesses.length > 0
    ? displayWeaknesses[0].topic
    : "General Awareness";"""

content = content.replace(old_logic, new_logic)

# 2. Update the variable used in the UI
content = content.replace("user.weaknesses && user.weaknesses.length > 0", "displayWeaknesses && displayWeaknesses.length > 0")
content = content.replace("user.weaknesses.map", "displayWeaknesses.map")

# 3. Update the UI to handle long names with line-clamp instead of truncate
content = content.replace('uppercase tracking-tight truncate">{w.topic}</p>', 'uppercase tracking-tight line-clamp-2 min-h-[2.5rem]">{w.topic}</p>')

with open(filepath, "w") as f:
    f.write(content)
print("Successfully updated dashboard logic and UI")

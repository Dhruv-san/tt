import sys

filepath = "src/lib/actions/test-actions.ts"
with open(filepath, "r") as f:
    lines = f.readlines()

new_lines = []
in_transaction = False
inserted = False

for i, line in enumerate(lines):
    new_lines.append(line)

    # Locate where questionAttemptData is created and insert weakness logic after tx.user.update
    if "await tx.user.update({" in line and not inserted:
        # Find the end of tx.user.update block
        j = i + 1
        brace_count = 1
        while j < len(lines) and brace_count > 0:
            if "{" in lines[j]: brace_count += lines[j].count("{")
            if "}" in lines[j]: brace_count -= lines[j].count("}")
            j += 1

        # Insert weakness detection logic
        weakness_logic = [
            "\n",
            "      // Analyze for Weaknesses per subject\n",
            "      const subjectScores: Record<string, { correct: number, total: number }> = {};\n",
            "      questionResults.forEach(qr => {\n",
            "        if (qr.subject && qr.subject !== 'General' && qr.subject !== 'GENERAL') {\n",
            "          if (!subjectScores[qr.subject]) subjectScores[qr.subject] = { correct: 0, total: 0 };\n",
            "          subjectScores[qr.subject].total += 1;\n",
            "          if (qr.isCorrect) subjectScores[qr.subject].correct += 1;\n",
            "        }\n",
            "      });\n",
            "\n",
            "      for (const [subject, stats] of Object.entries(subjectScores)) {\n",
            "        const accuracy = (stats.correct / stats.total) * 100;\n",
            "        if (accuracy < 50) {\n",
            "          await tx.weakness.upsert({\n",
            "            where: { userId_topic: { userId, topic: subject } },\n",
            "            update: { lastDetectedAt: new Date(), priority: 'HIGH' },\n",
            "            create: { userId, topic: subject, priority: 'HIGH' }\n",
            "          });\n",
            "        }\n",
            "      }\n"
        ]

        # We'll actually insert it after the loop that appends the transaction lines
        # But wait, let's just use the current index logic safely.
        # Actually, let's just rewrite the transaction block carefully.
        pass

# Let's use a simpler approach with search and replace for the specific block.

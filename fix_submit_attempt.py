import os

filepath = "src/lib/actions/test-actions.ts"
with open(filepath, "r") as f:
    lines = f.readlines()

for i in range(len(lines)):
    if "      return {" in lines[i] and "questionId: q.id," in lines[i+1]:
        # We are inside the test.questions.map
        # Check lines below for subject
        for j in range(i+1, i+10):
            if "subject: q.subject || null," in lines[j]:
                lines[j] = lines[j].replace("q.subject || null", "q.subject || test.subject || null")
                break

with open(filepath, "w") as f:
    f.writelines(lines)
print("Updated submitAttempt to include test.subject fallback")

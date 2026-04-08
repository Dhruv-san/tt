import os

filepath = "src/app/dashboard/page.tsx"
with open(filepath, "r") as f:
    content = f.read()

bad_line = "const displayWeaknesses = displayWeaknesses && displayWeaknesses.length > 0"
good_line = "const displayWeaknesses = user.weaknesses && user.weaknesses.length > 0"

if bad_line in content:
    content = content.replace(bad_line, good_line)
    with open(filepath, "w") as f:
        f.write(content)
    print("Fixed logic error in dashboard")
else:
    print("Bad line not found")

import os

filepath = "src/lib/actions/test-actions.ts"
with open(filepath, "r") as f:
    content = f.read()

old_code = """        subject: q.subject || null,"""
new_code = """        subject: q.subject || test.subject || null,"""

if old_code in content:
    content = content.replace(old_code, new_code)
    with open(filepath, "w") as f:
        f.write(content)
    print("Added test subject fallback to question results")
else:
    print("Target line not found in test-actions.ts")

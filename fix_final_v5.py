with open("src/lib/actions/test-actions.ts", "r") as f:
    content = f.read()
content = content.replace("\\\\\\", "\\\\")
with open("src/lib/actions/test-actions.ts", "w") as f:
    f.write(content)

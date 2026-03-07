with open("src/lib/actions/test-actions.ts", "rb") as f:
    content = f.read()

search = b"${isTikzEnv ? tikzCode : `\\\\begin{tikzpicture}\\n${tikzCode}\\n\\\\end{tikzpicture}`}"
# Let us be careful with the exact bytes
# ${isTikzEnv ? tikzCode : `\\begin{tikzpicture}\n${tikzCode}\n\\end{tikzpicture}`}

# Wait, the bytes in file might have single backslash
# Let us look at what we actually have

import os
os.system("grep -a \"isTikzEnv\" src/lib/actions/test-actions.ts > check.txt")
with open("check.txt", "rb") as f:
    print(f.read())

import re

# Fix Test Actions
with open("src/lib/actions/test-actions.ts", "r") as f:
    content = f.read()

# Fix detected single backslashes in the code
content = content.replace(r"\usepackage{", r"\\usepackage{")
content = content.replace(r"\usetikzlibrary{", r"\\usetikzlibrary{")
content = content.replace(r"\pgfplotsset{", r"\\pgfplotsset{")
content = content.replace(r"\begin{document}", r"\\begin{document}")
content = content.replace(r"\end{document}", r"\\end{document}")
content = content.replace(r"\begin{tikzpicture}", r"\\begin{tikzpicture}")
content = content.replace(r"\end{tikzpicture}", r"\\end{tikzpicture}")

with open("src/lib/actions/test-actions.ts", "w") as f:
    f.write(content)

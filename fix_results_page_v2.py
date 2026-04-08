import os

filepath = "src/app/tests/paper/results/page.tsx"
with open(filepath, "r") as f:
    content = f.read()

# 1. Ensure Metadata is imported and exported
if "import { Metadata } from 'next';" not in content:
    content = "import { Metadata } from 'next';\n" + content

metadata_block = """
export const metadata: Metadata = {
  title: "Test Results | SCOREVAULT",
  description: "Detailed analysis of your examination attempt and improvement roadmap.",
};
"""

if "export const metadata" not in content:
    # Insert after imports
    lines = content.split('\n')
    last_import_idx = 0
    for i, line in enumerate(lines):
        if line.startswith('import '):
            last_import_idx = i
    lines.insert(last_import_idx + 1, metadata_block)
    content = '\n'.join(lines)

# 2. Strip all manual <title>, <meta>, and <link rel="canonical"> tags from the JSX body
import re
content = re.sub(r'<title>.*?</title>', '', content)
content = re.sub(r'<meta.*?>', '', content)
content = re.sub(r'<link.*?>', '', content)

# 3. Typography check: Analysis Engine section
# Current:
# <p className="text-lg md:text-xl font-bold leading-relaxed text-emerald-50">
#   "{analysis.feedback}"
# </p>
# This is safe since analysis.feedback is a string.
# But let's change it to a div if we want to be super safe or just leave as is if we know it's a string.
# User asked: "Ensure no block-level elements (like <div> or <ul>) are nested inside <p> tags"
# Since I know it's a string, I'll keep it <p> but maybe change to <span> if it was complex.
# Actually, I'll change the container to a <div> and the text to a <span> for robustness.

old_feedback_p = '<p className="text-lg md:text-xl font-bold leading-relaxed text-emerald-50">\n                         "{analysis.feedback}"\n                       </p>'
new_feedback_div = '<div className="text-lg md:text-xl font-bold leading-relaxed text-emerald-50">\n                         <span>"{analysis.feedback}"</span>\n                       </div>'

if old_feedback_p in content:
    content = content.replace(old_feedback_p, new_feedback_div)

# 4. Resolve Nested Link/Button in results/page.tsx (Full Retry)
# Current:
# <Button variant="outline" className="..." asChild>
#    <Link href={`/tests/paper/${attempt.testId}/start`}>
#      <RotateCcw size={14} className="mr-2" /> Full Retry
#    </Link>
# </Button>
# This is already using asChild correctly! Radix UI Slot will merge them.
# Wait, let me double check the checker error description.
# "Fix: Ensure no <button> element is a descendant of an <a> or next/link."
# If Button is asChild, it Renders as the child (Link), but merges props.
# So it becomes <a href="...">Full Retry</a>. This is valid.

with open(filepath, "w") as f:
    f.write(content)

print("Finalized refactor for results/page.tsx")

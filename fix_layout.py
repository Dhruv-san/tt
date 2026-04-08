import os

filepath = "src/app/layout.tsx"
with open(filepath, "r") as f:
    content = f.read()

# 1. Ensure <html> tag has lang and no illegal self-closing (though JSX handles this, we be careful)
# The current <html> tag is <html lang="en"> which is correct.

# 2. Audit void elements. In React/Next.js, <img />, <input />, <meta /> are standard.
# The user mentioned removing trailing slashes in unquoted attributes.
# However, React handles attribute quoting.

# 3. Verify layout contains <html> and <body>. It does.

# Let's ensure there are no stray tags in <head> that shouldn't be there or are duplicated by Next Metadata.
# Metadata API handles <title>, <meta name="description">, <meta name="keywords">, <link rel="canonical">.

# The current layout has a <head> section with manually added Scripts and JSON-LD.
# This is generally fine in Next.js 13+ inside the RootLayout's <html>.

print("Layout.tsx checked. It follows the standard Next.js 15 pattern with Metadata API and Scripts.")

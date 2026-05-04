with open('src/lib/auth-options.ts', 'r') as f:
    content = f.read()

search_text = """        try {
          const user = await db.user.findUnique({
            where: { email: credentials.email }
          });

          if (!user || !user.password) {
            throw new Error("Invalid credentials");
          }"""

replace_text = """        try {
          console.log("Attempting login for:", credentials.email);
          const user = await db.user.findUnique({
            where: { email: credentials.email }
          });

          if (!user) {
            console.log("User not found:", credentials.email);
            throw new Error("Invalid credentials");
          }

          if (!user.password) {
            console.log("User has no password (maybe OAuth only):", credentials.email);
            throw new Error("Please log in with your social account.");
          }"""

new_content = content.replace(search_text, replace_text)
with open('src/lib/auth-options.ts', 'w') as f:
    f.write(new_content)

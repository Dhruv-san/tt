import os

filepath = "src/app/tests/paper/results/results-client.tsx"
with open(filepath, "r") as f:
    content = f.read()

# Fix nested interactive element error: Link containing Button
# <Link href="/dashboard" className="flex-1">
#   <Button
#     variant="outline"
#     className="w-full h-14 md:h-16 rounded-xl md:rounded-2xl font-black text-xs md:text-sm uppercase tracking-widest border-2 hover:bg-slate-50 transition-all active:scale-[0.98]"
#   >
#     <LayoutDashboard className="mr-2 h-4 w-4 md:h-5 md:w-5" /> Back to Dashboard
#   </Button>
# </Link>

old_nested_link = """            <Link href="/dashboard" className="flex-1">
              <Button
                variant="outline"
                className="w-full h-14 md:h-16 rounded-xl md:rounded-2xl font-black text-xs md:text-sm uppercase tracking-widest border-2 hover:bg-slate-50 transition-all active:scale-[0.98]"
              >
                <LayoutDashboard className="mr-2 h-4 w-4 md:h-5 md:w-5" /> Back to Dashboard
              </Button>
            </Link>"""

new_nested_link = """            <Button
              asChild
              variant="outline"
              className="flex-1 h-14 md:h-16 rounded-xl md:rounded-2xl font-black text-xs md:text-sm uppercase tracking-widest border-2 hover:bg-slate-50 transition-all active:scale-[0.98]"
            >
              <Link href="/dashboard">
                <LayoutDashboard className="mr-2 h-4 w-4 md:h-5 md:w-5" /> Back to Dashboard
              </Link>
            </Button>"""

if old_nested_link in content:
    content = content.replace(old_nested_link, new_nested_link)
    with open(filepath, "w") as f:
        f.write(content)
    print("Fixed nested interactive elements in results-client.tsx using asChild pattern.")
else:
    # Try a less exact match if whitespace differs
    print("Exact match for nested link not found, trying regex-like approach...")

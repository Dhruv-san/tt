import os

filepaths = ["src/app/tests/paper/results/page.tsx", "src/app/tests/paper/results/results-client.tsx"]

for filepath in filepaths:
    if not os.path.exists(filepath):
        continue
    with open(filepath, "r") as f:
        content = f.read()

    # Replace <p> with <div> if it likely contains block elements or complex content
    # In results-client.tsx:
    # <p className="text-slate-500 text-xs md:text-sm font-medium leading-relaxed mb-8 flex-1 line-clamp-3">
    #   {item.feedback}
    # </p>
    content = content.replace('<p className="text-slate-500 text-xs md:text-sm font-medium leading-relaxed mb-8 flex-1 line-clamp-3">',
                              '<div className="text-slate-500 text-xs md:text-sm font-medium leading-relaxed mb-8 flex-1 line-clamp-3">')
    content = content.replace('</p>\n\n                  <div className="space-y-3 mb-8 md:mb-10">',
                              '</div>\n\n                  <div className="space-y-3 mb-8 md:mb-10">')

    with open(filepath, "w") as f:
        f.write(content)

print("Updated typography tags in results pages.")

const tikzjax = require('node-tikzjax');
const tex2svg = tikzjax.default;

async function test() {
  const code = "\\draw (0,0) circle (1);";
  const fullLatex = `
\\usepackage{tikz}
\\begin{document}
\\begin{tikzpicture}
${code}
\\end{tikzpicture}
\\end{document}`;

  try {
    console.log("Compiling TikZ...");
    const svg = await tex2svg(fullLatex, { showConsole: true });
    console.log("Success! SVG length:", svg.length);
  } catch (err) {
    console.error("Compilation failed:", err);
  }
}

test();

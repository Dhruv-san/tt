async function compileTikZ(tikzCode: string) {
  if (!tikzCode || !tikzCode.trim()) return null;

  const isTikzEnv = tikzCode.includes("\\begin{tikzpicture}") || tikzCode.includes("\\begin{circuitikz}");

  const fullLatex = `
\\documentclass[margin=5pt]{standalone}
\\usepackage[utf8]{inputenc}
\\usepackage{tikz}
\\usepackage{chemfig}
\\usepackage{circuitikz}
\\usepackage{pgfplots}
\\usepackage{amsmath}
\\usepackage{amssymb}
\\usetikzlibrary{arrows.meta,calc,positioning,shapes.geometric,decorations.pathmorphing}
\\pgfplotsset{compat=1.18}
\\begin{document}
${isTikzEnv ? tikzCode : `\\\\begin{tikzpicture}\n${tikzCode}\n\\\\end{tikzpicture}`}
\\end{document}`;

  try {
    const svg = await tex2svg(fullLatex, {
      tikzLibraries: 'arrows.meta,calc,positioning,shapes.geometric,decorations.pathmorphing',
      embedFontCss: false,
    });
    return svg;
  } catch (err) {
    console.error('TikZ compile error:', err);
    return null;
  }
}

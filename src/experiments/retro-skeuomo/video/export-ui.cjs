const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const ts = require("typescript");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const { compile } = require("@tailwindcss/node");
const { Scanner } = require("@tailwindcss/oxide");

const experiment = path.resolve(__dirname, "..");
for (const extension of [".tsx", ".ts"]) {
    Module._extensions[extension] = (module, filename) => {
        const source = fs.readFileSync(filename, "utf8");
        const options = { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS };
        module._compile(ts.transpileModule(source, { compilerOptions: options }).outputText, filename);
    };
}

async function exportPlayer() {
    const Player = require("../RetroSkeuomo.tsx").default;
    const { Controls } = require("../components/Controls.tsx");
    const { tracks } = require("../tracks.ts");
    const render = (Component, props) => renderToStaticMarkup(React.createElement(Component, props));
    const player = render(Player).split("<audio")[0]
        .replace(/<link\b[^>]*\/>/g, "")
        .replace(/\s*\n\s*/g, " ")
        .replace(tracks[0].artwork, "assets/sawadika.jpg")
        .replace(/<time([^>]*)>[^<]*<\/time>/, "<time$1>20:10</time>") + "</div></div>";
    const pause = render(Controls, { playing: true }).match(/<button[^>]*aria-label="Pause"[^>]*>([\s\S]*?)<\/button>/)[1];
    const index = path.join(__dirname, "index.html");
    const template = fs.readFileSync(index, "utf8");
    fs.writeFileSync(index, template
        .replace(/(<!-- player -->)[\s\S]*?(<!-- end player -->)/, (_, start, end) => `${start}\n${player}\n${end}`)
        .replace(/(<template id="pause-glyph">)[\s\S]*?(<\/template>)/, (_, start, end) => start + pause + end));

    const scanner = new Scanner({ sources: [] });
    const files = ["RetroSkeuomo.tsx", "components/Controls.tsx", "components/Display.tsx", "components/Speaker.tsx"];
    const candidates = files.flatMap(file => scanner.scanFiles([{
        content: fs.readFileSync(path.join(experiment, file), "utf8"), extension: "tsx",
    }]));
    const css = await compile('@import "tailwindcss" source(none);', {
        base: path.resolve(experiment, "../../.."), onDependency() {},
    });
    fs.writeFileSync(path.join(__dirname, "assets/product.css"),
        css.build([...new Set(candidates)].filter(candidate => !candidate.includes("transition") && !candidate.startsWith("duration-")))
            .replace(/(--font-sans):[^;]+;/, "$1: system-ui, sans-serif;")
            .replace(/(--font-mono):[^;]+;/, "$1: ui-monospace, monospace;"));
}

exportPlayer().catch(error => { console.error(error); process.exitCode = 1; });

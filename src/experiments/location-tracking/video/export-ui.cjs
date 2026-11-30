const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const ts = require("typescript");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const { compile } = require("@tailwindcss/node");
const { Scanner } = require("@tailwindcss/oxide");

const folder = path.resolve(__dirname, "..");
const assets = path.join(__dirname, "assets");

for (const extension of [".ts", ".tsx"]) {
    Module._extensions[extension] = (module, filename) => {
        const options = { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS };
        let source = fs.readFileSync(filename, "utf8");
        if (filename === path.join(folder, "LocationTracking.tsx")) {
            for (const key of ["stage", "point", "message"]) {
                source = source.replace(new RegExp(`(const \\[${key},[^\\]]+\\] = useState(?:<[^;]*?>)?\\()[^;]*?\\);(?=\\n)`),
                    `$1globalThis.__locationShot.${key});`);
            }
            source = source.replace("} | null>(null);", "} | null>(globalThis.__locationShot.sent);");
        }
        module._compile(ts.transpileModule(source, { compilerOptions: options }).outputText, filename);
    };
}

const LocationTracking = require("../LocationTracking.tsx").default;
const { CENTER } = require("../location.ts");
const pin = { x: 210, y: 245 };
const message = "Meet me here.";
const shots = {
    idle: {},
    menu: { stage: "menu" },
    locate: { stage: "location" },
    picker: { stage: "picker" },
    preview: { stage: "preview", point: pin },
    sent: { sent: { mode: "pin", point: pin, until: "", message } },
};

async function main() {
    fs.mkdirSync(assets, { recursive: true });
    const markup = Object.entries(shots).map(([name, state], index) => {
        const shot = { stage: "idle", point: CENTER, message: "", sent: null, ...state };
        globalThis.__locationShot = shot;
        const html = renderToStaticMarkup(React.createElement(LocationTracking), { identifierPrefix: `shot-${index}-` });
        const plate = html
            .replace(/(<div[^>]* style=")opacity:0/g, "$1opacity:1")
            .replace(/<text /g, "<text data-layout-ignore ");
        return `<section class="plate" id="${name}"><div class="product">${plate}</div></section>`;
    }).join("\n");
    const index = path.join(__dirname, "index.html");
    const template = fs.readFileSync(index, "utf8");
    fs.writeFileSync(index, template.replace(/(<!-- product plates -->)[\s\S]*?(<!-- end product plates -->)/,
        (_, start, end) => `${start}\n${markup}\n    ${end}`));
    const base = path.resolve(folder, "../../..");
    const css = await compile('@import "tailwindcss" source(none);', { base, onDependency() {} });
    const scanner = new Scanner({ sources: [] });
    const candidates = fs.readdirSync(folder).filter(file => /\.tsx?$/.test(file))
        .flatMap(file => scanner.scanFiles([{ content: fs.readFileSync(path.join(folder, file), "utf8"), extension: "tsx" }]));
    fs.writeFileSync(path.join(assets, "product.css"), css.build([...new Set(candidates)].filter(candidate => !candidate.startsWith("transition")))
        .replace(/(--font-sans):[^;]+;/, "$1: system-ui, sans-serif;")
        .replace(/(--font-mono):[^;]+;/, "$1: ui-monospace, monospace;"));
}

main().catch(error => {
    console.error(error);
    process.exitCode = 1;
});

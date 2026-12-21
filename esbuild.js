const { build } = require("esbuild");
const fs = require("node:fs");
const path = require("node:path");

const jsdomPatch = {
  name: "jsdom-patch",
  setup(build) {
    build.onLoad({ filter: /XMLHttpRequest-impl\.js$/ }, async (args) => {
      let contents = await fs.promises.readFile(args.path, "utf8");
      contents = contents.replace(
        'const syncWorkerFile = require.resolve("./xhr-sync-worker.js");',
        `const syncWorkerFile = "${require.resolve("jsdom/lib/jsdom/living/xhr/xhr-sync-worker.js")}";`.replaceAll(
          "\\",
          process.platform === "win32" ? "\\\\" : "\\",
        ),
      );
      return { contents, loader: "js" };
    });
  },
};

build({
  entryPoints: ["./src/index.ts"],
  outfile: "bundle/index.js",
  format: "cjs",
  bundle: true,
  platform: "node",
  plugins: [jsdomPatch],
});

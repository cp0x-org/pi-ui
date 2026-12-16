import {readFileSync} from "node:fs";
import {fileURLToPath} from "node:url";

// Paths are relative to the built dist/vite.js. They go through a variable on purpose: a string literal inside
// `new URL(..., import.meta.url)` would be turned into a bundled asset by Vite when the package itself is built.
const FILES: readonly (readonly [string, string])[] = [
  ["LICENSE", "../LICENSE"],
  ["NOTICE", "../NOTICE"],
  ["OFL.txt", "./OFL.txt"],
];

type EmitContext = {emitFile(file: {type: "asset"; fileName: string; source: string | Uint8Array}): unknown};

function read(path: string): Buffer {
  return readFileSync(fileURLToPath(new URL(path, import.meta.url)));
}

// Emits the licence files of pi-ui into every build of an interface that uses the package.
export function piUiLicenses() {
  return {
    name: "cp0x-pi-ui-licenses",
    apply: "build" as const,
    generateBundle(this: EmitContext) {
      for (const [name, path] of FILES) {
        this.emitFile({type: "asset", fileName: `licenses/pi-ui/${name}`, source: read(path)});
      }
    },
  };
}

// Contract (read, do not change): every theme key that the Berry-based interfaces read outside their theme folder
// (collected from those interfaces) exists in createPiTheme().
import {describe, expect, it} from "vitest";
import {createPiTheme} from "../../src/mui";
import keys from "./berry-keys.json";

const theme = createPiTheme() as unknown as Record<string, unknown>;
const get = (path: string) => path.split(".").reduce<unknown>((o, k) => (o == null ? undefined : (o as Record<string, unknown>)[k]), theme);

describe("Berry theme keys", () => {
  it.each(keys as string[])("%s is defined", (path) => {
    expect(get(path)).toBeDefined();
  });
});

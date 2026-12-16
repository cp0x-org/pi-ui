import {describe, expect, it} from "vitest";
import {amountFontSize} from "../../src/index";

describe("amountFontSize", () => {
  it("shrinks the receive amount with its length", () => {
    expect(amountFontSize("0.07841")).toEqual({size: 25, tracking: -0.8});
    expect(amountFontSize("1234567.891234")).toEqual({size: 21, tracking: -0.7});
    expect(amountFontSize("98765432101.123456")).toEqual({size: 18, tracking: -0.6});
  });
});

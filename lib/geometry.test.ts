import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { sectionPolygon } from "./cross-section";
import { createDecemberDemo } from "./demos";
import { resolveSolid } from "./resolve-solid";
import { internalDivision, midpoint, vec } from "./vec3";

describe("internalDivision", () => {
  it("splits AB in the ratio 2:5", () => {
    const a = vec(0, 0, 0);
    const b = vec(7, 0, 0);
    const p = internalDivision(a, b, 2, 5);
    assert.deepEqual(p, { x: 2, y: 0, z: 0 });
  });

  it("midpoint is 1:1 internal division", () => {
    const a = vec(0, 0, 0);
    const b = vec(4, 6, 8);
    assert.deepEqual(midpoint(a, b), internalDivision(a, b, 1, 1));
    assert.deepEqual(midpoint(a, b), { x: 2, y: 3, z: 4 });
  });
});

describe("december demo section", () => {
  it("creates a polygonal cross-section through MBD", () => {
    const doc = createDecemberDemo();
    const resolved = resolveSolid(doc);
    const section = sectionPolygon(
      resolved.vertices,
      resolved.edges,
      resolved.vertices.M,
      resolved.vertices.B,
      resolved.vertices.D,
      resolved.vertices,
    );
    assert.ok(section);
    assert.ok(section.points3.length >= 3);
  });
});

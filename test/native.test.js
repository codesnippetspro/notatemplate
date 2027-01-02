import test from "node:test";
import assert from "node:assert/strict";
import { transformSync } from "esbuild";
import { nativeScreen } from "../src/engine/native.js";
import { SCREENS, BLOCKS, SAMPLES } from "../src/engine/screens.js";
const check = (r, what) => { assert.ok(!r.error, r.error); assert.doesNotThrow(() => transformSync(r.code, { loader: "tsx", jsx: "automatic" }), what); const has = new Set([...r.code.matchAll(/function (\w+)/g)].map((m) => m[1])), from = new Set(r.code.match(/import \{ ([^}]+) \} from "react-native"/)[1].split(", ").concat("SafeAreaProvider", "SafeAreaView")); for (const [, t] of r.code.matchAll(/<([A-Z]\w+)[\s/>]/g)) if (!/^(Record|T)$/.test(t)) assert.ok(has.has(t) || from.has(t), `${what}: ${t} isn't there`); assert.ok(!/undefined=|=\{null\}/.test(r.code), what); };
test("every ready screen becomes an app screen that holds together", () => { for (const [i, s] of SCREENS.entries()) check(nativeScreen({ screen: s.id, brief: "A bakery", seed: String(i) }), s.id); });
test("so does every block, with somebody's own words in it", () => { check(nativeScreen({ blocks: Object.keys(BLOCKS).map((k) => ({ block: k, ...SAMPLES[k] })), brief: "A bakery" }), "all"); check(nativeScreen({ blocks: [{ block: "heading", text: 'Say "hi" to <b>{us}</b> & \\ friends' }, { block: "list", items: [["a", null, 3], "b"] }] }), "odd words"); });

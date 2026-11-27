/* eslint-disable @typescript-eslint/no-explicit-any */
interface WasmExports {
  memory: WebAssembly.Memory;
  parse(ret: number, ptr: number, len: number, a: number, b: number): void;
  parseLossless(ret: number, ptr: number, len: number, a: number, b: number): void;
  __wbindgen_add_to_stack_pointer(n: number): number;
  __wbindgen_export(size: number, align: number): number;
  __wbindgen_export2(ptr: number, oldSize: number, newSize: number, align: number): number;
}

let wasm: WasmExports | undefined;
let heap: any[] = Array(1024).fill(undefined);
heap.push(undefined, null, true, false);
let heapNext = heap.length;
let view: DataView | null = null;
let bytes: Uint8Array | null = null;
let vecLen = 0;
const encoder = new TextEncoder();
let decoder = new TextDecoder("utf-8", { ignoreBOM: true, fatal: true });
let decoded = 0;

function addHeap(v: any) {
  if (heapNext === heap.length) heap.push(heap.length + 1);
  const i = heapNext;
  heapNext = heap[i];
  heap[i] = v;
  return i;
}
function takeHeap(i: number) {
  const v = heap[i];
  if (i >= 1028) { heap[i] = heapNext; heapNext = i; }
  return v;
}
const dv = () => (view === null || (view.buffer as any).detached === true || (view.buffer as any).detached === undefined && view.buffer !== wasm!.memory.buffer ? (view = new DataView(wasm!.memory.buffer)) : view);
const u8 = () => (bytes === null || bytes.byteLength === 0 ? (bytes = new Uint8Array(wasm!.memory.buffer)) : bytes);
function getString(ptr: number, len: number) {
  decoded += len;
  if (decoded >= 0x7ff00000) { decoder = new TextDecoder("utf-8", { ignoreBOM: true, fatal: true }); decoder.decode(); decoded = len; }
  return decoder.decode(u8().subarray(ptr, ptr + len));
}
function passString(s: string, malloc: WasmExports["__wbindgen_export"], realloc: WasmExports["__wbindgen_export2"]) {
  let len = s.length;
  let ptr = malloc(len, 1) >>> 0;
  const mem = u8();
  let i = 0;
  for (; i < len; i++) {
    const c = s.charCodeAt(i);
    if (c > 127) break;
    mem[ptr + i] = c;
  }
  if (i !== len) {
    if (i !== 0) s = s.slice(i);
    ptr = realloc(ptr, len, (len = i + 3 * s.length), 1) >>> 0;
    const view = u8().subarray(ptr + i, ptr + len);
    i += encoder.encodeInto(s, view).written;
    ptr = realloc(ptr, len, i, 1) >>> 0;
  }
  vecLen = i;
  return ptr;
}

function imports() {
  return {
    __proto__: null,
    "./discord_markdown_wasm_bg.js": {
      __proto__: null,
      __wbg_Error_30c8987f7c2ed4e2: (p: number, l: number) => addHeap(Error(getString(p >>> 0, l))),
      __wbg_String_8564e559799eccda: (ret: number, i: number) => {
        const ptr = passString(String(heap[i]), wasm!.__wbindgen_export, wasm!.__wbindgen_export2);
        dv().setInt32(ret + 4, vecLen, true);
        dv().setInt32(ret + 0, ptr, true);
      },
      __wbg___wbindgen_is_string_90b56bc79aad6f6c: (i: number) => typeof heap[i] === "string",
      __wbg___wbindgen_throw_41e9ee4f547fc59a: (p: number, l: number) => { throw Error(getString(p >>> 0, l)); },
      __wbg_new_28744009d011f847: () => addHeap(new Map()),
      __wbg_new_617a8cdb8bb1130e: () => addHeap({}),
      __wbg_new_ee2291f50781bf1d: () => addHeap([]),
      __wbg_set_6ae97e73113c4f0b: (m: number, k: number, v: number) => addHeap(heap[m].set(heap[k], heap[v])),
      __wbg_set_6be42768c690e380: (o: number, k: number, v: number) => { heap[o][takeHeap(k)] = takeHeap(v); },
      __wbg_set_bea140a88be9b277: (a: number, i: number, v: number) => { heap[a][i >>> 0] = takeHeap(v); },
      __wbindgen_generic_0000000000000001: (v: any) => addHeap(v),
      __wbindgen_generic_0000000000000002: (v: any) => addHeap(v),
      __wbindgen_generic_0000000000000003: (p: number, l: number) => addHeap(getString(p >>> 0, l)),
      __wbindgen_generic_0000000000000004: (v: bigint) => addHeap(BigInt.asUintN(64, v)),
      __wbindgen_object_clone_ref: (i: number) => addHeap(heap[i]),
      __wbindgen_object_drop_ref: (i: number) => { takeHeap(i); },
    },
  };
}

function link(instance: WebAssembly.Instance) {
  wasm = instance.exports as unknown as WasmExports;
  view = null;
  bytes = null;
  return wasm;
}

export async function initMarkdownWasm(source: BufferSource | Response | URL | string | Promise<Response>): Promise<void> {
  if (wasm) return;
  const src = await source;
  let instance: WebAssembly.Instance;
  if (typeof src === "string" || src instanceof URL) {
    ({ instance } = await WebAssembly.instantiateStreaming(fetch(src), imports() as any));
  } else if (typeof Response !== "undefined" && src instanceof Response) {
    ({ instance } = await WebAssembly.instantiateStreaming(src, imports() as any));
  } else {
    ({ instance } = (await WebAssembly.instantiate(src as BufferSource, imports() as any)) as unknown as { instance: WebAssembly.Instance });
  }
  link(instance);
}

export const isMarkdownWasmReady = () => wasm !== undefined;

function run(fn: "parse" | "parseLossless", source: string, a?: number | null, b?: number | null): any {
  if (!wasm) throw new Error("@discord/markdown-wasm is not initialised. Await initMarkdownWasm() once before parsing.");
  const ret = wasm.__wbindgen_add_to_stack_pointer(-16);
  try {
    const ptr = passString(source, wasm.__wbindgen_export, wasm.__wbindgen_export2);
    const len = vecLen;
    wasm[fn](ret, ptr, len, a == null ? Number.MAX_SAFE_INTEGER : a >>> 0, b == null ? Number.MAX_SAFE_INTEGER : b >>> 0);
    const ok = dv().getInt32(ret + 0, true);
    const err = dv().getInt32(ret + 4, true);
    if (dv().getInt32(ret + 8, true)) throw takeHeap(err);
    return takeHeap(ok);
  } finally {
    wasm.__wbindgen_add_to_stack_pointer(16);
  }
}

export const parseMarkdown = (source: string, syntax?: number | null, extra?: number | null) => run("parse", source, syntax, extra);
export const parseMarkdownLossless = (source: string, syntax?: number | null, extra?: number | null) => run("parseLossless", source, syntax, extra);

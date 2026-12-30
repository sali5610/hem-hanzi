// Lossless storage envelope used only inside the existing D1 payload column.
// HTTP clients continue to send/receive ordinary save objects. No schema
// migration, no changed save keys, no change to the persisted row byte limit.
export const SAVE_STORED_LIMIT = 1_900_000;
export const SAVE_DECODED_LIMIT = 12_000_000;
const FORMAT = "hanzi-gzip-json-v1";
const encoder = new TextEncoder();
const decoder = new TextDecoder("utf-8", { fatal: true });

export class SaveCapacityError extends Error {}
export function isSaveObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
async function readBounded(stream: ReadableStream<Uint8Array>, limit: number): Promise<Uint8Array> {
  const reader = stream.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    for (;;) {
      const {done, value} = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > limit) {
        await reader.cancel().catch(() => {});
        throw new SaveCapacityError("Save exceeds byte limit");
      }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  if (chunks.length === 1) return chunks[0];
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
  return bytes;
}
export async function readSaveRequest(request: Request, limit = SAVE_DECODED_LIMIT + 4096): Promise<unknown> {
  if (!request.body) throw new Error("Missing request body");
  // Allow the existing request envelope in addition to the uncompressed save.
  return JSON.parse(decoder.decode(await readBounded(request.body, limit)));
}
function encodeBase64(bytes: Uint8Array): string {
  const native = (bytes as Uint8Array & {toBase64?: () => string}).toBase64;
  if (typeof native === "function") return native.call(bytes);
  let binary = "";
  // Avoid overflowing the stack on large saves.
  for (let i = 0; i < bytes.length; i += 8192)
    binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(binary);
}
function decodeBase64(value: string): Uint8Array {
  const native = (Uint8Array as typeof Uint8Array & {fromBase64?: (s: string) => Uint8Array}).fromBase64;
  if (typeof native === "function") return native.call(Uint8Array, value);
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < bytes.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}
export async function encodeSavePayload(data: Record<string, unknown>): Promise<string> {
  if (!isSaveObject(data)) throw new Error("Invalid save object");
  const raw = JSON.stringify(data);
  // Every UTF-16 code unit uses at most three UTF-8 bytes. Avoid allocating
  // and encoding a second full copy when this conservative bound already fits.
  if (raw.length * 3 <= SAVE_STORED_LIMIT) return raw;
  if (raw.length > SAVE_DECODED_LIMIT) throw new SaveCapacityError("Save exceeds decoded byte limit");
  const bytes = encoder.encode(raw);
  if (bytes.byteLength > SAVE_DECODED_LIMIT) throw new SaveCapacityError("Save exceeds decoded byte limit");
  // Retain legacy JSON whenever it already fits. Only oversized rows use
  // compression; clients and small existing rows keep their old contract.
  if (bytes.byteLength <= SAVE_STORED_LIMIT) return raw;
  const compressed = await readBounded(
    new Response(bytes.buffer as ArrayBuffer).body!.pipeThrough(new CompressionStream("gzip")),
    SAVE_STORED_LIMIT
  );
  // An array distinguishes storage envelopes from every valid legacy save
  // object; never accept an envelope from a client as a save object.
  const envelope = JSON.stringify([FORMAT, bytes.byteLength, encodeBase64(compressed)]);
  // The envelope contains only ASCII (format, integer and base64).
  if (envelope.length > SAVE_STORED_LIMIT)
    throw new SaveCapacityError("Compressed save exceeds stored byte limit");
  return envelope;
}
// Return validated JSON bytes alongside the decoded object, so read-only
// responses can reuse the exact text rather than serialize a large save twice.
export async function decodeSavePayloadWithJson(payload: string): Promise<{data: Record<string, unknown>, json: string}> {
  if (payload.length > SAVE_STORED_LIMIT || (payload.length * 3 > SAVE_STORED_LIMIT && encoder.encode(payload).byteLength > SAVE_STORED_LIMIT))
    throw new SaveCapacityError("Stored save exceeds byte limit");
  const stored: unknown = JSON.parse(payload);
  if (isSaveObject(stored)) return {data: stored, json: payload};
  if (!Array.isArray(stored) || stored.length !== 3 || stored[0] !== FORMAT ||
      !Number.isSafeInteger(stored[1]) || stored[1] < 0 || stored[1] > SAVE_DECODED_LIMIT ||
      typeof stored[2] !== "string") throw new Error("Unknown save payload format");
  const compressed = decodeBase64(stored[2]);
  const bytes = await readBounded(
    new Response(compressed.buffer as ArrayBuffer).body!.pipeThrough(new DecompressionStream("gzip")),
    stored[1]
  );
  if (bytes.byteLength !== stored[1]) throw new Error("Save length mismatch");
  const json = decoder.decode(bytes);
  const data: unknown = JSON.parse(json);
  if (!isSaveObject(data)) throw new Error("Invalid decoded save object");
  return {data, json};
}
export async function decodeSavePayload(payload: string): Promise<Record<string, unknown>> {
  return (await decodeSavePayloadWithJson(payload)).data;
}

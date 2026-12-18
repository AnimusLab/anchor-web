import crypto from "crypto";

export const GENESIS_HASH = "0".repeat(64);
export const HEX64 = /^[0-9a-f]{64}$/;

export const sha256 = (data: string): string => crypto.createHash("sha256").update(data, "utf8").digest("hex");

export function canonicalJson(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value) ?? "null";
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(",")}]`;
  const obj = value as Record<string, unknown>;
  return `{${Object.keys(obj).sort().map((key) => `${JSON.stringify(key)}:${canonicalJson(obj[key])}`).join(",")}}`;
}

export function merkleRoot(leafData: string[]): string | null {
  if (leafData.length === 0) return null;
  let level = leafData.map((data) => sha256(`leaf:${data}`));
  while (level.length > 1) {
    const next: string[] = [];
    for (let index = 0; index < level.length; index += 2) {
      next.push(index + 1 < level.length ? sha256(`node:${level[index]}${level[index + 1]}`) : level[index]);
    }
    level = next;
  }
  return level[0];
}
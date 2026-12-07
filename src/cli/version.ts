import { getPackageVersion } from "../core/version.ts";

export function formatVersionOutput(): string {
  return `modern-rwe-guidance v${getPackageVersion()}\n`;
}

import { getPackageVersion } from "../core/version.mjs";

export function formatVersionOutput()         {
  return `modern-rwe-guidance v${getPackageVersion()}\n`;
}

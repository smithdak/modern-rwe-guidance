import { spawnSync } from "node:child_process";

export function runViaSkillsCli(
  action                                    ,
  args                   ,
)         {
  const npxBin = process.platform === "win32" ? "npx.cmd" : "npx";
  const mappedAction = action === "install" ? "add" : action === "uninstall" ? "remove" : "update";
  const res = spawnSync(
    npxBin,
    ["--yes", "skills", mappedAction, "https://github.com/smithdak/modern-rwe-guidance", ...args],
    {
      stdio: "inherit",
      shell: false,
    },
  );
  return res.status ?? 1;
}

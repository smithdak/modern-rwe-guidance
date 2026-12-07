#!/usr/bin/env node
const __mrgNodeMajor = Number(process.versions.node.split(".")[0]);
if (__mrgNodeMajor < 22) {
  process.stderr.write(`modern-rwe-guidance requires Node.js >=22.0.0 (detected ${process.versions.node}).\n`);
  process.exit(1);
}

import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { formatKriReport, generateKriReport } from "./lib/automate/kri-report.mjs";
import { formatPvTriageReport, runPvTriage } from "./lib/automate/pv-triage.mjs";
import { runRedact } from "./lib/automate/redact.mjs";
import { formatRglReport, runRglCheck } from "./lib/automate/rgl-check.mjs";
import {
  isValidScaffoldType,
  runScaffold,
  VALID_SCAFFOLD_TYPES,
} from "./lib/automate/scaffold.mjs";
import { runComplianceScanCli } from "./compliance-scan.mjs";
import { VALID_CATEGORIES } from "./lib/core/categories.mjs";
import {
  findWorkspaceMrgConfig,
  getHomeDir,
  isValidStudyProfile,
  loadMrgConfig,
  saveMrgConfig,
  VALID_STUDY_PROFILES,
} from "./lib/core/mrgrc.mjs";
import { filterGuideEntries, loadGuideEntries } from "./lib/rag/guides.mjs";
import { retrieveGuides } from "./lib/rag/retrieve.mjs";
import { searchGuides } from "./search.mjs";
import { parseCliArgs } from "./lib/cli/args.mjs";
import { formatDoctorReport, runDoctor } from "./lib/cli/doctor.mjs";
import {
                   
  AVAILABLE_SKILLS,
  runInstaller,
} from "./lib/cli/installer.mjs";
import { runViaSkillsCli } from "./lib/cli/skills-runner.mjs";
import { formatVersionOutput } from "./lib/cli/version.mjs";

function printHelp()       {
  const help = [
    "modern-rwe-guidance — Offline-First RWE & Clinical Site Management CLI",
    "",
    "Usage: modern-rwe-guidance <command> [options]",
    "",
    "Guidance & Workspace Commands:",
    "  search <query>                          Hybrid BM25+TF-IDF+RRF offline guide search",
    "  list [-c <slug>] [--categories]         List guides or 11 categories",
    "  retrieve <ids...> [--inline]            Retrieve guides with active .mrgrc policy banner",
    "  doctor [path] [--json]                  Inspect study workspace & readiness score",
    "",
    "Deterministic Compliance & Site-Ops Automation:",
    "  compliance-scan [paths...] [options]    32-rule PHI, PV, Regulatory & ALCOA++ audit (alias: audit-scan)",
    "  redact <paths...> [--out <dir>] [--check] [--json]  Mask HIPAA 18 identifiers offline",
    "  kri-report <tracker.csv|json> [options] Compute site RAG, Risk Score, QTL status & Sponsor summary",
    "  rgl-check <manifest.csv|json|dir>       Audit Regulatory Green Light vs CDISC TMF V1",
    "  pv-triage <paths...>                    Screen correspondence for unlogged 24h PV/safety signals",
    "  scaffold <artifact-type> [options]      Generate ALCOA++ deliverables & study workspaces",
    "",
    "Configuration & Multi-Agent Installation:",
    "  set-study-profile <profile>             retrospective-chart | prospective-registry | pass-safety | pragmatic-hybrid",
    "  set-jurisdictions <csv>                 e.g., US-FDA,EU-EMA,UK-MHRA",
    "  set-allow-experimental-guides [true|false]",
    "  install | update | uninstall [options]  Install skills across 10 coding-agent ecosystems",
    "",
    "Global Options:",
    "  -v, --version                           Show version",
    "  -h, --help                              Show this help",
    "  --telemetry=false                       Explicitly keep local telemetry disabled (default off)",
    "",
  ].join("\n");
  process.stdout.write(help);
}

function writeOrPrint(content        , outputPath               )       {
  if (outputPath) {
    const absOut = path.resolve(outputPath);
    mkdirSync(path.dirname(absOut), { recursive: true });
    writeFileSync(absOut, content, "utf8");
    process.stdout.write(`Wrote report -> ${absOut}\n`);
  } else {
    process.stdout.write(content);
  }
}

export function runCli(argv                   )         {
  const parsed = parseCliArgs(argv);

  if (parsed.flags.version || parsed.flags.v) {
    process.stdout.write(formatVersionOutput());
    return 0;
  }

  if (!parsed.command || parsed.flags.help || parsed.flags.h) {
    printHelp();
    return 0;
  }

  const cmd = parsed.command;
  const loaded = loadMrgConfig(process.cwd());
  if (parsed.flags.telemetry === false) {
    loaded.config.telemetry = false;
  }

  try {
    switch (cmd) {
      case "search": {
        const query = parsed.positionals.join(" ").trim();
        if (!query) {
          process.stderr.write("Usage: modern-rwe-guidance search <query>\n");
          return 1;
        }
        const category =
          typeof parsed.flags.c === "string"
            ? parsed.flags.c
            : typeof parsed.flags.category === "string"
              ? parsed.flags.category
              : undefined;
        const results = searchGuides(query, {
          category,
          includeExperimental: loaded.config.allowExperimentalGuides,
        });
        process.stdout.write(JSON.stringify(results, null, 2) + "\n");
        return 0;
      }

      case "list": {
        const entries = loadGuideEntries();
        if (parsed.flags.categories) {
          const counts = new Map                ();
          for (const e of entries) {
            counts.set(e.category, (counts.get(e.category) ?? 0) + 1);
          }
          const payload = VALID_CATEGORIES.map((c) => ({
            slug: c.slug,
            title: c.title,
            count: counts.get(c.slug) ?? 0,
            description: c.description,
          }));
          process.stdout.write(JSON.stringify(payload, null, 2) + "\n");
          return 0;
        }
        const catFilter =
          typeof parsed.flags.c === "string"
            ? parsed.flags.c.split(",").map((s) => s.trim()).filter(Boolean)
            : typeof parsed.flags.category === "string"
              ? parsed.flags.category.split(",").map((s) => s.trim()).filter(Boolean)
              : undefined;
        const filtered = filterGuideEntries(entries, {
          categories: catFilter,
          includeExperimental: loaded.config.allowExperimentalGuides,
        });
        process.stdout.write(
          JSON.stringify(
            filtered.map((g) => ({
              id: g.id,
              category: g.category,
              guideType: g.guideType,
              description: g.description,
            })),
            null,
            2,
          ) + "\n",
        );
        return 0;
      }

      case "retrieve": {
        if (parsed.positionals.length === 0) {
          process.stderr.write("Usage: modern-rwe-guidance retrieve <ids...>\n");
          return 1;
        }
        const res = retrieveGuides(parsed.positionals, loaded.config, {
          inline: Boolean(parsed.flags.inline),
        });
        if (res.missingIds.length > 0) {
          process.stderr.write(
            `Unknown guide ID(s): ${res.missingIds.join(", ")}\n`,
          );
          return 1;
        }
        if (res.blockedExperimentalIds.length > 0) {
          process.stderr.write(
            `Experimental guide(s) blocked by .mrgrc (allowExperimentalGuides=false): ${res.blockedExperimentalIds.join(", ")}\n`,
          );
          return 1;
        }
        if (res.spilledToFile) {
          process.stdout.write(
            `Retrieved ${res.retrievedIds.length} guide(s) (${res.lineCount} lines, ${res.byteLength} bytes) -> ${res.spilledToFile}\n`,
          );
        } else {
          process.stdout.write(res.content);
        }
        return 0;
      }

      case "doctor": {
        const target = parsed.positionals[0] || ".";
        const report = runDoctor(target);
        process.stdout.write(formatDoctorReport(report, Boolean(parsed.flags.json)));
        return 0;
      }

      case "compliance-scan":
      case "audit-scan": {
        return runComplianceScanCli(argv.slice(1));
      }

      case "redact": {
        const targets = parsed.positionals.length > 0 ? parsed.positionals : ["."];
        const summary = runRedact(targets, {
          outDir: typeof parsed.flags.out === "string" ? parsed.flags.out : null,
          inPlace: Boolean(parsed.flags["in-place"]),
          checkOnly: Boolean(parsed.flags.check),
        });
        if (parsed.flags.json) {
          process.stdout.write(JSON.stringify(summary, null, 2) + "\n");
        } else {
          process.stdout.write(
            `Redact (${parsed.flags.check ? "check-only" : "sanitize"}): ${summary.totalFiles} files scanned, ${summary.filesWithPhi} file(s) with PHI/PII, ${summary.totalReplacements} token(s) matched.\n`,
          );
        }
        if (parsed.flags.check && summary.totalReplacements > 0) {
          return 1;
        }
        return 0;
      }

      case "kri-report": {
        const tracker = parsed.positionals[0];
        if (!tracker) {
          process.stderr.write("Usage: modern-rwe-guidance kri-report <tracker.csv|json>\n");
          return 1;
        }
        const profileArg =
          typeof parsed.flags.profile === "string" &&
          isValidStudyProfile(parsed.flags.profile)
            ? parsed.flags.profile
            : loaded.config.studyProfile;
        const format =
          parsed.flags.format === "json" ||
          parsed.flags.format === "text" ||
          parsed.flags.format === "markdown"
            ? parsed.flags.format
            : "markdown";
        const report = generateKriReport(tracker, {
          profile: profileArg,
          thresholdsPath:
            typeof parsed.flags.thresholds === "string"
              ? parsed.flags.thresholds
              : null,
        });
        const out = formatKriReport(report, format);
        writeOrPrint(
          out,
          typeof parsed.flags.output === "string" ? parsed.flags.output : null,
        );
        return 0;
      }

      case "rgl-check": {
        const manifest = parsed.positionals[0];
        if (!manifest) {
          process.stderr.write(
            "Usage: modern-rwe-guidance rgl-check <manifest.csv|json|dir>\n",
          );
          return 1;
        }
        const profileArg =
          typeof parsed.flags.profile === "string" &&
          isValidStudyProfile(parsed.flags.profile)
            ? parsed.flags.profile
            : loaded.config.studyProfile;
        const format =
          parsed.flags.format === "json" ||
          parsed.flags.format === "text" ||
          parsed.flags.format === "markdown"
            ? parsed.flags.format
            : "markdown";
        const expiryWarnDays =
          typeof parsed.flags["expiry-warn-days"] === "string"
            ? Number(parsed.flags["expiry-warn-days"]) || 60
            : 60;
        const asOfDate =
          typeof parsed.flags["as-of"] === "string"
            ? parsed.flags["as-of"]
            : undefined;
        const report = runRglCheck(manifest, {
          profile: profileArg,
          expiryWarnDays,
          asOfDate,
        });
        const out = formatRglReport(report, format);
        writeOrPrint(
          out,
          typeof parsed.flags.output === "string" ? parsed.flags.output : null,
        );
        return 0;
      }

      case "pv-triage": {
        const targets = parsed.positionals.length > 0 ? parsed.positionals : ["."];
        const format =
          parsed.flags.format === "json" ||
          parsed.flags.format === "text" ||
          parsed.flags.format === "markdown"
            ? parsed.flags.format
            : "markdown";
        const report = runPvTriage(targets);
        const out = formatPvTriageReport(report, format);
        writeOrPrint(
          out,
          typeof parsed.flags.output === "string" ? parsed.flags.output : null,
        );
        return 0;
      }

      case "scaffold": {
        const artifactType = parsed.positionals[0];
        if (!artifactType || !isValidScaffoldType(artifactType)) {
          process.stderr.write(
            `Usage: modern-rwe-guidance scaffold <${VALID_SCAFFOLD_TYPES.join("|")}>\n`,
          );
          return 1;
        }
        const profileArg =
          typeof parsed.flags.profile === "string" &&
          isValidStudyProfile(parsed.flags.profile)
            ? parsed.flags.profile
            : loaded.config.studyProfile;
        const res = runScaffold(artifactType, {
          siteId:
            typeof parsed.flags.site === "string"
              ? parsed.flags.site
              : undefined,
          studyId:
            typeof parsed.flags.study === "string"
              ? parsed.flags.study
              : undefined,
          profile: profileArg,
          jurisdictions: loaded.config.jurisdictions,
          outputPath:
            typeof parsed.flags.output === "string" ? parsed.flags.output : null,
          force: Boolean(parsed.flags.force),
        });
        process.stdout.write(
          `Scaffolded ${artifactType}: ${res.writtenFiles.map((f) => f.replace(/\\/g, "/")).join(", ")}\n`,
        );
        return 0;
      }

      case "set-study-profile": {
        const profile = parsed.positionals[0];
        if (!profile || !isValidStudyProfile(profile)) {
          process.stderr.write(
            `Invalid studyProfile. Valid options: ${VALID_STUDY_PROFILES.join(", ")}\n`,
          );
          return 1;
        }
        const targetCfg =
          findWorkspaceMrgConfig(process.cwd()) ??
          path.join(process.cwd(), ".mrgrc");
        saveMrgConfig(targetCfg, { ...loaded.config, studyProfile: profile });
        process.stdout.write(
          `Updated studyProfile="${profile}" in ${targetCfg.replace(/\\/g, "/")}\n`,
        );
        return 0;
      }

      case "set-jurisdictions": {
        const raw = parsed.positionals[0];
        if (!raw) {
          process.stderr.write(
            "Usage: modern-rwe-guidance set-jurisdictions <comma-separated-list>\n",
          );
          return 1;
        }
        const jurisdictions = raw
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
        const targetCfg =
          findWorkspaceMrgConfig(process.cwd()) ??
          path.join(process.cwd(), ".mrgrc");
        saveMrgConfig(targetCfg, { ...loaded.config, jurisdictions });
        process.stdout.write(
          `Updated jurisdictions=${JSON.stringify(jurisdictions)} in ${targetCfg.replace(/\\/g, "/")}\n`,
        );
        return 0;
      }

      case "set-allow-experimental-guides": {
        const raw = parsed.positionals[0];
        const allow = raw === "false" ? false : true;
        const targetCfg =
          findWorkspaceMrgConfig(process.cwd()) ??
          path.join(process.cwd(), ".mrgrc");
        saveMrgConfig(targetCfg, {
          ...loaded.config,
          allowExperimentalGuides: allow,
        });
        process.stdout.write(
          `Updated allowExperimentalGuides=${allow} in ${targetCfg.replace(/\\/g, "/")}\n`,
        );
        return 0;
      }

      case "install":
      case "update":
      case "uninstall": {
        if (parsed.flags["via-skills-cli"]) {
          return runViaSkillsCli(cmd, argv.slice(1));
        }
        const skillArg =
          typeof parsed.flags.skill === "string"
            ? parsed.flags.skill.split(",").map((s) => s.trim()).filter(Boolean)
            : parsed.flags.choose
              ? [...AVAILABLE_SKILLS]
              : undefined;
        const agentArg = (
          typeof parsed.flags.agent === "string" ? parsed.flags.agent : "agents"
        )               ;
        const summary = runInstaller({
          action: cmd,
          skills: skillArg,
          allSkills: Boolean(parsed.flags.all),
          agent: agentArg,
          targetDir:
            typeof parsed.flags.target === "string"
              ? parsed.flags.target
              : undefined,
          global: Boolean(parsed.flags.global || parsed.flags.g),
          dryRun: Boolean(parsed.flags["dry-run"]),
          json: Boolean(parsed.flags.json),
        });
        if (parsed.flags.json) {
          process.stdout.write(JSON.stringify(summary, null, 2) + "\n");
        } else {
          process.stdout.write(
            `${summary.action}${summary.dryRun ? " (dry-run)" : ""}: [${summary.skills.join(", ")}] -> ${summary.destinations.join(", ")}\n`,
          );
        }
        return 0;
      }

      default: {
        process.stderr.write(
          `Unknown command "${cmd}". Run "modern-rwe-guidance --help" for usage.\n`,
        );
        return 1;
      }
    }
  } catch (err) {
    process.stderr.write(
      `Error: ${err instanceof Error ? err.message : String(err)}\n`,
    );
    return 1;
  }
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === import.meta.filename
) {
  process.exit(runCli(process.argv.slice(2)));
}

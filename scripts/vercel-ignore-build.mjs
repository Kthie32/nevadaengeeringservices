// Vercel "Ignored Build Step" (vercel.json → ignoreCommand).
// Exit 0 = skip this build, exit 1 = build.
//
// In GitHub live-editing mode, every Media Library upload is a commit. A commit that only ADDS new files
// under public/images/uploads or public/files/uploads doesn't need a rebuild: the
// app/images/uploads and app/files/uploads routes serve such files from GitHub until the next deploy.
// Anything else builds as normal: content changes, replaced files (same name), deleted files, code.
// If the commits can't be compared (e.g. shallow clone), it builds.
import { execFileSync } from "node:child_process";

const UPLOAD = /(^|\/)public\/(images|files)\/uploads\//;
const prev = process.env.VERCEL_GIT_PREVIOUS_SHA; // last successful deployment of this branch
const range = prev ? [prev, "HEAD"] : ["HEAD^", "HEAD"];

try {
  const out = execFileSync("git", ["diff", "--name-status", "--no-renames", ...range], { encoding: "utf8" });
  const changes = out.split("\n").filter(Boolean).map((line) => line.split("\t"));
  const onlyNewUploads = changes.length > 0 && changes.every(([status, file]) => status === "A" && UPLOAD.test(file ?? ""));
  if (onlyNewUploads) {
    console.log(`Only new Media Library uploads (${changes.length} file(s)) — skipping the build. They are served from GitHub until the next deploy.`);
    process.exit(0);
  }
  console.log(`${changes.length} changed file(s) — building.`);
} catch (err) {
  console.log(`Could not compare commits (${err instanceof Error ? err.message.split("\n")[0] : err}) — building.`);
}
process.exit(1);

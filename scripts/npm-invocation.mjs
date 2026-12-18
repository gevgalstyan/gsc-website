/** Prefer npm's active Node CLI entry point to shelling out to npm.cmd on Windows. */
export function npmRunInvocation(script) {
  if (process.env.npm_execpath) {
    return { command: process.execPath, args: [process.env.npm_execpath, "run", script], shell: false };
  }
  if (process.platform === "win32") {
    return { command: "npm.cmd", args: ["run", script], shell: true };
  }
  return { command: "npm", args: ["run", script], shell: false };
}

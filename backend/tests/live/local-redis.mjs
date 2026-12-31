import { execFile } from "node:child_process";
import { randomUUID } from "node:crypto";
import { promisify } from "node:util";

const exec = promisify(execFile);

// The REST transport alone is replaced with redis-cli. Redis itself executes
// the production Lua, using a disposable server with no network or host mounts.
export async function withLocalRedis(test) {
  const name = "voiceflow-usage-test-" + randomUUID();
  await exec("docker", ["run", "--rm", "-d", "--name", name, "--network", "none",
    "--read-only", "--tmpfs", "/data", "--user", "redis", "redis:7-alpine",
    "redis-server", "--save", "", "--appendonly", "no"], { windowsHide: true });
  try {
    async function command(...args) {
      const { stdout } = await exec("docker", ["exec", name, "redis-cli", "--json", ...args.map(String)], { windowsHide: true });
      return JSON.parse(stdout);
    }
    await test(() => ({
      eval: (script, keys, args) => command("EVAL", script, keys.length, ...keys, ...args),
      pttl: key => command("PTTL", key),
      exists: (...keys) => command("EXISTS", ...keys),
    }));
  } finally {
    await exec("docker", ["stop", name], { windowsHide: true });
  }
}

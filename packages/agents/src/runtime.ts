import { SunnyfiError, createSunnyfi, keypairSigner } from "@sunnyfi/sdk";
import type { Sunnyfi } from "@sunnyfi/sdk";

export const nowSeconds = (): number => Math.floor(Date.now() / 1000);

export const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

export const say = (agent: string, message: string): void => {
  process.stdout.write(`${new Date().toISOString()} [${agent}] ${message}\n`);
};

export const describeError = (error: unknown): string =>
  error instanceof SunnyfiError
    ? `${error.key} (#${error.code})`
    : error instanceof Error
      ? (error.message.split("\n")[0] ?? error.message)
      : String(error);

export const secret = (name: string): string => {
  const value = process.env[name];
  if (!value) throw new Error(`Missing ${name}. Run scripts/agent-env.sh to create .env.local.`);
  return value;
};

export const agentClient = (envName: string): Sunnyfi =>
  createSunnyfi({ signer: keypairSigner(secret(envName)) });

export const every = async (
  agent: string,
  intervalMs: number,
  tick: () => Promise<void>,
): Promise<never> => {
  for (;;) {
    try {
      await tick();
    } catch (error) {
      say(agent, `tick failed: ${describeError(error)}`);
    }
    await sleep(intervalMs);
  }
};

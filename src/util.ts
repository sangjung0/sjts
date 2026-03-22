type EnvRecord = Record<string, unknown>;

const envFromImportMeta = (import.meta as unknown as { env?: EnvRecord }).env;
const envFromProcess = (
  globalThis as unknown as { process?: { env?: EnvRecord } }
).process?.env;

export const env: EnvRecord = envFromImportMeta ?? envFromProcess ?? {};

// getEnv
export function getEnv(
  name: string,
  opts: { required: true; fallback?: string },
): string;
export function getEnv(
  name: string,
  opts: { required?: boolean; fallback: string },
): string;
export function getEnv(
  name: string,
  opts?: { required?: boolean; fallback?: string },
): string | undefined;
export function getEnv(
  name: string,
  opts?: { required?: boolean; fallback?: string },
): string | undefined {
  const v = env[name];
  if (opts?.required && (typeof v !== "string" || v.trim() === "")) {
    throw new Error(`[env] missing required env: ${name}`);
  }
  return typeof v === "string" && v.trim() !== "" ? v : opts?.fallback;
}

// envString
export function envString(
  name: string,
  opts: { required: true; fallback?: string },
): string;
export function envString(
  name: string,
  opts: { required?: boolean; fallback: string },
): string;
export function envString(
  name: string,
  opts?: { required?: boolean; fallback?: string },
): string | undefined;
export function envString(
  name: string,
  opts?: { required?: boolean; fallback?: string },
): string | undefined {
  return getEnv(name, opts);
}

// envNumber
export function envNumber(
  name: string,
  opts: { required: true; fallback?: number },
): number;
export function envNumber(
  name: string,
  opts: { required?: boolean; fallback: number },
): number;
export function envNumber(
  name: string,
  opts?: { required?: boolean; fallback?: number },
): number | undefined;
export function envNumber(
  name: string,
  opts?: { required?: boolean; fallback?: number },
): number | undefined {
  const new_opts = {
    required: opts?.required,
    fallback: opts?.fallback !== undefined ? String(opts.fallback) : undefined,
  };

  const raw = getEnv(name, new_opts);
  if (raw === undefined) return undefined;

  const n = Number(raw);
  if (!Number.isFinite(n)) {
    throw new Error(`[env] invalid number env: ${name}=${raw}`);
  }
  return n;
}

// envCsv
export function envCsv(
  name: string,
  opts: { required: true; fallback?: string[] },
): string[];
export function envCsv(
  name: string,
  opts: { required?: boolean; fallback: string[] },
): string[];
export function envCsv(
  name: string,
  opts?: { required?: boolean; fallback?: string[] },
): string[] | undefined;
export function envCsv(
  name: string,
  opts?: { required?: boolean; fallback?: string[] },
): string[] | undefined {
  const new_opts = {
    required: opts?.required,
    fallback:
      opts?.fallback !== undefined ? opts.fallback.join(",") : undefined,
  };

  const raw = getEnv(name, new_opts);

  if (raw === undefined) return undefined;
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

// envBool
export function envBool(
  name: string,
  opts: { required: true; fallback?: boolean },
): boolean;
export function envBool(
  name: string,
  opts: { required?: boolean; fallback: boolean },
): boolean;
export function envBool(
  name: string,
  opts?: { required?: boolean; fallback?: boolean },
): boolean | undefined;
export function envBool(
  name: string,
  opts?: { required?: boolean; fallback?: boolean },
): boolean | undefined {
  const new_opts = {
    required: opts?.required,
    fallback: opts?.fallback !== undefined ? String(opts.fallback) : undefined,
  };

  const raw = getEnv(name, new_opts);
  if (raw === undefined) {
    return undefined;
  } else if (raw === "true") {
    return true;
  } else if (raw === "false") {
    return false;
  } else {
    throw new Error(`[env] invalid boolean env: ${name}=${raw}`);
  }
}

export function makeUID(): string {
  try {
    return crypto.randomUUID();
  } catch {
    return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }
}

export function extractPillIds(title: string): string[] {
  const regex = /p_(\d+)/g;
  const pillIds: string[] = [];
  let match: RegExpExecArray | null;
  while ((match = regex.exec(title)) !== null) {
    pillIds.push(match[1]);
  }
  return pillIds;
}

export function canTriggerHotkey(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  if (!el) return true;
  if (el.isContentEditable) return false;
  const tag = el.tagName;
  return !(
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    el.getAttribute("role") === "textbox"
  );
}

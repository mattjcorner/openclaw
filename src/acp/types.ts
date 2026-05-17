import type { SessionId } from "@agentclientprotocol/sdk";
import { normalizeOptionalLowercaseString } from "../shared/string-coerce.js";
import { VERSION } from "../version.js";

const ACP_PROVENANCE_MODE_VALUES = ["off", "meta", "meta+receipt"] as const;

type AcpProvenanceMode = (typeof ACP_PROVENANCE_MODE_VALUES)[number];

export function normalizeAcpProvenanceMode(
  value: string | undefined,
): AcpProvenanceMode | undefined {
  const normalized = normalizeOptionalLowercaseString(value);
  if (!normalized) {
    return undefined;
  }
  return (ACP_PROVENANCE_MODE_VALUES as readonly string[]).includes(normalized)
    ? (normalized as AcpProvenanceMode)
    : undefined;
}

export type AcpSession = {
  sessionId: SessionId;
  sessionKey: string;
  ledgerSessionId?: string;
  cwd: string;
  createdAt: number;
  lastTouchedAt: number;
  abortController: AbortController | null;
  activeRunId: string | null;
};

export type AcpServerOptions = {
  gatewayUrl?: string;
  gatewayToken?: string;
  gatewayPassword?: string;
  defaultSessionKey?: string;
  defaultSessionLabel?: string;
  requireExistingSession?: boolean;
  resetSession?: boolean;
  prefixCwd?: boolean;
  provenanceMode?: AcpProvenanceMode;
  sessionCreateRateLimit?: {
    maxRequests?: number;
    windowMs?: number;
  };
  verbose?: boolean;
  /**
   * Run as a backend-to-backend ACP bridge instead of a personal IDE/CLI
   * client. When set:
   *   - the connect frame carries no `device` field (no per-process
   *     ed25519 identity is created or persisted)
   *   - the gateway client identifies as a control-UI (TUI) client so the
   *     server's operator-UI bypass path is reachable, but the
   *     browser-origin enforcement path is not
   *   - the underlying WebSocket sends a recognisable `User-Agent` so the
   *     connection isn't blocked by edge protections (e.g. AWS WAF) that
   *     reject empty UA strings
   *
   * The target gateway must already opt in to operator-UI-without-device
   * via `gateway.controlUi.dangerouslyDisableDeviceAuth=true`. Bridge mode
   * does not introduce a new bypass — it surfaces the existing one as a
   * documented client-side flag so downstream consumers don't have to
   * hand-patch the compiled `client-*.js` / `acp-cli-*.js` bundles.
   */
  bridgeMode?: boolean;
};

export const ACP_AGENT_INFO = {
  name: "openclaw-acp",
  title: "OpenClaw ACP Gateway",
  version: VERSION,
};

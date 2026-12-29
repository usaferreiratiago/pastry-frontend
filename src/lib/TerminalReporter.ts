// metro-terminal-reporter-shim.ts
// Drop-in replacement for metro/src/lib/TerminalReporter
// when the internal path is not exported.

import type { ReportableEvent } from "metro";

/**
 * Minimal TerminalReporter compatible with @expo/cli expectations.
 * Implements the public Metro Reporter interface (update(event)).
 * Does not print progress bars, but avoids the deep-import crash.
 */
export class TerminalReporter {
  private readonly terminal: unknown;

  constructor(terminal?: unknown) {
    this.terminal = terminal;
  }

  update(event: ReportableEvent): void {
    // Optional: forward only critical events to stderr.
    // Remove this body for a complete no-op.
    if (event.type === "bundle_build_failed") {
      const failure = event as Extract<
        ReportableEvent,
        { type: "bundle_build_failed" }
      > & {
        error?: unknown;
      };
      // eslint-disable-next-line no-console
      console.error(
        "[TerminalReporter] Bundle build failed:",
        failure.error ?? failure.buildID,
      );
    }
  }

  // Some Metro versions call these lifecycle methods.
  start(): void {
    /* no-op */
  }

  finish(): void {
    /* no-op */
  }
}

export default TerminalReporter;

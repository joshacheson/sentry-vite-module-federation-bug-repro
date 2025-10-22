import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { federation } from "@module-federation/vite";
import { sentryVitePlugin } from "@sentry/vite-plugin";

const enableSentryTelemetry = process.env.ENABLE_SENTRY_TELEMETRY === "true";
const outDir = process.env.BUILD_OUT_DIR || "dist";

export default defineConfig({
  plugins: [
    react(),
    federation({
      name: "host",
      remotes: {
        remote: {
          type: "module",
          name: "remote",
          entry: "http://localhost:5001/remoteEntry.js",
          entryGlobalName: "remote",
          shareScope: "default",
        },
      },
      shared: {
        react: {
          singleton: true,
          requiredVersion: "^17.0.0",
        },
        "react-dom": {
          singleton: true,
          requiredVersion: "^17.0.0",
        },
      },
    }),
    // Sentry plugin - the bug occurs when telemetry is enabled
    sentryVitePlugin({
      org: "your_org",
      project: "your_project",
      authToken: "your_auth_token",
      release: {
        name: "test-release-1.0.0",
      },
      sourcemaps: {
        filesToDeleteAfterUpload: "**/*.js.map",
      },
      reactComponentAnnotation: {
        enabled: false,
      },
      // BUG: When telemetry is true, module federation chunks get merged incorrectly
      // The host_mf_*__loadShare__react__loadShare__*.js chunk disappears
      telemetry: enableSentryTelemetry,
    }),
  ],
  build: {
    target: "esnext",
    sourcemap: true,
    outDir,
  },
  server: {
    port: 5000,
  },
  preview: {
    port: 5000,
  },
});

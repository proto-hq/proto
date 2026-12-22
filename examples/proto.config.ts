import { defineProtoConfig } from "@protohq/cli/config";

export default defineProtoConfig({
  title: "Product review",
  prototypes: "src/**/*.proto.tsx",
  locale: "en",
  audit: {
    widths: [390, 1440],
    theme: "both",
    presets: { antiSlop: false },
    checks: { "tap-target-size": "warn" },
    visual: { runInCi: false, minConfidence: 0.7 },
  },
});

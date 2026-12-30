export default {
  artifactsDir: "_build",
  ignoreFiles: [
    "**",
    "!_locales",
    "!_locales/**",
    "!constants",
    "!constants/**",
    "!content",
    "!content/**",
    "!icon",
    "!icon/**",
    "!options",
    "!options/**",
    "!popup",
    "!popup/**",
    "!shared",
    "!shared/**",
    "!service-worker.js",
    "!manifest.json",
  ],
  build: {
    overwriteDest: true,
  },
  sign: {
    channel: "listed",
    approvalTimeout: 0,
  },
};

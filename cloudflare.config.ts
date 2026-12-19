export default {
  worker: {
    name: "dxf",
    compatibilityDate: "2026-12-17",
    domains: ["dxf.fengguo.top"],
    entrypoint: "./cf-worker.js",
    assets: {
      runWorkerFirst: true,
    },
    env: {
      ASSETS: {
        type: "assets",
      },
    },
  },
};

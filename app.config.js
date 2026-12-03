// The app's settings live in app.json. This file only lets a web build be published under a
// sub-path, e.g. GitHub Pages at https://<user>.github.io/Aquar-io-Project/:
//   WEB_BASE_URL=/Aquar-io-Project npm run export:web
// Without WEB_BASE_URL nothing changes (local, tests, native builds).
module.exports = ({ config }) => {
  const baseUrl = process.env.WEB_BASE_URL;
  if (!baseUrl) return config;
  return { ...config, experiments: { ...config.experiments, baseUrl } };
};

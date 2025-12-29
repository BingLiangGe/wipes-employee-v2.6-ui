const files = require.context(".", false, /\.js$/);
const modules = [];
files.keys().forEach((key) => {
  if (key === "./index.js" || key === "router/modules/index.js") return;
  console.log("files(key).default", files(key).default);
  modules.push(...files(key).default);
});

export default modules;

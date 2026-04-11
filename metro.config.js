const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");
const path = require("path");

const config = getDefaultConfig(__dirname);

// Resolve local modules in the modules/ directory
config.resolver.extraNodeModules = {
  ...config.resolver.extraNodeModules,
  "worm-download-service": path.resolve(__dirname, "modules/worm-download-service/src"),
};

module.exports = withNativeWind(config, { input: "./src/global.css" });

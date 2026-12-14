// Expo's default Metro config detects pnpm/Turborepo workspaces automatically (SDK 52+).
const { getDefaultConfig } = require('expo/metro-config');

module.exports = getDefaultConfig(__dirname);

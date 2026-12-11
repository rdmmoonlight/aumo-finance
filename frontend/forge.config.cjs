const { FusesPlugin } = require('@electron-forge/plugin-fuses');
const { FuseV1Options, FuseVersion } = require('@electron/fuses');

module.exports = {
  packagerConfig: {
    asar: true,
    productName: 'Aumo Finance',
    icon: './assets/icon', // Electron otomatis mencari icon.ico di Windows
    // Pastikan frontend/setup-wizard.html tidak masuk daftar ignore
    ignore: [
      /^\/src($|\/)/,
      /^\/public($|\/)/,
      /^\/\.github($|\/)/,
      /^\/\.vscode($|\/)/,
      /^\/out($|\/)/,
      /^\/release($|\/)/,
      /\.ts$/,
      /\.tsx$/,
      /tsconfig.*\.json$/,
      /vite\.config\..*$/,
      /openapi-config\.ts$/,
    ],
  },
  rebuildConfig: {},
  makers: [
    {
      name: '@electron-forge/maker-squirrel',
      config: {
        name: 'aumo_finance',
        description: 'Aumo Finance Electronjs application',
        author: 'rdmmoonlight',
        // setupIcon: './assets/icon.ico', // Ikon untuk file Setup.exe
      },
    },
    {
      name: '@electron-forge/maker-zip',
      platforms: ['darwin', 'win32', 'linux'],
    },
    {
      name: '@electron-forge/maker-deb',
      config: {},
    },
    {
      name: '@electron-forge/maker-rpm',
      config: {},
    },
  ],
  plugins: [
    {
      name: '@electron-forge/plugin-auto-unpack-natives',
      config: {},
    },
    new FusesPlugin({
      version: FuseVersion.V1,
      [FuseV1Options.RunAsNode]: false,
      [FuseV1Options.EnableCookieEncryption]: true,
      [FuseV1Options.EnableNodeOptionsEnvironmentVariable]: false,
      [FuseV1Options.EnableNodeCliInspectArguments]: false,
      [FuseV1Options.EnableEmbeddedAsarIntegrityValidation]: true,
      [FuseV1Options.OnlyLoadAppFromAsar]: true,
    }),
  ],
};

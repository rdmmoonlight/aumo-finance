const path = require('path');
const { app } = require('electron');

const PARTITION_NAME = 'persist:aumo-finance';
const APP_URL = 'app://aumo-finance/index.html';
const DEV_URL = 'http://localhost:5173';
const API_ORIGIN = 'https://aumo.onrender.com';
const APP_ORIGIN = 'app://aumo-finance';
const PRELOAD_PATH = path.join(__dirname, 'preload.cjs');
const SETUP_WIZARD_PATH = path.join(__dirname, 'setup-wizard.html');
const USER_DATA_DIR = path.join(app.getPath('appData'), 'AumoFinance');

const isDev = !app.isPackaged;
const AUTO_DEVTOOLS = isDev || process.env.AUMO_DEBUG === '1' || process.argv.includes('--debug');

module.exports = {
  PARTITION_NAME,
  APP_URL,
  DEV_URL,
  API_ORIGIN,
  APP_ORIGIN,
  PRELOAD_PATH,
  SETUP_WIZARD_PATH,
  USER_DATA_DIR,
  isDev,
  AUTO_DEVTOOLS,
};

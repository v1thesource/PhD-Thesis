/**
 * E2E Test Harness for PhD Thesis Interactive Web Application
 * Provides isolated local static HTTP server, headless Chrome management via puppeteer-core,
 * strict console error / uncaught exception / 404 network failure tracking,
 * and high-level testing assertion helpers.
 */

import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..');

// Authoritative MIME types dictionary
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.pdf': 'application/pdf',
  '.dat': 'text/plain; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf'
};

export class TestServer {
  constructor(root = PROJECT_ROOT) {
    this.root = root;
    this.server = null;
    this.port = null;
    this.requestsLog = [];
  }

  start() {
    return new Promise((resolve, reject) => {
      this.server = http.createServer((req, res) => {
        const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
        let reqPath = decodeURIComponent(parsedUrl.pathname);
        if (reqPath === '/') reqPath = '/index.html';

        const safePath = path.normalize(reqPath).replace(/^(\.\.[\/\\])+/, '');
        const filePath = path.join(this.root, safePath);

        this.requestsLog.push({ method: req.method, url: req.url, path: safePath });

        fs.stat(filePath, (err, stats) => {
          if (err || !stats.isFile()) {
            res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
            res.end(`404 Not Found: ${safePath}\n`);
            return;
          }

          const ext = path.extname(filePath).toLowerCase();
          const contentType = MIME_TYPES[ext] || 'application/octet-stream';

          if (req.method === 'HEAD') {
            res.writeHead(200, {
              'Content-Type': contentType,
              'Content-Length': stats.size,
              'Last-Modified': stats.mtime.toUTCString()
            });
            res.end();
            return;
          }

          res.writeHead(200, {
            'Content-Type': contentType,
            'Content-Length': stats.size,
            'Last-Modified': stats.mtime.toUTCString(),
            'Cache-Control': 'no-cache'
          });

          const stream = fs.createReadStream(filePath);
          stream.pipe(res);
        });
      });

      this.server.listen(0, '127.0.0.1', () => {
        this.port = this.server.address().port;
        resolve(this.port);
      });

      this.server.on('error', reject);
    });
  }

  stop() {
    return new Promise((resolve) => {
      if (this.server) {
        this.server.close(() => resolve());
      } else {
        resolve();
      }
    });
  }

  getBaseUrl() {
    return `http://127.0.0.1:${this.port}`;
  }
}

export class TestContext {
  constructor(testServer) {
    this.testServer = testServer;
    this.browser = null;
    this.page = null;
    this.consoleErrors = [];
    this.pageErrors = [];
    this.failedRequests = [];
    this.httpErrors = [];
  }

  async init(options = {}) {
    const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
    this.browser = await puppeteer.launch({
      executablePath: chromePath,
      headless: 'new',
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--enable-webgl',
        '--ignore-gpu-blocklist',
        '--use-gl=angle',
        '--use-angle=swiftshader',
        '--window-size=1280,800'
      ],
      ...options
    });

    this.page = await this.browser.newPage();
    await this.page.setViewport({ width: 1280, height: 800 });

    // Console message listener
    this.page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const text = msg.text();
        // Ignore known harmless Chrome DevTools internal noise if any
        this.consoleErrors.push({ text, location: msg.location() });
      }
    });

    // Uncaught exception listener
    this.page.on('pageerror', (err) => {
      this.pageErrors.push(err.message || String(err));
    });

    // Network request failure listener
    this.page.on('requestfailed', (req) => {
      this.failedRequests.push({
        url: req.url(),
        errorText: req.failure() ? req.failure().errorText : 'Unknown failure'
      });
    });

    // HTTP 4xx/5xx response listener
    this.page.on('response', (res) => {
      if (res.status() >= 400) {
        this.httpErrors.push({
          url: res.url(),
          status: res.status()
        });
      }
    });
  }

  async goto(urlPath = '/') {
    const url = `${this.testServer.getBaseUrl()}${urlPath}`;
    await this.page.goto(url, { waitUntil: 'networkidle0', timeout: 15000 });
  }

  clearErrors() {
    this.consoleErrors = [];
    this.pageErrors = [];
    this.failedRequests = [];
    this.httpErrors = [];
  }

  assertNoErrors(customMessage = '') {
    const allErrors = [];
    if (this.consoleErrors.length > 0) {
      allErrors.push(`Console errors (${this.consoleErrors.length}): ` + this.consoleErrors.map(e => e.text).join('; '));
    }
    if (this.pageErrors.length > 0) {
      allErrors.push(`Page exceptions (${this.pageErrors.length}): ` + this.pageErrors.join('; '));
    }
    if (this.failedRequests.length > 0) {
      allErrors.push(`Failed requests (${this.failedRequests.length}): ` + this.failedRequests.map(r => `${r.url} [${r.errorText}]`).join('; '));
    }
    if (this.httpErrors.length > 0) {
      allErrors.push(`HTTP >=400 errors (${this.httpErrors.length}): ` + this.httpErrors.map(h => `${h.status} ${h.url}`).join('; '));
    }

    if (allErrors.length > 0) {
      throw new Error((customMessage ? customMessage + '\n' : '') + allErrors.join('\n'));
    }
  }

  async waitFor(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async close() {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
    }
  }

  async destroy() {
    return this.close();
  }

  // --- High-Level UI Helpers ---
  async switchTab(tabId) {
    await this.page.evaluate((id) => {
      if (typeof window.switchTab === 'function') {
        window.switchTab(id);
      } else {
        const btn = document.getElementById(`tab-btn-${id}`);
        if (btn) btn.click();
      }
    }, tabId);
    // Allow animation and tab switch event listeners to settle
    await new Promise(r => setTimeout(r, 100));
  }

  async toggleTheme() {
    await this.page.evaluate(() => {
      if (typeof window.toggleTheme === 'function') {
        window.toggleTheme();
      } else {
        const themeBtn = document.querySelector('[onclick*="toggleTheme"]');
        if (themeBtn) themeBtn.click();
      }
    });
    await new Promise(r => setTimeout(r, 100));
  }

  async getComputedStyle(selector, property) {
    return await this.page.evaluate((sel, prop) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      return window.getComputedStyle(el).getPropertyValue(prop);
    }, selector, property);
  }

  async getText(selector) {
    return await this.page.evaluate((sel) => {
      const el = document.querySelector(sel);
      return el ? el.innerText.trim() : null;
    }, selector);
  }

  async getValue(selector) {
    return await this.page.evaluate((sel) => {
      const el = document.querySelector(sel);
      return el ? el.value : null;
    }, selector);
  }

  async setValue(selector, value) {
    await this.page.evaluate((sel, val) => {
      const el = document.querySelector(sel);
      if (el) {
        el.value = val;
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
      }
    }, selector, value);
    await new Promise(r => setTimeout(r, 50));
  }
}

// --- Assertion Suite ---
export class Assert {
  static assertionCount = 0;

  static isTrue(condition, message = 'Expected condition to be true') {
    Assert.assertionCount++;
    if (!condition) {
      throw new Error(`Assertion Failed: ${message}`);
    }
  }

  static equal(actual, expected, message = '') {
    Assert.assertionCount++;
    if (actual !== expected) {
      throw new Error(`Assertion Failed: ${message}\nExpected: ${expected}\nActual:   ${actual}`);
    }
  }

  static closeTo(actual, expected, tolerance = 0.01, message = '') {
    Assert.assertionCount++;
    const diff = Math.abs(actual - expected);
    if (diff > tolerance) {
      throw new Error(`Assertion Failed: ${message}\nExpected ${actual} to be within ${tolerance} of ${expected} (diff: ${diff})`);
    }
  }

  static includes(haystack, needle, message = '') {
    Assert.assertionCount++;
    if (typeof haystack === 'string' ? !haystack.includes(needle) : !Array.from(haystack).includes(needle)) {
      throw new Error(`Assertion Failed: ${message}\nExpected to find "${needle}" in:\n${String(haystack).slice(0, 300)}`);
    }
  }

  static notNull(value, message = 'Expected value to not be null') {
    Assert.assertionCount++;
    if (value === null || value === undefined) {
      throw new Error(`Assertion Failed: ${message} (received: ${value})`);
    }
  }

  static greaterThan(actual, threshold, message = '') {
    Assert.assertionCount++;
    if (!(actual > threshold)) {
      throw new Error(`Assertion Failed: ${message}\nExpected ${actual} > ${threshold}`);
    }
  }

  static greaterThanOrEqual(actual, threshold, message = '') {
    Assert.assertionCount++;
    if (!(actual >= threshold)) {
      throw new Error(`Assertion Failed: ${message}\nExpected ${actual} >= ${threshold}`);
    }
  }
}

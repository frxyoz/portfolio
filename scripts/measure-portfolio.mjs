import { spawn } from "node:child_process";
import { chromium } from "@playwright/test";

const HOST = "127.0.0.1";
const PORT = 3100;
const BASE_URL = `http://${HOST}:${PORT}`;
const VIEWPORT = { width: 1280, height: 720 };
const ROUTES = ["/", "/interests"];
const RUNS = 3;
const SETTLE_MS = 1000;
const IDLE_SAMPLE_MS = 2000;

function median(values) {
  const valid = values.filter((v) => typeof v === "number" && Number.isFinite(v));
  if (valid.length === 0) return null;
  const sorted = [...valid].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}

function formatBytes(bytes) {
  if (bytes === null || !Number.isFinite(bytes)) return "n/a";
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  return `${(bytes / 1024).toFixed(1)} KiB`;
}

function formatMs(ms) {
  if (ms === null || !Number.isFinite(ms)) return "n/a";
  return `${ms.toFixed(1)} ms`;
}

function formatRate(rate) {
  if (rate === null || !Number.isFinite(rate)) return "n/a";
  return `${rate.toFixed(1)} /s`;
}

async function waitForServer(url, timeoutMs = 60_000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // Server not ready yet.
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(`Timed out waiting for server at ${url}`);
}

function startServer() {
  const child = spawn("npm", ["run", "start", "--", "-H", HOST, "-p", String(PORT)], {
    stdio: ["ignore", "pipe", "pipe"],
    env: { ...process.env },
    detached: true,
  });
  let logs = "";
  child.stdout.on("data", (chunk) => {
    logs += chunk.toString();
  });
  child.stderr.on("data", (chunk) => {
    logs += chunk.toString();
  });
  const stop = async () => {
    if (child.exitCode !== null || child.signalCode !== null) return;
    await new Promise((resolve) => {
      const timer = setTimeout(() => {
        try {
          process.kill(-child.pid, "SIGKILL");
        } catch {
          child.kill("SIGKILL");
        }
        resolve();
      }, 5000);
      child.once("exit", () => {
        clearTimeout(timer);
        resolve();
      });
      try {
        process.kill(-child.pid, "SIGTERM");
      } catch {
        child.kill("SIGTERM");
      }
    });
  };
  return { child, stop, getLogs: () => logs };
}

async function measureRoute(browser, route) {
  const runs = [];

  for (let i = 0; i < RUNS; i++) {
    const context = await browser.newContext({
      viewport: VIEWPORT,
      reducedMotion: "no-preference",
    });
    const page = await context.newPage();
    const cdp = await context.newCDPSession(page);
    await cdp.send("Network.enable");

    const requests = new Map();
    const resources = [];
    let totalTransferred = 0;

    cdp.on("Network.requestWillBeSent", (event) => {
      requests.set(event.requestId, {
        url: event.request.url,
        type: event.type ?? "Other",
        status: null,
        encodedDataLength: 0,
      });
    });

    cdp.on("Network.responseReceived", (event) => {
      const entry = requests.get(event.requestId);
      if (entry) {
        entry.status = event.response.status;
        entry.type = event.type ?? entry.type;
        entry.mimeType = event.response.mimeType;
      }
    });

    cdp.on("Network.loadingFinished", (event) => {
      const entry = requests.get(event.requestId);
      const bytes = Number(event.encodedDataLength) || 0;
      totalTransferred += bytes;
      if (entry) {
        entry.encodedDataLength = bytes;
        resources.push(entry);
      }
    });

    await page.addInitScript(() => {
      window.__lcpEntries = [];
      try {
        const observer = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            window.__lcpEntries.push({
              startTime: entry.startTime,
              size: entry.size,
              element: entry.element ? entry.element.tagName : null,
              url: entry.url || null,
            });
          }
        });
        observer.observe({ type: "largest-contentful-paint", buffered: true });
      } catch {
        window.__lcpUnavailable = true;
      }

      const nativeRaf = window.requestAnimationFrame.bind(window);
      window.__rafCallbacksFired = 0;
      window.requestAnimationFrame = function patchedRaf(callback) {
        return nativeRaf((timestamp) => {
          window.__rafCallbacksFired += 1;
          callback(timestamp);
        });
      };
    });

    await page.goto(`${BASE_URL}${route}`, { waitUntil: "networkidle" });

    if (route === "/") {
      await page.waitForFunction(
        () => {
          const html = document.documentElement;
          const root = document.querySelector(".travel-portfolio");
          return (
            !html.classList.contains("intro-is-pending") &&
            (!root ||
              (!root.classList.contains("intro-is-loading") &&
                !root.classList.contains("intro-is-playing")))
          );
        },
        null,
        { timeout: 15_000 }
      );
    }

    await page.waitForTimeout(SETTLE_MS);

    const idle = await page.evaluate(
      (sampleMs) =>
        new Promise((resolve) => {
          const activeFinite = document.getAnimations().filter((a) => {
            const it = a.effect?.getComputedTiming().iterations ?? 1;
            return Number.isFinite(it) && a.playState === "running";
          }).length;
          const activeInfinite = document.getAnimations().filter((a) => {
            const it = a.effect?.getComputedTiming().iterations ?? 1;
            return !Number.isFinite(it) && a.playState === "running";
          }).length;

          const startCount = window.__rafCallbacksFired || 0;
          const start = performance.now();
          setTimeout(() => {
            const elapsedMs = performance.now() - start;
            const rafCount = (window.__rafCallbacksFired || 0) - startCount;
            const lcpEntries = window.__lcpEntries || [];
            const lastLcp = lcpEntries.at(-1) || null;
            resolve({
              rafCount,
              elapsedMs,
              rafPerSec: (rafCount / elapsedMs) * 1000,
              lcp: lastLcp ? lastLcp.startTime : null,
              lcpElement: lastLcp ? lastLcp.element : null,
              lcpUrl: lastLcp ? lastLcp.url : null,
              lcpUnavailable: Boolean(window.__lcpUnavailable),
              activeFinite,
              activeInfinite,
              bodyOverflow: document.body.style.overflow || "",
            });
          }, sampleMs);
        }),
      IDLE_SAMPLE_MS
    );

    // Collect image resources and top transferred assets
    const byUrl = new Map();
    for (const r of resources) {
      const shortUrl = r.url.startsWith(BASE_URL) ? r.url.slice(BASE_URL.length) : r.url;
      byUrl.set(shortUrl, {
        url: shortUrl,
        type: r.type,
        bytes: r.encodedDataLength,
      });
    }

    runs.push({
      totalTransferred,
      lcp: idle.lcp,
      lcpElement: idle.lcpElement,
      lcpUrl: idle.lcpUrl,
      lcpUnavailable: idle.lcpUnavailable,
      idleRafPerSec: idle.rafPerSec,
      activeFinite: idle.activeFinite,
      activeInfinite: idle.activeInfinite,
      assets: [...byUrl.values()].sort((a, b) => b.bytes - a.bytes),
    });

    await context.close();
  }

  const transferredValues = runs.map((r) => r.totalTransferred);
  const lcpValues = runs.map((r) => r.lcp);
  const rafValues = runs.map((r) => r.idleRafPerSec);
  const lcpUnavailable = runs.some((r) => r.lcpUnavailable) || lcpValues.every((v) => v === null);

  return {
    route,
    runs,
    medianTransferred: median(transferredValues),
    transferredRange: [Math.min(...transferredValues), Math.max(...transferredValues)],
    medianLcp: median(lcpValues),
    lcpRange: lcpValues.some((v) => v !== null)
      ? [
          Math.min(...lcpValues.filter((v) => v !== null)),
          Math.max(...lcpValues.filter((v) => v !== null)),
        ]
      : null,
    lcpUnavailable,
    medianIdleRafPerSec: median(rafValues),
    rafRange: [Math.min(...rafValues), Math.max(...rafValues)],
  };
}

function printSummary(results) {
  console.log(`\nPortfolio measurement (${VIEWPORT.width}x${VIEWPORT.height}, normal motion, ${RUNS} fresh contexts/route)`);
  for (const res of results) {
    console.log(`\n=== Route: ${res.route} ===`);
    console.log(
      `  Transferred bytes : median ${formatBytes(res.medianTransferred)} (range ${formatBytes(res.transferredRange[0])} .. ${formatBytes(res.transferredRange[1])})`
    );
    if (res.lcpUnavailable) {
      console.log(`  LCP               : unavailable`);
    } else {
      console.log(
        `  LCP               : median ${formatMs(res.medianLcp)} (range ${formatMs(res.lcpRange[0])} .. ${formatMs(res.lcpRange[1])})`
      );
      const sample = res.runs.find((r) => r.lcpElement || r.lcpUrl);
      if (sample) {
        console.log(`  LCP candidate     : <${sample.lcpElement ?? "?"}> ${sample.lcpUrl ?? ""}`);
      }
    }
    console.log(
      `  Idle rAF callbacks: median ${formatRate(res.medianIdleRafPerSec)} (range ${formatRate(res.rafRange[0])} .. ${formatRate(res.rafRange[1])})`
    );
    const activeInf = res.runs.map((r) => r.activeInfinite).join(", ");
    const activeFin = res.runs.map((r) => r.activeFinite).join(", ");
    console.log(`  Active animations : finite=[${activeFin}] infinite=[${activeInf}]`);
    console.log(`  Top assets (run 1):`);
    for (const asset of res.runs[0].assets.slice(0, 12)) {
      console.log(`    ${formatBytes(asset.bytes).padStart(10)}  [${asset.type.padEnd(10)}] ${asset.url}`);
    }
    const totalImages = res.runs[0].assets.filter((a) => a.type === "Image");
    const totalImageBytes = totalImages.reduce((sum, a) => sum + a.bytes, 0);
    console.log(`  Images total      : ${totalImages.length} requests, ${formatBytes(totalImageBytes)}`);
  }
  console.log("");
}

async function main() {
  const server = startServer();
  let browser;
  try {
    await waitForServer(BASE_URL);
    browser = await chromium.launch();
    const results = [];
    for (const route of ROUTES) {
      results.push(await measureRoute(browser, route));
    }
    printSummary(results);
    if (process.argv.includes("--json")) {
      console.log(JSON.stringify(results, null, 2));
    }
  } finally {
    if (browser) await browser.close();
    await server.stop();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

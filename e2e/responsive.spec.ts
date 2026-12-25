import { expect, test, type Locator, type Page, type TestInfo } from "@playwright/test";

const VIEWPORTS = [
  { width: 320, height: 568, hasTouch: true },
  { width: 360, height: 800, hasTouch: true },
  { width: 390, height: 844, hasTouch: true },
  { width: 430, height: 932, hasTouch: true },
  { width: 768, height: 1024, hasTouch: false },
  { width: 1024, height: 768, hasTouch: false },
  { width: 1440, height: 900, hasTouch: false },
  { width: 844, height: 390, hasTouch: true },
] as const;

const VIEWER_WIDTHS = new Set([320, 844]);

async function saveScreenshot(
  page: Page,
  testInfo: TestInfo,
  name: string,
  options?: { fullPage?: boolean }
) {
  await page.screenshot({
    path: `coverage/screenshots/${testInfo.project.name}/responsive/${name}.png`,
    fullPage: options?.fullPage ?? false,
    // Retina captures of the full case study exceed Linux WebKit’s 32,767px limit.
    scale: options?.fullPage ? "css" : "device",
  });
}

async function waitForImages(scope: Page | Locator) {
  if ("goto" in scope) {
    await scope.evaluate(async () => {
      const step = Math.max(200, Math.floor(window.innerHeight * 0.8));
      for (let y = 0; y <= document.documentElement.scrollHeight; y += step) {
        window.scrollTo(0, y);
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      }
      window.scrollTo(0, 0);
    });
  }
  const images = scope.locator("img");
  const count = await images.count();
  for (let i = 0; i < count; i++) {
    const img = images.nth(i);
    if (await img.isVisible()) {
      await expect
        .poll(async () =>
          img.evaluate((el: HTMLImageElement) => {
            if (!el.complete) return false;
            return el.naturalWidth > 0;
          })
        )
        .toBe(true);
    }
  }
}

async function waitForSettledAnimations(scope: Page | Locator) {
  await expect
    .poll(async () => {
      if ("goto" in scope) {
        return scope.evaluate(() =>
          document.getAnimations().every((anim) => {
            const iterations = anim.effect?.getComputedTiming().iterations ?? 1;
            return !Number.isFinite(iterations) || anim.playState === "finished";
          })
        );
      }
      return scope.evaluate((node) =>
        node.getAnimations({ subtree: true }).every((anim) => {
          const iterations = anim.effect?.getComputedTiming().iterations ?? 1;
          return !Number.isFinite(iterations) || anim.playState === "finished";
        })
      );
    })
    .toBe(true);
}

async function assertNoHorizontalOverflow(page: Page, label: string) {
  const report = await page.evaluate(() => {
    const innerWidth = window.innerWidth;
    const scrollWidth = document.documentElement.scrollWidth;
    const offenders: Array<{ tag: string; cls: string; left: number; right: number; width: number }> = [];

    if (scrollWidth > innerWidth + 1) {
      const all = document.querySelectorAll("body *");
      for (const el of all) {
        const style = window.getComputedStyle(el);
        if (style.display === "none" || style.visibility === "hidden" || style.opacity === "0") continue;
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) continue;
        if (rect.right <= innerWidth + 1 && rect.left >= -1) continue;

        let clipped = false;
        let parent = el.parentElement;
        while (parent) {
          const ps = window.getComputedStyle(parent);
          if (
            ps.overflowX === "hidden" ||
            ps.overflowX === "clip" ||
            ps.overflowX === "auto" ||
            ps.overflowX === "scroll"
          ) {
            const pr = parent.getBoundingClientRect();
            if (pr.right <= innerWidth + 1 && pr.left >= -1) {
              clipped = true;
              break;
            }
          }
          parent = parent.parentElement;
        }
        if (!clipped) {
          offenders.push({
            tag: el.tagName.toLowerCase(),
            cls: (el.className || "").toString().slice(0, 80),
            left: Math.round(rect.left),
            right: Math.round(rect.right),
            width: Math.round(rect.width),
          });
        }
      }
    }

    return { innerWidth, scrollWidth, offenders: offenders.slice(0, 10) };
  });

  expect(
    report.scrollWidth,
    `Horizontal overflow on ${label}: scrollWidth=${report.scrollWidth} > innerWidth=${report.innerWidth}. Offenders: ${JSON.stringify(report.offenders)}`
  ).toBeLessThanOrEqual(report.innerWidth + 1);
}

async function assertControlActionable(locator: Locator, page: Page, label: string) {
  await locator.scrollIntoViewIfNeeded();
  await expect(locator, `${label} should be visible`).toBeVisible();
  await expect(locator, `${label} should be enabled`).toBeEnabled();
  const box = await locator.boundingBox();
  const vp = page.viewportSize();
  expect(box, `${label} should have bounding box`).not.toBeNull();
  expect(vp, "viewport size should be defined").not.toBeNull();
  if (!box || !vp) return;
  expect(box.width, `${label} width > 0`).toBeGreaterThan(0);
  expect(box.height, `${label} height > 0`).toBeGreaterThan(0);
  expect(box.x, `${label} left edge in viewport`).toBeGreaterThanOrEqual(-1);
  expect(box.x + box.width, `${label} right edge in viewport`).toBeLessThanOrEqual(vp.width + 1);
}

async function assertHeadingLegible(heading: Locator, label: string) {
  await expect(heading, `${label} heading should be visible`).toBeVisible();
  const metrics = await heading.evaluate((el) => {
    const style = window.getComputedStyle(el);
    const rect = el.getBoundingClientRect();
    return {
      fontSize: parseFloat(style.fontSize),
      width: rect.width,
      height: rect.height,
    };
  });
  expect(metrics.fontSize, `${label} heading fontSize`).toBeGreaterThanOrEqual(12);
  expect(metrics.width, `${label} heading width`).toBeGreaterThan(0);
  expect(metrics.height, `${label} heading height`).toBeGreaterThan(0);
}

async function assertViewerBounds(dialog: Locator, page: Page, label: string) {
  await expect(dialog, `${label} dialog visible`).toBeVisible();
  const vp = page.viewportSize();
  expect(vp).not.toBeNull();
  if (!vp) return;

  const dialogBox = await dialog.boundingBox();
  expect(dialogBox, `${label} dialog box`).not.toBeNull();
  if (dialogBox) {
    expect(dialogBox.x, `${label} dialog left`).toBeGreaterThanOrEqual(-1);
    expect(dialogBox.x + dialogBox.width, `${label} dialog right`).toBeLessThanOrEqual(vp.width + 1);
    expect(dialogBox.height, `${label} dialog height`).toBeGreaterThan(0);
  }

  for (const name of ["Close", "Previous", "Next"]) {
    const btn = dialog.getByRole("button", { name });
    await assertControlActionable(btn, page, `${label} ${name}`);
  }
}

async function assertCaptionWithinDialog(dialog: Locator, label: string) {
  const caption = dialog.locator(".photo-print figcaption");
  const dialogBox = await dialog.boundingBox();
  const captionBox = await caption.boundingBox();
  expect(dialogBox, `${label} dialog box`).not.toBeNull();
  expect(captionBox, `${label} caption box`).not.toBeNull();
  if (!dialogBox || !captionBox) return;
  expect(
    captionBox.y + captionBox.height,
    `${label} caption bottom should fit inside dialog without clipping`
  ).toBeLessThanOrEqual(dialogBox.y + dialogBox.height + 1);
}

const MINDDO_DEMO_VIDEO_SRC = "https://www.youtube-nocookie.com/embed/_IFdL_suGr0";

async function waitForEmbedBestEffort(
  page: Page,
  iframe: Locator,
  expectedSrc: string,
  label: string
) {
  await iframe.scrollIntoViewIfNeeded();
  const findFrame = () => page.frames().find((frame) => frame.url().startsWith(expectedSrc));
  let frame = findFrame();
  if (!frame) {
    try {
      frame = await page.waitForEvent("framenavigated", {
        predicate: (f) => f.url().startsWith(expectedSrc),
        timeout: 5000,
      });
    } catch {
      console.info(`[external-media] ${label}: ${expectedSrc} (navigation-timeout)`);
      return "timeout" as const;
    }
  }

  try {
    await frame.waitForLoadState("load", { timeout: 5000 });
    await frame.locator(".ytp-large-play-button, .ytp-error, video").first().waitFor({
      state: "visible",
      timeout: 5000,
    }).catch(() => {});
    const isError = await frame.locator(".ytp-error").isVisible().catch(() => false);
    if (isError) {
      console.info(`[external-media] ${label}: ${expectedSrc} (player-error)`);
      return "error" as const;
    }
    const readyState = await frame.evaluate(() => document.readyState).catch(() => "unknown");
    console.info(`[external-media] ${label}: ${expectedSrc} (loaded, readyState=${readyState})`);
    return "ready" as const;
  } catch {
    console.info(`[external-media] ${label}: ${expectedSrc} (load-timeout)`);
    return "timeout" as const;
  }
}

async function assertVideoIframeLayout(
  iframe: Locator,
  page: Page,
  expectedSrc: string,
  label: string
) {
  await expect(iframe, `${label} should be visible`).toBeVisible();
  await expect(iframe, `${label} should use expected embed src`).toHaveAttribute("src", expectedSrc);
  const box = await iframe.boundingBox();
  const vp = page.viewportSize();
  expect(box, `${label} should have bounding box`).not.toBeNull();
  expect(vp, "viewport size should be defined").not.toBeNull();
  if (!box || !vp) return;
  expect(box.width, `${label} width > 0`).toBeGreaterThan(0);
  expect(box.height, `${label} height > 0`).toBeGreaterThan(0);
  expect(box.width / box.height, `${label} aspect ratio 16:9`).toBeCloseTo(16 / 9, 1);
  expect(box.x, `${label} left edge in viewport`).toBeGreaterThanOrEqual(-1);
  expect(box.x + box.width, `${label} right edge in viewport`).toBeLessThanOrEqual(vp.width + 1);
}

for (const { width, height, hasTouch } of VIEWPORTS) {
  test.describe(`responsive ${width}x${height}`, () => {
    test.use({
      viewport: { width, height },
      hasTouch,
      reducedMotion: "reduce",
    });

    test("home layout, anchors, and full page", async ({ page }, testInfo) => {
      await page.goto("/#home");
      const heading = page.getByRole("heading", { name: "PERMANENT LICENSE" });
      await assertHeadingLegible(heading, `home ${width}x${height}`);
      await expect(page.locator(".intro-loader")).toBeHidden();
      await expect(page.locator(".star-intro")).toBeHidden();

      await assertNoHorizontalOverflow(page, `home ${width}x${height}`);

      const projectList = page.getByRole("list", { name: "Project collection" });
      await assertControlActionable(
        projectList.getByRole("button", { name: /Foxy Scout/i }),
        page,
        `home Foxy Scout ${width}x${height}`
      );
      await assertControlActionable(
        page.getByRole("button", { name: /SiteFit/i }),
        page,
        `home SiteFit ${width}x${height}`
      );

      await page.evaluate(() => window.scrollTo(0, 0));
      await waitForImages(page);
      await waitForSettledAnimations(page);
      await saveScreenshot(page, testInfo, `${width}-home`, { fullPage: true });
    });

    test("interests layout and return link", async ({ page }, testInfo) => {
      await page.goto("/interests");
      await assertHeadingLegible(
        page.getByRole("heading", { name: /INTERESTS/i }),
        `interests ${width}x${height}`
      );
      const backLink = page.getByRole("link", { name: /Back to portfolio/i });
      await expect(backLink).toHaveAttribute("href", "/#home");
      await assertControlActionable(backLink, page, `interests back link ${width}x${height}`);

      await waitForImages(page.locator("#main"));
      await waitForSettledAnimations(page.locator("#main"));
      await assertNoHorizontalOverflow(page, `interests ${width}x${height}`);
      await saveScreenshot(page, testInfo, `${width}-interests`, { fullPage: true });
    });

    test("minddo case study layout and breadcrumb link", async ({ page }, testInfo) => {
      await page.goto("/projects/minddo");
      await assertHeadingLegible(
        page.getByRole("heading", { level: 1, name: /MindDo/i }),
        `minddo ${width}x${height}`
      );
      const projectsLink = page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", {
        name: /All projects/i,
      });
      await expect(projectsLink).toHaveAttribute("href", "/#projects");
      await assertControlActionable(projectsLink, page, `minddo breadcrumb ${width}x${height}`);

      await waitForImages(page);
      const demoFrame = page.locator('iframe[title="Screen recording"]');
      await assertVideoIframeLayout(
        demoFrame,
        page,
        MINDDO_DEMO_VIDEO_SRC,
        `minddo demo video ${width}x${height}`
      );
      await waitForEmbedBestEffort(
        page,
        demoFrame,
        MINDDO_DEMO_VIDEO_SRC,
        `minddo demo video ${width}x${height}`
      );
      await page.evaluate(() => window.scrollTo(0, 0));
      await waitForSettledAnimations(page);
      await assertNoHorizontalOverflow(page, `minddo ${width}x${height}`);
      await saveScreenshot(page, testInfo, `${width}-minddo`, { fullPage: true });
    });

    if (VIEWER_WIDTHS.has(width)) {
      test("project viewer open, next, and close", async ({ page }, testInfo) => {
        await page.goto("/#projects");
        const trigger = page.getByRole("list", { name: "Project collection" }).getByRole("button", {
          name: /Foxy Scout/i,
        });
        await assertControlActionable(trigger, page, `project trigger ${width}x${height}`);
        await trigger.click();

        const dialog = page.getByRole("dialog");
        await expect(dialog.getByRole("heading", { name: "Foxy Scout" })).toBeVisible();
        await expect(dialog.getByText("1 / 4")).toBeVisible();
        await waitForImages(dialog);
        await waitForSettledAnimations(dialog);
        await assertViewerBounds(dialog, page, `project-open ${width}x${height}`);
        await saveScreenshot(page, testInfo, `${width}-project-open`);

        await dialog.getByRole("button", { name: "Next" }).click();
        await expect(dialog.getByRole("heading", { name: "gz-metro" })).toBeVisible();
        await expect(dialog.getByText("2 / 4")).toBeVisible();
        await waitForImages(dialog);
        await waitForSettledAnimations(dialog);
        await assertViewerBounds(dialog, page, `project-next ${width}x${height}`);
        await saveScreenshot(page, testInfo, `${width}-project-next`);

        await dialog.getByRole("button", { name: "Close" }).click();
        await expect(dialog).toBeHidden();
      });

      test("photo album viewer open, next, and close", async ({ page }, testInfo) => {
        await page.goto("/#about");
        const trigger = page.getByRole("button", { name: /SiteFit/i });
        await assertControlActionable(trigger, page, `album trigger ${width}x${height}`);
        await trigger.click();

        const dialog = page.getByRole("dialog");
        await expect(dialog.getByText("1 / 2")).toBeVisible();
        await expect(dialog.getByText(/SiteFit · Medical office site plan/i)).toBeVisible();
        await waitForImages(dialog);
        await waitForSettledAnimations(dialog);
        await assertViewerBounds(dialog, page, `album-open ${width}x${height}`);
        await assertCaptionWithinDialog(dialog, `album-open ${width}x${height}`);
        await saveScreenshot(page, testInfo, `${width}-album-open`);

        await dialog.getByRole("button", { name: "Next" }).click();
        await expect(dialog.getByText("2 / 2")).toBeVisible();
        await expect(dialog.getByText(/SiteFit · Zoning/i)).toBeVisible();
        await waitForImages(dialog);
        await waitForSettledAnimations(dialog);
        await assertViewerBounds(dialog, page, `album-next ${width}x${height}`);
        await assertCaptionWithinDialog(dialog, `album-next ${width}x${height}`);
        await saveScreenshot(page, testInfo, `${width}-album-next`);

        await dialog.getByRole("button", { name: "Close" }).click();
        await expect(dialog).toBeHidden();
      });
    }
  });
}

import { expect, test, type Locator, type Page, type TestInfo } from "@playwright/test";

async function saveScreenshot(page: Page, testInfo: TestInfo, name: string) {
  await page.screenshot({
    path: `coverage/screenshots/${testInfo.project.name}/keyboard/${name}.png`,
  });
}

async function waitForImages(scope: Page | Locator) {
  const images = scope.locator("img");
  const count = await images.count();
  for (let i = 0; i < count; i++) {
    const img = images.nth(i);
    if (await img.isVisible()) {
      await expect
        .poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0))
        .toBe(true);
    }
  }
}

async function waitForSettledAnimations(scope: Page | Locator) {
  await expect
    .poll(async () => {
      if ("evaluate" in scope && typeof scope.evaluate === "function") {
        const el = scope as Locator;
        return el.evaluate((node) =>
          node.getAnimations({ subtree: true }).every((anim) => {
            const iterations = anim.effect?.getComputedTiming().iterations ?? 1;
            return !Number.isFinite(iterations) || anim.playState === "finished";
          })
        );
      }
      return (scope as Page).evaluate(() =>
        document.getAnimations().every((anim) => {
          const iterations = anim.effect?.getComputedTiming().iterations ?? 1;
          return !Number.isFinite(iterations) || anim.playState === "finished";
        })
      );
    })
    .toBe(true);
}

function focusKey(browserName: string, reverse = false): string {
  const base = browserName === "webkit" && process.platform === "darwin" ? "Alt+Tab" : "Tab";
  return reverse ? `Shift+${base}` : base;
}

async function tabTo(
  page: Page,
  target: Locator,
  browserName: string,
  reverse = false,
  maxSteps = 80
) {
  const key = focusKey(browserName, reverse);
  for (let i = 0; i < maxSteps; i++) {
    if (await target.evaluate((el) => el === document.activeElement)) return;
    await page.keyboard.press(key);
  }
  await expect(target).toBeFocused();
}

async function assertVisibleFocus(page: Page, target: Locator) {
  await expect(target).toBeFocused();
  const state = await target.evaluate((el) => {
    const style = getComputedStyle(el);
    const rect = el.getBoundingClientRect();
    const outlineWidth = parseFloat(style.outlineWidth) || 0;
    const outlineVisible =
      style.outlineStyle !== "none" &&
      outlineWidth > 0 &&
      style.outlineColor !== "transparent" &&
      style.outlineColor !== "rgba(0, 0, 0, 0)";
    const inViewport =
      rect.width > 0 &&
      rect.height > 0 &&
      rect.bottom > 0 &&
      rect.right > 0 &&
      rect.top < window.innerHeight &&
      rect.left < window.innerWidth;
    return {
      outlineStyle: style.outlineStyle,
      outlineWidth,
      outlineColor: style.outlineColor,
      outlineVisible,
      inViewport,
      rect: { top: rect.top, left: rect.left, bottom: rect.bottom, right: rect.right },
      viewport: { width: window.innerWidth, height: window.innerHeight },
    };
  });
  expect(state.inViewport, `Expected focused element in viewport: ${JSON.stringify(state)}`).toBe(true);
  expect(state.outlineVisible, `Expected visible focus outline: ${JSON.stringify(state)}`).toBe(true);
  await page.evaluate(() => {});
}

async function assertFocusTrappedInDialog(
  page: Page,
  dialog: Locator,
  browserName: string,
  steps = 12
) {
  const activeState = () =>
    dialog.evaluate((el) => {
      const active = document.activeElement;
      const inDialog = active !== null && (active === el || el.contains(active));
      const isDocumentSentinel = active === null || active === document.body;
      return {
        inDialog,
        isDocumentSentinel,
        tag: active?.tagName ?? "NULL",
        label:
          active instanceof HTMLElement
            ? `${active.tagName}:${active.getAttribute("aria-label") ?? active.textContent?.trim() ?? ""}`
            : "",
      };
    });

  const initial = await activeState();
  expect(initial.inDialog, `Expected initial focus inside dialog, got ${initial.tag}`).toBe(true);

  const visitedForward = new Set<string>();
  const forwardKey = focusKey(browserName, false);
  for (let i = 0; i < steps; i++) {
    await page.keyboard.press(forwardKey);
    const state = await activeState();
    expect(
      state.inDialog || state.isDocumentSentinel,
      `Focus escaped dialog to background element on ${forwardKey} step ${i + 1}: ${state.label}`
    ).toBe(true);
    if (state.inDialog) visitedForward.add(state.label);
  }
  expect(visitedForward.size, "Expected Tab to cycle through multiple dialog controls").toBeGreaterThan(1);

  const visitedBackward = new Set<string>();
  const backwardKey = focusKey(browserName, true);
  for (let i = 0; i < steps; i++) {
    await page.keyboard.press(backwardKey);
    const state = await activeState();
    expect(
      state.inDialog || state.isDocumentSentinel,
      `Focus escaped dialog to background element on ${backwardKey} step ${i + 1}: ${state.label}`
    ).toBe(true);
    if (state.inDialog) visitedBackward.add(state.label);
  }
  expect(
    visitedBackward.size,
    "Expected Shift+Tab to cycle through multiple dialog controls"
  ).toBeGreaterThan(1);
}

const skipRoutes = [
  { name: "home", path: "/" },
  { name: "interests", path: "/interests" },
  { name: "minddo", path: "/projects/minddo" },
] as const;

for (const route of skipRoutes) {
  test(`skip link moves to #main with visible focus on ${route.path}`, async ({
    page,
    browserName,
  }, testInfo) => {
    await page.goto(route.path);
    if (route.path === "/") {
      await expect(page.locator("html")).not.toHaveClass(/intro-is-pending/, { timeout: 10_000 });
      await expect(page.locator(".travel-portfolio")).not.toHaveClass(/intro-is-(loading|playing)/, {
        timeout: 10_000,
      });
    }

    const skipLink = page.getByRole("link", { name: "Skip to content" });
    await tabTo(page, skipLink, browserName);
    await assertVisibleFocus(page, skipLink);
    if (route.path === "/interests") {
      await waitForImages(page.locator("#main"));
      await waitForSettledAnimations(page.locator("#main"));
      await assertVisibleFocus(page, skipLink);
    }
    await saveScreenshot(page, testInfo, `${route.name}-skip`);

    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(new RegExp(`${route.path === "/" ? "/" : route.path}#main$`));

    const main = page.locator("#main");
    await expect(main).toBeAttached();
    await page.keyboard.press(focusKey(browserName));
    const focusInsideMain = await main.evaluate((el) => {
      const active = document.activeElement;
      return active === el || el.contains(active);
    });
    expect(focusInsideMain, "Expected next Tab after skip link to land inside #main").toBe(true);
  });
}

test("reduced motion preserves keyboard access without intro overlay", async ({
  page,
  browserName,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "PERMANENT LICENSE" })).toBeVisible();
  await expect(page.locator(".intro-loader")).toBeHidden();
  await expect(page.locator(".star-intro")).toBeHidden();

  const skipLink = page.getByRole("link", { name: "Skip to content" });
  await tabTo(page, skipLink, browserName);
  await assertVisibleFocus(page, skipLink);
});

test("interests stickers support keyboard select, swap, undo, and Escape", async ({
  page,
  browserName,
}, testInfo) => {
  await page.goto("/interests");
  await waitForImages(page.locator("#main"));
  await waitForSettledAnimations(page.locator("#main"));

  const status = page.getByRole("status");
  const swapButton = page.getByRole("button", { name: "Swap" });
  const undoButton = page.getByRole("button", { name: "Undo" });
  const firstSticker = page.getByRole("button", { name: "Soccer" });
  const secondSticker = page.getByRole("button", { name: "Spurs" });

  await expect(undoButton).toBeDisabled();
  await tabTo(page, firstSticker, browserName);
  await assertVisibleFocus(page, firstSticker);

  await page.keyboard.press("Enter");
  await expect(firstSticker).toHaveAttribute("aria-pressed", "true");
  await expect(swapButton).toHaveAttribute("aria-pressed", "true");
  await expect(status).toContainText("Selected Soccer");
  await waitForSettledAnimations(page.locator("#main"));
  await saveScreenshot(page, testInfo, "sticker");

  await page.keyboard.press("Escape");
  await expect(firstSticker).toHaveAttribute("aria-pressed", "false");
  await expect(swapButton).toHaveAttribute("aria-pressed", "false");
  await expect(status).toContainText("Swap cancelled.");
  await expect(firstSticker).toBeFocused();

  await page.keyboard.press("Space");
  await expect(firstSticker).toHaveAttribute("aria-pressed", "true");
  await tabTo(page, secondSticker, browserName);
  await page.keyboard.press("Enter");
  await expect(status).toContainText("Swapped Soccer and Spurs.");
  await expect(undoButton).toBeEnabled();

  const firstStickerLabelAfterSwap = await page
    .locator("[data-scrap='0'] [data-sticker]")
    .getAttribute("aria-label");
  expect(firstStickerLabelAfterSwap).toBe("Spurs");

  await tabTo(page, undoButton, browserName, true);
  await assertVisibleFocus(page, undoButton);
  await page.keyboard.press("Enter");
  await expect(status).toContainText("Reverted last reorder.");

  const firstStickerLabelAfterUndo = await page
    .locator("[data-scrap='0'] [data-sticker]")
    .getAttribute("aria-label");
  expect(firstStickerLabelAfterUndo).toBe("Soccer");
});

test("project viewer supports keyboard open, focus trap, arrows, and Escape restore", async ({
  page,
  browserName,
}, testInfo) => {
  await page.goto("/#projects");
  const trigger = page.getByRole("list", { name: "Project collection" }).getByRole("button", {
    name: /Foxy Scout/i,
  });
  await tabTo(page, trigger, browserName);
  await assertVisibleFocus(page, trigger);
  await page.keyboard.press("Enter");

  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("heading", { name: "Foxy Scout" })).toBeVisible();
  await expect(dialog.getByText("1 / 4")).toBeVisible();
  await waitForImages(dialog);
  await waitForSettledAnimations(dialog);
  await saveScreenshot(page, testInfo, "project-open");

  await assertFocusTrappedInDialog(page, dialog, browserName);

  await page.keyboard.press("ArrowRight");
  await expect(dialog.getByRole("heading", { name: "gz-metro" })).toBeVisible();
  await expect(dialog.getByText("2 / 4")).toBeVisible();
  await waitForImages(dialog);
  await waitForSettledAnimations(dialog);
  await saveScreenshot(page, testInfo, "project-next");

  await page.keyboard.press("ArrowLeft");
  await expect(dialog.getByRole("heading", { name: "Foxy Scout" })).toBeVisible();
  await expect(dialog.getByText("1 / 4")).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await assertVisibleFocus(page, trigger);
  await saveScreenshot(page, testInfo, "project-closed");
});

test("photo album viewer supports keyboard open, focus trap, arrows, and Escape restore", async ({
  page,
  browserName,
}, testInfo) => {
  await page.goto("/#about");
  const trigger = page.getByRole("button", { name: /SiteFit/i });
  await tabTo(page, trigger, browserName);
  await assertVisibleFocus(page, trigger);
  await page.keyboard.press("Space");

  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText("1 / 2")).toBeVisible();
  await expect(dialog.getByText(/SiteFit · Medical office site plan/i)).toBeVisible();
  await waitForImages(dialog);
  await waitForSettledAnimations(dialog);
  await saveScreenshot(page, testInfo, "album-open");

  await assertFocusTrappedInDialog(page, dialog, browserName);

  await page.keyboard.press("ArrowRight");
  await expect(dialog.getByText("2 / 2")).toBeVisible();
  await expect(dialog.getByText(/SiteFit · Zoning/i)).toBeVisible();
  await waitForImages(dialog);
  await waitForSettledAnimations(dialog);
  await saveScreenshot(page, testInfo, "album-next");

  await page.keyboard.press("ArrowLeft");
  await expect(dialog.getByText("1 / 2")).toBeVisible();
  await expect(dialog.getByText(/SiteFit · Medical office site plan/i)).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await assertVisibleFocus(page, trigger);
  await saveScreenshot(page, testInfo, "album-closed");
});

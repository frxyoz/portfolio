import { expect, test, type Locator, type Page, type TestInfo } from "@playwright/test";

async function saveScreenshot(page: Page, testInfo: TestInfo, name: string) {
  await page.screenshot({
    path: `coverage/screenshots/${testInfo.project.name}/performance/${name}.png`,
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

async function waitForIntroComplete(page: Page) {
  await expect(page.locator("html")).not.toHaveClass(/intro-is-pending/, { timeout: 10_000 });
  await expect(page.locator(".travel-portfolio")).not.toHaveClass(/intro-is-(loading|playing)/, {
    timeout: 10_000,
  });
}

test("idle then wheel scroll, settle, scroll again, open/close viewer, navigate to interests and return", async ({
  page,
}, testInfo) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await waitForIntroComplete(page);

  const heading = page.getByRole("heading", { name: "PERMANENT LICENSE" });
  await expect(heading).toBeVisible();
  await expect(page.locator(".intro-loader")).toBeHidden();
  await expect(page.locator(".star-intro")).toBeHidden();
  await waitForImages(page.locator("#home"));
  await saveScreenshot(page, testInfo, "home");

  // Idle briefly, then wheel scroll down toward projects.
  const initialY = await page.evaluate(() => window.scrollY);
  await page.mouse.wheel(0, 700);
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBeGreaterThan(initialY + 100);

  // Let scroll settle, then confirm scrolling again still moves the page.
  await page.waitForTimeout(600);
  const settledY = await page.evaluate(() => window.scrollY);
  await page.mouse.wheel(0, 450);
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBeGreaterThan(settledY + 100);

  const projectList = page.getByRole("list", { name: "Project collection" });
  const foxyButton = projectList.getByRole("button", { name: /Foxy Scout/i });
  await foxyButton.scrollIntoViewIfNeeded();
  await expect(foxyButton).toBeVisible();
  await waitForImages(projectList);
  await waitForSettledAnimations(page.locator("#projects"));
  await saveScreenshot(page, testInfo, "projects");

  // Open project viewer and verify background scrolling is locked.
  await foxyButton.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog).toHaveAttribute("open", "");
  await expect(dialog.getByRole("heading", { name: "Foxy Scout" })).toBeVisible();
  await expect(dialog.getByText("1 / 4")).toBeVisible();

  const lockedScrollY = await page.evaluate(() => window.scrollY);
  await page.mouse.wheel(0, 500);
  await page.waitForTimeout(300);
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBe(lockedScrollY);

  await waitForImages(dialog);
  await waitForSettledAnimations(dialog);
  await saveScreenshot(page, testInfo, "viewer");

  await dialog.getByRole("button", { name: "Close" }).click();
  await expect(dialog).toBeHidden();

  // Navigate to Interests via the pocket link and confirm sticker images load.
  const interestsLink = page.getByRole("link", { name: /Interests/i });
  await interestsLink.scrollIntoViewIfNeeded();
  await waitForImages(interestsLink);
  await interestsLink.click();

  await expect(page).toHaveURL(/\/interests$/);
  await expect(page.getByRole("heading", { name: /INTERESTS/i })).toBeVisible();
  await waitForImages(page.locator("#main"));
  await waitForSettledAnimations(page.locator("#main"));
  await saveScreenshot(page, testInfo, "interests");

  // Return to portfolio and verify unobstructed ID.
  const backLink = page.getByRole("link", { name: /Back to portfolio/i });
  await backLink.click();
  await expect(page).toHaveURL(/\/#home$/);
  await expect(page.getByRole("heading", { name: "PERMANENT LICENSE" })).toBeVisible();
  await expect(page.locator(".intro-loader")).toBeHidden();
  await expect(page.locator(".star-intro")).toBeHidden();
  await waitForImages(page.locator("#home"));
  await saveScreenshot(page, testInfo, "return");
});

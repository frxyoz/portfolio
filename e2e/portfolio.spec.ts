import { expect, test, type Locator, type Page, type TestInfo } from "@playwright/test";

const INTRO_CLASSES = ["intro-is-pending", "intro-is-loading", "intro-is-playing"] as const;

async function saveScreenshot(page: Page, testInfo: TestInfo, name: string) {
  await page.screenshot({
    path: `coverage/screenshots/${testInfo.project.name}/${name}.png`,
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

async function trackIntroClasses(page: Page) {
  await page.evaluate((classes) => {
    const seen = new Set<string>();
    const record = (el: Element | null) => {
      if (!el) return;
      for (const name of classes) {
        if (el.classList.contains(name)) seen.add(name);
      }
    };
    record(document.documentElement);
    record(document.querySelector(".travel-portfolio"));

    const observer = new MutationObserver((records) => {
      for (const rec of records) {
        if (rec.type === "attributes" && rec.target instanceof Element) {
          record(rec.target);
        } else if (rec.type === "childList") {
          for (const node of rec.addedNodes) {
            if (!(node instanceof Element)) continue;
            record(node);
            record(node.querySelector(".travel-portfolio"));
          }
        }
      }
    });
    observer.observe(document, {
      attributes: true,
      attributeFilter: ["class"],
      childList: true,
      subtree: true,
    });

    (window as unknown as { __readIntroClasses: () => string[] }).__readIntroClasses = () => {
      record(document.documentElement);
      record(document.querySelector(".travel-portfolio"));
      observer.disconnect();
      return [...seen];
    };
  }, INTRO_CLASSES);
}

test("fresh home visit runs the intro and reveals the unobstructed ID", async ({ page }, testInfo) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });

  const loaderOrCurtain = page.locator(".intro-loader, .star-intro");
  await expect(loaderOrCurtain.first()).toBeAttached();
  await expect(
    page.locator("html.intro-is-pending, .travel-portfolio.intro-is-loading, .travel-portfolio.intro-is-playing").first()
  ).toBeAttached();
  await saveScreenshot(page, testInfo, "intro");

  await expect(page.locator("html")).not.toHaveClass(/intro-is-pending/, { timeout: 10_000 });
  await expect(page.locator(".travel-portfolio")).not.toHaveClass(/intro-is-(loading|playing)/, {
    timeout: 10_000,
  });

  const heading = page.getByRole("heading", { name: "PERMANENT LICENSE" });
  await expect(heading).toBeVisible();
  await expect(page.locator(".intro-loader")).toBeHidden();
  await expect(page.locator(".star-intro")).toBeHidden();
  await waitForImages(page.locator("#home"));
  await saveScreenshot(page, testInfo, "home");
});

test("reduced motion skips the intro", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript((classes) => {
    const seen = new Set<string>();
    const record = (el: Element | null) => {
      if (!el) return;
      for (const name of classes) {
        if (el.classList.contains(name)) seen.add(name);
      }
    };
    const observer = new MutationObserver((records) => {
      for (const rec of records) {
        if (rec.type === "attributes" && rec.target instanceof Element) {
          record(rec.target);
        } else if (rec.type === "childList") {
          for (const node of rec.addedNodes) {
            if (!(node instanceof Element)) continue;
            record(node);
            record(node.querySelector(".travel-portfolio"));
          }
        }
      }
    });
    observer.observe(document, {
      attributes: true,
      attributeFilter: ["class"],
      childList: true,
      subtree: true,
    });
    (window as unknown as { __readIntroClasses: () => string[] }).__readIntroClasses = () => {
      record(document.documentElement);
      record(document.querySelector(".travel-portfolio"));
      observer.disconnect();
      return [...seen];
    };
  }, INTRO_CLASSES);

  await page.goto("/");
  await expect(page.getByRole("heading", { name: "PERMANENT LICENSE" })).toBeVisible();
  await expect(page.locator(".intro-loader")).toBeHidden();
  await expect(page.locator(".star-intro")).toBeHidden();

  const seen = await page.evaluate(() =>
    (window as unknown as { __readIntroClasses: () => string[] }).__readIntroClasses()
  );
  expect(seen).toEqual([]);
});

test("returning from interests reaches visible home without replaying the intro", async ({ page }, testInfo) => {
  await page.goto("/interests");
  await expect(page.getByRole("heading", { name: /INTERESTS/i })).toBeVisible();
  const backLink = page.getByRole("link", { name: /Back to portfolio/i });
  await expect(backLink).toHaveAttribute("href", "/#home");
  await waitForImages(page.locator("#main"));
  await waitForSettledAnimations(page.locator("#main"));
  await saveScreenshot(page, testInfo, "interests");

  await trackIntroClasses(page);
  await backLink.click();

  await expect(page).toHaveURL(/\/#home$/);
  await expect(page.getByRole("heading", { name: "PERMANENT LICENSE" })).toBeVisible();
  await expect(page.locator(".intro-loader")).toBeHidden();
  await expect(page.locator(".star-intro")).toBeHidden();

  const seen = await page.evaluate(() =>
    (window as unknown as { __readIntroClasses: () => string[] }).__readIntroClasses()
  );
  expect(seen).toEqual([]);

  await waitForImages(page.locator("#home"));
  await saveScreenshot(page, testInfo, "return");
});

test("returning from MindDo reaches the projects section", async ({ page }, testInfo) => {
  await page.goto("/projects/minddo");
  await expect(page.getByRole("heading", { level: 1, name: /MindDo/i })).toBeVisible();
  await saveScreenshot(page, testInfo, "minddo");

  const projectsLink = page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", {
    name: /All projects/i,
  });
  await expect(projectsLink).toHaveAttribute("href", "/#projects");
  await projectsLink.click();

  await expect(page).toHaveURL(/\/#projects$/);
  const projectList = page.getByRole("list", { name: "Project collection" });
  await expect(projectList).toBeVisible();
  await expect(projectList.getByRole("button", { name: /Foxy Scout/i })).toBeVisible();
  await waitForImages(projectList);
  await saveScreenshot(page, testInfo, "projects");
});

test("project viewer opens, navigates, and closes", async ({ page }, testInfo) => {
  await page.goto("/#projects");
  const trigger = page.getByRole("list", { name: "Project collection" }).getByRole("button", {
    name: /Foxy Scout/i,
  });
  await trigger.click();

  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("heading", { name: "Foxy Scout" })).toBeVisible();
  await expect(dialog.getByText("1 / 4")).toBeVisible();
  await waitForImages(dialog);
  await waitForSettledAnimations(dialog);
  await saveScreenshot(page, testInfo, "project-open");

  await dialog.getByRole("button", { name: "Next" }).click();
  await expect(dialog.getByRole("heading", { name: "gz-metro" })).toBeVisible();
  await expect(dialog.getByText("2 / 4")).toBeVisible();
  await waitForImages(dialog);
  await waitForSettledAnimations(dialog);
  await saveScreenshot(page, testInfo, "project-next");

  await dialog.getByRole("button", { name: "Previous" }).click();
  await expect(dialog.getByRole("heading", { name: "Foxy Scout" })).toBeVisible();
  await expect(dialog.getByText("1 / 4")).toBeVisible();

  await dialog.getByRole("button", { name: "Close" }).click();
  await expect(dialog).toBeHidden();
});

test("photo album viewer opens, navigates, and closes", async ({ page }, testInfo) => {
  await page.goto("/#about");
  const trigger = page.getByRole("button", { name: /SiteFit/i });
  await trigger.click();

  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText("1 / 2")).toBeVisible();
  await expect(dialog.getByText(/SiteFit · Medical office site plan/i)).toBeVisible();
  await waitForImages(dialog);
  await waitForSettledAnimations(dialog);
  await saveScreenshot(page, testInfo, "album-open");

  await dialog.getByRole("button", { name: "Next" }).click();
  await expect(dialog.getByText("2 / 2")).toBeVisible();
  await expect(dialog.getByText(/SiteFit · Zoning/i)).toBeVisible();
  await waitForImages(dialog);
  await waitForSettledAnimations(dialog);
  await saveScreenshot(page, testInfo, "album-next");

  await dialog.getByRole("button", { name: "Previous" }).click();
  await expect(dialog.getByText("1 / 2")).toBeVisible();
  await expect(dialog.getByText(/SiteFit · Medical office site plan/i)).toBeVisible();

  await dialog.getByRole("button", { name: "Close" }).click();
  await expect(dialog).toBeHidden();
});

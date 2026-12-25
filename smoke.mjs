import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: process.platform === "win32" ? "chrome" : undefined,
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage();
  p.setDefaultTimeout(15000);
  p.on("pageerror", (e) => console.log(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") console.log(m.text());
  });
  const base = process.env.UI_URL || "http://127.0.0.1:8010";
  await p.goto(base);
  for (const width of [1440, 1280, 768, 390, 375]) {
    await p.setViewportSize({ width, height: 950 });
    await p.waitForSelector("h1");
    if (width === 1440) await p.waitForTimeout(2800);
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    if ([1280, 390].includes(width))
      await p.screenshot({ path: ".private/ui" + width + ".jpg" });
  }
  await p.getByText("Open workspace").click();
  await p.getByText("contributor", { exact: true }).click();
  await p.waitForURL("**/dashboard");
  await p.getByText("New review").click();
  await p.locator("input[type=file]").setInputFiles("fixtures/rings.png");
  await p.getByText("Continue").click();
  await p.waitForSelector("[name=source]");
  assert(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  );
  for (const field of [
    "source",
    "region",
    "channel",
    "purpose",
    "brand",
    "campaign",
    "audience",
    "owner",
    "restrictions",
  ])
    await p.locator("[name=" + field + "]").fill("Synthetic demo");
  for (const [field, v] of Object.entries({
    ai: "No",
    voice: "No speech",
    license: "Owned",
  }))
    await p.locator("[name=" + field + "]").selectOption(v);
  await p.getByText("Continue").click();
  await p.locator("input[type=checkbox]").check();
  await p.getByText("Submit for analysis").click();
  await p.getByText("COMPLETE", { exact: true }).waitFor({ timeout: 45000 });
  await p.getByText("SHA-256", { exact: true }).waitFor();
  assert(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  );
  await p.screenshot({ path: ".private/case.jpg" });
  await p.setViewportSize({ width: 1280, height: 900 });
  await p.getByText("Dashboard", { exact: true }).click();
  await p.getByText("Total assets", { exact: false }).waitFor();
  await p.screenshot({ path: ".private/dashboard.jpg" });
  await p.getByRole("button", { name: /sign out/i }).click();
  await p.waitForURL(base + "/");
  await p.goto(base + "/login");
  await p.getByText("admin", { exact: true }).click();
  await p.getByText("Policies", { exact: true }).click();
  await p.getByText("Add rule", { exact: true }).click();
  await p.getByText(/New rule · flag/).click();
  await p.getByText("preview", { exact: true }).click();
  await p
    .locator("pre")
    .filter({ hasText: "Publication context recorded" })
    .first()
    .waitFor();
  console.log("UI smoke passed");
} finally {
  await browser.close();
}

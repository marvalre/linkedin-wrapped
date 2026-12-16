const { chromium } = require("playwright"),
  fs = require("fs");
(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
    });
    await page.goto(
      require("url").pathToFileURL(process.cwd() + "/Wrapped.html").href,
    );
    await page.evaluate(() => document.fonts.ready);
    for (let i = 0; i < 10; i++) {
      if ((await page.locator("section.active").count()) !== 1)
        throw Error("slide");
      await page.keyboard.press("ArrowRight");
    }
    await page.click("#explore");
    for (let i = 0; i < 4; i++) {
      await page.selectOption("select", { index: i });
      if ((await page.locator("#grid button").count()) !== 350)
        throw Error("Missing days");
      await page.locator("#grid button").last().click();
      if (!(await page.innerText("#readout")).includes("Dec 16"))
        throw Error("Date");
    }
    await page.click("#close");
    for (const width of [320, 390, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      await page.evaluate(
        () =>
          new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
          ),
      );
      if (await page.evaluate(() => document.body.scrollWidth > innerWidth))
        throw Error("Overflow " + width);
    }
    await page.emulateMedia({ media: "print" });
    await page.pdf({
      path: "Marcelo-Wrapped.pdf",
      preferCSSPageSize: true,
      printBackground: true,
    });
    const checks = await page.locator("section").evaluateAll((a) =>
      a.map((s) => [
        s.scrollWidth,
        s.lastElementChild.getBoundingClientRect().top -
          Math.max(
            ...Array.from(s.children)
              .slice(0, -1)
              .filter((x) => !x.matches(".art"))
              .map((x) => x.getBoundingClientRect().bottom),
          ),
      ]),
    );
    if (checks.some(([, gap]) => gap < 10)) throw Error("Footer overlap");
  } finally {
    await browser.close();
  }
})();

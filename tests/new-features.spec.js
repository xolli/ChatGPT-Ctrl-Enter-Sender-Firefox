const { expect } = require("@wdio/globals");
const { setupExtension, startFixtureServer } = require("./wdio-helpers");

setupExtension();

const fixture = `<!doctype html>
<html>
<body>
  <div id="gemini-composer" contenteditable="true" role="textbox" data-lexical-editor="true"></div>
  <div data-hatch-composer-root><textarea id="muse-composer"></textarea></div>
  <div id="copilot-cloud-composer" contenteditable="true" role="textbox" data-lexical-editor="true"></div>
  <script>
    window.featureTestState = { keys: [] };
    for (const input of document.querySelectorAll("[contenteditable], textarea")) {
      input.addEventListener("keydown", (event) => {
        window.featureTestState.keys.push({
          target: event.target.id,
          shiftKey: event.shiftKey,
          trusted: event.isTrusted,
        });
      });
    }
  </script>
</body>
</html>`;

let fixtureServer;

before(async () => {
  fixtureServer = await startFixtureServer(() => fixture);
});

after(async () => {
  await fixtureServer.close();
});

async function openSite(hostname) {
  await browser.url(fixtureServer.url(hostname));
}

describe("Firefox-only upstream feature regressions", () => {
  it("maps Enter to Shift+Enter in Gemini's Lexical editor", async () => {
    await openSite("gemini.google.com");
    await (await $("#gemini-composer")).click();
    await browser.keys("Enter");

    await browser.waitUntil(async () =>
      (await browser.execute(() => window.featureTestState.keys.length)) === 1
    );
    expect(await browser.execute(() => window.featureTestState.keys[0])).toEqual({
      target: "gemini-composer",
      shiftKey: true,
      trusted: false,
    });
  });

  it("inserts a newline in Muse's textarea on Enter", async () => {
    await openSite("muse.ai");
    const composer = await $("#muse-composer");
    await composer.setValue("ab");
    await browser.execute(() => document.querySelector("#muse-composer").setSelectionRange(1, 1));
    await browser.keys("Enter");

    expect(await composer.getValue()).toBe("a\nb");
  });

  it("maps Enter to Shift+Enter in the optional Microsoft Copilot Cloud editor", async () => {
    await openSite("copilot.cloud.microsoft");
    await (await $("#copilot-cloud-composer")).click();
    await browser.keys("Enter");

    await browser.waitUntil(async () =>
      (await browser.execute(() => window.featureTestState.keys.length)) === 1
    );
    expect(await browser.execute(() => window.featureTestState.keys[0])).toEqual({
      target: "copilot-cloud-composer",
      shiftKey: true,
      trusted: false,
    });
  });
});

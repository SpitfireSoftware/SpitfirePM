// 37524: which sfLink a browser launches - ClickOnce or MSIX.
const test = require("node:test");
const assert = require("node:assert/strict");
const { loadClassicPage, waitForGlobalClient } = require("./helpers/classic-page.js");

const pages = [];
function page(options) {
    const p = loadClassicPage(options);
    pages.push(p);
    return p;
}
test.after(() => { for (const p of pages) p.close(); });

test("sfLinkMode: a server without sfLinkClickOnce is ClickOnce, even when the user chose MSIX", async () => {
    const p = page();
    const client = await waitForGlobalClient(p);
    client.SetsfLinkChoice("MSIX");
    assert.equal(client.sfLinkMode(), "ClickOnce");
    assert.equal(client.sfLinkChoiceAllowed(), false);
});

test("sfLinkMode: ClickOnce published follows the user's choice, ClickOnce by default", async () => {
    const p = page();
    const client = await waitForGlobalClient(p);
    client.SetPageContextValue("sfLinkClickOnce", true);
    assert.equal(client.sfLinkChoiceAllowed(), true);
    assert.equal(client.GetsfLinkChoice(), "ClickOnce", "nothing stored yet");
    assert.equal(client.sfLinkMode(), "ClickOnce");
    client.SetsfLinkChoice("MSIX");
    assert.equal(p.window.localStorage.getItem("sfLinkChoice"), "MSIX");
    assert.equal(client.sfLinkMode(), "MSIX");
    client.SetsfLinkChoice("ClickOnce");
    assert.equal(client.sfLinkMode(), "ClickOnce");
});

test("sfLinkMode: ClickOnce no longer published is MSIX whatever the user chose", async () => {
    const p = page();
    const client = await waitForGlobalClient(p);
    client.SetPageContextValue("sfLinkClickOnce", false);
    client.SetsfLinkChoice("ClickOnce");
    assert.equal(client.sfLinkMode(), "MSIX");
    assert.equal(client.sfLinkChoiceAllowed(), false);
});

test("sfLinkStarted cancels a pending start wait", async () => {
    const p = page();
    const client = await waitForGlobalClient(p);
    const S = p.exports.sfRestClient;
    client.sfLinkAwaitStart();
    assert.ok(S._sfLinkStartTimerID, "waiting for sfLink");
    client.sfLinkStarted();
    assert.equal(S._sfLinkStartTimerID, undefined, "wait cancelled");
});

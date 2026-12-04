// 37524: which sfLink a browser launches - ClickOnce (Classic) or MSIX (New).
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

test("sfLinkMode: a server without sfLinkClickOnce is Classic, even when the user chose New", async () => {
    const p = page();
    const client = await waitForGlobalClient(p);
    client.SetsfLinkChoice("New");
    assert.equal(client.sfLinkMode(), "Classic");
    assert.equal(client.sfLinkChoiceAllowed(), false);
});

test("sfLinkMode: ClickOnce published follows the user's choice, Classic by default", async () => {
    const p = page();
    const client = await waitForGlobalClient(p);
    client.SetPageContextValue("sfLinkClickOnce", true);
    assert.equal(client.sfLinkChoiceAllowed(), true);
    assert.equal(client.GetsfLinkChoice(), "Classic", "nothing stored yet");
    assert.equal(client.sfLinkMode(), "Classic");
    client.SetsfLinkChoice("New");
    assert.equal(p.window.localStorage.getItem("sfLinkChoice"), "New");
    assert.equal(client.sfLinkMode(), "New");
    client.SetsfLinkChoice("Classic");
    assert.equal(client.sfLinkMode(), "Classic");
});

test("sfLinkMode: ClickOnce no longer published is New whatever the user chose", async () => {
    const p = page();
    const client = await waitForGlobalClient(p);
    client.SetPageContextValue("sfLinkClickOnce", false);
    client.SetsfLinkChoice("Classic");
    assert.equal(client.sfLinkMode(), "New");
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

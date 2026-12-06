// Smoke tests: each one opens a real screen and checks the main thing a user sees.
// The app shows each screen inside one iframe (id="screen"), so checks go through frameLocator.
const { test, expect } = require("@playwright/test");

const screen = (page) => page.frameLocator("#screen");

// Fail a test if the page throws an uncaught error
test.beforeEach(async ({ page }) => {
  page.on("pageerror", (err) => {
    throw new Error("Uncaught page error: " + err.message);
  });
});

test("home screen shows the heading, four tiles and the bottom bar", async ({ page }) => {
  await page.goto("/index.html#Main.dc.html");
  const f = screen(page);
  await expect(f.locator("h1")).toHaveText("वैयावृत्य");
  for (const tile of ["आहार और विहार", "औषधि और स्वास्थ्य", "शास्त्र और सामग्री", "अन्य वैयावृत्य"]) {
    await expect(f.getByText(tile, { exact: true })).toBeVisible();
  }
  for (const tab of ["होम", "साधु", "अनुरोध"]) {
    await expect(f.locator("nav").getByText(tab, { exact: true })).toBeVisible();
  }
});

test("sadhu search lists all sadhus, filters, selects and clears", async ({ page }) => {
  await page.goto("/index.html#Request-Medicine-Search.dc.html");
  const f = screen(page);
  const search = f.getByLabel("साधु का नाम खोजें");
  await search.click();

  // All 22 sadhus are listed when the search is empty
  const rows = f.locator("button:has(img), button:has(span)").filter({ hasText: "श्री" });
  await expect(f.locator("button").filter({ hasText: "महाराज" }).or(f.locator("button").filter({ hasText: "माताजी" }))).toHaveCount(22);

  // Typing filters the list
  await search.fill("गुरु");
  await expect(f.locator("button").filter({ hasText: "गुरुमती" })).toBeVisible();
  await expect(f.locator("button").filter({ hasText: "समयसागर" })).toBeHidden();

  // Picking a name fills the field
  await f.locator("button").filter({ hasText: "गुरुमती" }).click();
  await expect(search).toHaveValue("आर्यिका श्री गुरुमती माताजी");

  // The × button clears the field
  await f.getByRole("button", { name: "साफ़ करें" }).first().click();
  await expect(search).toHaveValue("");
});

test("medicine request is saved and shows on the tracking screen", async ({ page }) => {
  await page.goto("/index.html#Request-Medicine-Search.dc.html");
  const f = screen(page);

  // Medicine name from the on-page list
  const med = f.getByLabel("दवा या वस्तु का नाम");
  await med.click();
  await med.fill("त्रिफला");
  await f.locator("button").filter({ hasText: "त्रिफला चूर्ण" }).click();
  await expect(med).toHaveValue("त्रिफला चूर्ण");

  // Quantity chip, then submit
  await f.locator("button").filter({ hasText: "100 gms" }).click();
  await f.getByRole("link", { name: "अनुरोध भेजें" }).click();

  // The tracking screen shows the saved request
  await expect(page).toHaveURL(/#Track-Medicine\.dc\.html$/);
  await expect(f.getByText(/SS-2026-\d{4}/).first()).toBeVisible();
  await expect(f.getByText("त्रिफला चूर्ण, 100 gms")).toBeVisible();
});

test("profile screen opens with the sadhu's name and a request link", async ({ page }) => {
  await page.goto("/index.html#Profile-s1.dc.html");
  const f = screen(page);
  await expect(f.getByRole("heading", { name: "आचार्य श्री समयसागर जी महाराज" })).toBeVisible();
  await expect(f.getByRole("link", { name: "अनुरोध करें" })).toBeVisible();
});

test("bottom bar moves between screens", async ({ page }) => {
  await page.goto("/index.html#Profile-s1.dc.html");
  const f = screen(page);
  await f.locator("nav").getByText("अनुरोध", { exact: true }).click();
  await expect(page).toHaveURL(/#Request\.dc\.html$/);
  await f.locator("nav").getByText("होम", { exact: true }).click();
  await expect(page).toHaveURL(/#Main\.dc\.html$/);
});

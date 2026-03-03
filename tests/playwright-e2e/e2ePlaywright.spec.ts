import { test, expect, type Page } from "@playwright/test";
import path from "node:path";
import fs from "node:fs";

test.describe.configure({ mode: 'parallel' });

async function testInWebIde(page: Page, folderName: string) {
  const folderPath = path.join(import.meta.dirname, folderName);
  const folderContents = fs.readdirSync(folderPath).map((fileName) => {
    return path.join(folderPath, fileName);
  });

  const asmFile = folderContents.filter((file) => file.endsWith(".asm"))[0];
  const vmFile = folderContents.filter((file) => file.endsWith(".vm"));
  const tstFile = folderContents.filter((file) => file.endsWith(".tst"))[0];
  const cmpFile = folderContents.filter((file) => file.endsWith(".cmp"))[0];
  const vmeFile = folderContents.filter((file) => file.endsWith("VME.tst"))[0];
  expect(asmFile).toBeDefined();
  expect(vmFile).toBeDefined();
  expect(vmFile.length).toBeGreaterThan(0)
  expect(tstFile).toBeDefined();
  expect(cmpFile).toBeDefined();
  expect(vmeFile).toBeDefined();

  const asmFileName = path.basename(asmFile!);
  const tstFileName = path.basename(tstFile!);
  await page.goto("https://nand2tetris.github.io/web-ide/cpu/", { waitUntil: 'domcontentloaded' });
  await page.getByRole("button", { name: "𝖷" }).click();
  await page.getByRole('article').filter({ hasText: 'Test: DefaultWarningThe test' }).getByRole('slider').fill('4');

  const asmPromise = page.waitForEvent("filechooser");
  await page.getByRole('button', { name: '📂' }).first().click();
  await page.getByRole("button", { name: "Select local file" }).click();
  const fileChooserAsm = await asmPromise;
  await fileChooserAsm.setFiles(asmFile!);
  await expect(page.getByText(asmFileName)).toBeVisible();
  await expect(page.getByRole("contentinfo")).not.toContainText("Error");

  const tstPromise = page.waitForEvent("filechooser");
  await page.getByRole('button', { name: '📂' }).nth(1).click()
  await page.getByRole("button", { name: "Select local file" }).click();
  const fileChooserTst = await tstPromise;
  await fileChooserTst.setFiles(tstFile!);
  await expect(page.getByText(`Test: ${tstFileName}`)).toBeVisible();

  const cmpPromise = page.waitForEvent("filechooser");
  await page.getByText("Compare File").click();
  await page.getByRole('button', { name: '📂' }).nth(1).click()
  await page.getByRole("button", { name: "Select local file" }).click();
  const fileChooserCmp = await cmpPromise;
  await fileChooserCmp.setFiles(cmpFile!);

  await page.getByRole('button', { name: '️⏩' }).nth(1).click();
  await expect(page.getByRole("contentinfo")).not.toContainText("Cannot execute the test without first loading an .asm or .hack file");
  await expect(page.getByRole("contentinfo")).toContainText("Simulation successful: The output file is identical to the compare file");
}

test.describe("own files", () => {
  test("SimpleEqFalse", async ({ page }) => {
    await testInWebIde(page, "SimpleEqFalse");
  });
  test("SimpleEqTrue", async ({ page }) => {
    await testInWebIde(page, "SimpleEqTrue");
  });
  test("SimpleEqTrueFalse", async ({ page }) => {
    await testInWebIde(page, "SimpleEqTrueFalse");
  });
  test("SimpleLt", async ({ page }) => {
    await testInWebIde(page, "SimpleLt");
  });
  test("SimpleLtGt", async ({ page }) => {
    await testInWebIde(page, "SimpleLtGt");
  });
});

test.describe("project @7 files", () => {
  test("BasicTest", async ({ page }) => {
    await testInWebIde(page, "vm-code/BasicTest");
  });
  test("PointerTest", async ({ page }) => {
    await testInWebIde(page, "vm-code/PointerTest");
  });
  test("SimpleAdd", async ({ page }) => {
    await testInWebIde(page, "vm-code/SimpleAdd");
  });
  test("StackTest", async ({ page }) => {
    await testInWebIde(page, "vm-code/StackTest");
  });
  test("StaticTest", async ({ page }) => {
    await testInWebIde(page, "vm-code/StaticTest");
  });
});

test.describe("project @8 files", () => {
  test("@BasicLoop", async ({ page }) => {
    await testInWebIde(page, "vm-code-project8/BasicLoop");
  });
  test("@FibonacciSeries", async ({ page }) => {
    await testInWebIde(page, "vm-code-project8/FibonacciSeries");
  });
  test("@SimpleFunction", async ({ page }) => {
    await testInWebIde(page, "vm-code-project8/SimpleFunction");
  });
  test("@FibonacciElement", async ({ page }) => {
    await testInWebIde(page, "vm-code-project8/FibonacciElement");
  });
  test("@NestedCall", async ({ page }) => {
    await testInWebIde(page, "vm-code-project8/NestedCall");
  });
  test("@StaticsTest", async ({ page }) => {
    await testInWebIde(page, "vm-code-project8/StaticsTest");
  });
});

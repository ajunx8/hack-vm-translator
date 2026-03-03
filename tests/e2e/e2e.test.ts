import { describe, test, expect } from "vitest";
import fs from "node:fs/promises";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileP = promisify(execFile);

// helper function to produce ASM code with CLI in the same folder 
// and return contents of the file to be checked
async function produceAsmWithCliGetContents(relativePathToVmFile: string) {
  const vmPath = path.join(process.cwd(), relativePathToVmFile);

  await execFileP("node", [path.resolve("dist/VMtranslator.js"), vmPath], { cwd: process.cwd() });

  const stats = await fs.stat(vmPath);
  let asmPath: string;

  if (stats.isDirectory()) {
    const dirName = path.basename(vmPath);
    asmPath = path.join(vmPath, `${dirName}.asm`);
  } else {
    asmPath = vmPath.replace(/\.vm$/, ".asm");
  }

  const asmContent = await fs.readFile(asmPath, "utf8");
  return asmContent;
}

describe("e2e: CLI - Developer Tests", () => {
  test("built CLI converts SimpleEqFalse/SimpleEq.vm to .asm", async () => {
    const asmContent = await produceAsmWithCliGetContents("tests/playwright-e2e/SimpleEqFalse/SimpleEq.vm");
    expect(asmContent.length).toBeGreaterThan(0);
  });
  test("built CLI converts SimpleEqTrue/SimpleEq.vm to .asm", async () => {
    const asmContent = await produceAsmWithCliGetContents("tests/playwright-e2e/SimpleEqTrue/SimpleEq.vm");
    expect(asmContent.length).toBeGreaterThan(0);
  });
  test("built CLI SimpleEqTrueFalse/SimpleEq.vm to .asm", async () => {
    const asmContent = await produceAsmWithCliGetContents("tests/playwright-e2e/SimpleEqTrueFalse/SimpleEq.vm");
    expect(asmContent.length).toBeGreaterThan(0);
  });
  test("built CLI SimpleLt/SimpleEq.vm to .asm", async () => {
    const asmContent = await produceAsmWithCliGetContents("tests/playwright-e2e/SimpleLt/SimpleEq.vm");
    expect(asmContent.length).toBeGreaterThan(0);
  });
  test("built CLI SimpleLtGt/SimpleEq.vm to .asm", async () => {
    const asmContent = await produceAsmWithCliGetContents("tests/playwright-e2e/SimpleLtGt/SimpleEq.vm");
    expect(asmContent.length).toBeGreaterThan(0);
  });
})

// Proper tests
describe("e2e: CLI - Project 7 Tests", () => {
  test("built CLI converts BasicTest.vm to .asm", async () => {
    const asmContent = await produceAsmWithCliGetContents("tests/playwright-e2e/vm-code/BasicTest/BasicTest.vm");
    expect(asmContent.length).toBeGreaterThan(0);
  });
  test("built CLI converts PointerTest.vm to .asm", async () => {
    const asmContent = await produceAsmWithCliGetContents("tests/playwright-e2e/vm-code/PointerTest/PointerTest.vm");
    expect(asmContent.length).toBeGreaterThan(0);
  });
  test("built CLI converts SimpleAdd.vm to .asm", async () => {
    const asmContent = await produceAsmWithCliGetContents("tests/playwright-e2e/vm-code/SimpleAdd/SimpleAdd.vm");
    expect(asmContent.length).toBeGreaterThan(0);
  });
  test("built CLI converts StackTest.vm to .asm", async () => {
    const asmContent = await produceAsmWithCliGetContents("tests/playwright-e2e/vm-code/StackTest/StackTest.vm");
    expect(asmContent.length).toBeGreaterThan(0);
  });
  test("built CLI converts StaticTest.vm to .asm", async () => {
    const asmContent = await produceAsmWithCliGetContents("tests/playwright-e2e/vm-code/StaticTest/StaticTest.vm");
    expect(asmContent.length).toBeGreaterThan(0);
  });
});

describe("e2e: CLI - Project 8 Tests", () => {
  test("built CLI converts BasicLoop.vm to .asm", async () => {
    const asmContent = await produceAsmWithCliGetContents("tests/playwright-e2e/vm-code-project8/BasicLoop/BasicLoop.vm");
    expect(asmContent.length).toBeGreaterThan(0);
  });
  test("built CLI converts FibonacciElement to .asm", async () => {
    const asmContent = await produceAsmWithCliGetContents("tests/playwright-e2e/vm-code-project8/FibonacciElement");
    expect(asmContent.length).toBeGreaterThan(0);
  });
  test("built CLI converts FibonacciSeries.vm to .asm", async () => {
    const asmContent = await produceAsmWithCliGetContents("tests/playwright-e2e/vm-code-project8/FibonacciSeries/FibonacciSeries.vm");
    expect(asmContent.length).toBeGreaterThan(0);
  });
  test("built CLI converts NestedCall to .asm", async () => {
    const asmContent = await produceAsmWithCliGetContents("tests/playwright-e2e/vm-code-project8/NestedCall/Sys.vm");
    expect(asmContent.length).toBeGreaterThan(0);
  });
  test("built CLI converts SimpleFunction.vm to .asm", async () => {
    const asmContent = await produceAsmWithCliGetContents("tests/playwright-e2e/vm-code-project8/SimpleFunction/SimpleFunction.vm");
    expect(asmContent.length).toBeGreaterThan(0);
  });
  test("built CLI converts StaticsTest to .asm", async () => {
    const asmContent = await produceAsmWithCliGetContents("tests/playwright-e2e/vm-code-project8/StaticsTest");
    expect(asmContent.length).toBeGreaterThan(0);
  });
});

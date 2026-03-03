import { describe, expect, test, vi, afterAll, beforeEach } from "vitest";
import { Main } from "../../src/Main";
import { fs, vol } from "memfs";

vi.mock("node:fs")
vi.mock("node:fs/promises")

beforeEach(() => {
    vol.reset()
})

test("single file", async () => {
    // fixtures
    fs.writeFileSync("/test.vm", "push constant 3")

    // setup
    const main = new Main("/test.vm")
    const spyStart = vi.spyOn(main, "start")
    const spyConvertFile = vi.spyOn(main, "convertFile")

    // start code to test
    const startPromise = main.start()

    // assertions
    await expect(startPromise).resolves.toBeUndefined()
    expect(spyStart).toHaveBeenCalled()
    expect(spyConvertFile).toHaveBeenCalled()
    expect(fs.existsSync("/test.asm")).toBe(true)
})

test("folder", async () => {
    // fixtures
    fs.mkdirSync("/test")
    fs.writeFileSync("/test/fileA.vm", "push constant 7")
    fs.writeFileSync("/test/fileB.vm", "push constant 2")

    // setup with folder
    const main = new Main("/test")
    const spyConvertDirectory = vi.spyOn(main, "convertDirectory")

    // start program
    await main.start()

    // assertions
    expect(spyConvertDirectory).toHaveBeenCalled()
    expect(fs.existsSync("/test/test.asm")).toBe(true)
    const fileContents = fs.readFileSync("/test/test.asm", "utf-8")
    // console.log(fileContents)
    expect(fileContents.length).toBeGreaterThan(0)
})
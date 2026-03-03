import { expect, test, beforeEach, vi } from "vitest";
import Parser from "../../src/Parser";
import CodeWriter from "../../src/CodeWriter";
import { fs, vol } from "memfs"

vi.mock("node:fs")
vi.mock("node:fs/promises")
beforeEach(() => {
  vol.reset()
})

test("Parser integrates with CodeWriter - FILE", async () => {
  fs.writeFileSync("/hello.vm", "push constant 7")
  const parser = new Parser("/hello.vm")
  const codeWriter = new CodeWriter("/hello.asm")
  await parser.parseFile()
  expect(parser.parsedFile).toStrictEqual([
    {
      "command": "push",
      "commandType": "C_MEMORY",
      "segment": "constant",
      "value": 7,
    },
  ])
  codeWriter.buildAssemblyData(parser.parsedFile)
  expect(codeWriter.assemblyData).toStrictEqual([
    "@7",
    "D=A",
    "@SP",
    "M=M+1",
    "A=M-1",
    "M=D",
  ])
  codeWriter.writeFile()
  const fileContents = fs.readFileSync("/hello.asm", "utf8")
  expect(fileContents).toBe("@7\nD=A\n@SP\nM=M+1\nA=M-1\nM=D")
})


import { beforeEach, expect, test, describe, vi } from "vitest";
import { vol } from "memfs"
import Parser from "../../src/Parser";
import type { ParsedCommand } from "../../src/mappings";
import fs from "node:fs"

vi.mock('node:fs')
vi.mock('node:fs/promises')
beforeEach(() => {
  vol.reset()
})

describe("Parser", async () => {
  test("constructs instance of Parser class with valid file path", () => {
    const parser = new Parser("../vm-code/fileName.vm");
    expect(parser).toBeDefined();
  });

  test("cleans file", () => {
    const vmContents = `

    // comment line
    push constant 23// line with comment
    push constant 4 // line with comment and trailing space
       
    //
     //
    `

    fs.writeFileSync("/fileName.vm", vmContents)
    const parser = new Parser("/fileName.vm");
    parser.cleanFile()
  })

  describe("parseCleanLine", () => {
    const parser = new Parser("../vm-code/fileName.vm");

    test("arithmetic - add", () => {
      const currentLine = "add";
      const parsedLine: ParsedCommand = {
        command: "add",
        commandType: "C_ARITHMETIC",
      };
      expect(parser.parseVmCommand(currentLine)).toStrictEqual(parsedLine);
    });

    test("logic - eq", () => {
      const currentLine = "eq";
      const parsedLine: ParsedCommand = {
        command: "eq",
        commandType: "C_LOGIC",
      };
      expect(parser.parseVmCommand(currentLine)).toStrictEqual(parsedLine);
    });

    test("memory - pop local 2", () => {
      const currentLine = "pop local 2";
      const parsedLine: ParsedCommand = {
        command: "pop",
        commandType: "C_MEMORY",
        segment: "local",
        value: 2,
      };
      expect(parser.parseVmCommand(currentLine)).toStrictEqual(parsedLine);
    });

    test("memory - push static 4", () => {
      const currentLine = "push static 4";
      const parsedLine: ParsedCommand = {
        command: "push",
        commandType: "C_MEMORY",
        segment: "static",
        value: 4,
      };
      expect(parser.parseVmCommand(currentLine)).toStrictEqual(parsedLine);
    });

  });

  describe("C_BRANCH behaviour", () => {
    test("recording labels and goto command", async () => {
      // setup
      const vmContents = "label EXAMPLE\ngoto EXAMPLE\nif-goto EXAMPLE";
      const expectedParsedFile = [
        {
          "command": "label",
          "commandType": "C_BRANCH",
          "label": "EXAMPLE",
        },
        {
          "command": "goto",
          "commandType": "C_BRANCH",
          "label": "EXAMPLE",
        },
        {
          "command": "if-goto",
          "commandType": "C_BRANCH",
          "label": "EXAMPLE",
        },
      ]
      fs.writeFileSync("/fileName.vm", vmContents)
      const parser = new Parser("/fileName.vm");
      const spy = vi.spyOn(parser, 'parseLabel');

      // assert parseLabel
      await parser.parseFile()
      expect(spy).toBeCalledTimes(3)
      expect(spy).toHaveBeenNthCalledWith(1, "EXAMPLE");
      expect(spy).toHaveBeenNthCalledWith(2, "EXAMPLE");
      expect(spy).toHaveBeenNthCalledWith(3, "EXAMPLE");

      // assert parsedFile
      expect(parser.parsedFile).toStrictEqual(expectedParsedFile)
    });
  })

  describe("C_FUNCTION parsing", () => {
    test("function", async () => {
      const vmFileName = "/fileName.vm"
      const vmFileContents = "function name 0";
      fs.writeFileSync(vmFileName, vmFileContents)
      const parser = new Parser(vmFileName)

      await parser.parseFile()

      expect(parser.parsedFile).toEqual([
        {
          command: "function",
          commandType: "C_FUNCTION",
          functionName: "name",
          value: 0
        }
      ]);
    });
    test("return", async () => {
      const vmFileName = "/fileName.vm"
      const vmFileContents = "return";
      fs.writeFileSync(vmFileName, vmFileContents)
      const parser = new Parser(vmFileName)

      await parser.parseFile()

      expect(parser.parsedFile).toEqual([
        {
          command: "return",
          commandType: "C_FUNCTION",
        }
      ]);
    });
    test("call", async () => {
      const vmFileName = "/fileName.vm"
      const vmFileContents = "call functionName 2";
      fs.writeFileSync(vmFileName, vmFileContents)
      const parser = new Parser(vmFileName)

      await parser.parseFile()

      expect(parser.parsedFile).toEqual([
        {
          command: "call",
          commandType: "C_FUNCTION",
          functionName: "functionName",
          value: 2
        }
      ]);
    });
  })
});

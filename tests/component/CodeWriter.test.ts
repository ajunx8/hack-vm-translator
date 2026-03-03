import { describe, test, expect, vi, beforeEach } from "vitest";
import type { ParsedCommand, StructuredData } from "../../src/mappings"
import CodeWriter from "../../src/CodeWriter";
import { fs, vol } from "memfs"
import path from "node:path";

vi.mock('node:fs')
vi.mock('node:fs/promises')
beforeEach(() => {
  vol.reset()
})

describe("basic commands", () => {
  const outputFilePath = "/exampleAsmFile.asm";
  let codeWriter: CodeWriter
  beforeEach(() => {
    codeWriter = new CodeWriter(outputFilePath);
  });

  test("push constant 7", () => {
    const parsedCommandExample: ParsedCommand = {
      command: "push",
      commandType: "C_MEMORY",
      segment: "constant",
      value: 7,
    };

    const asmCodeResult = ["@7", "D=A", "@SP", "M=M+1", "A=M-1", "M=D"];
    expect(codeWriter.convertVmCommandToASM(parsedCommandExample)).toStrictEqual(asmCodeResult);
  });

  test("pop local 2", () => {
    const parsedCommandExample: ParsedCommand = {
      command: "pop",
      commandType: "C_MEMORY",
      segment: "local",
      value: 2,
    };

    const asmCodeResult = [`@2`, "D=A", `@LCL`, "D=D+M", "@R13", "M=D", "@SP", "AM=M-1", "D=M", "@R13", "A=M", "M=D"]
    expect(codeWriter.convertVmCommandToASM(parsedCommandExample)).toStrictEqual(asmCodeResult);
  });

  test("add", () => {
    const parsedCommandExample: ParsedCommand = {
      command: "add",
      commandType: "C_ARITHMETIC",
    };

    const asmCodeResult = ["@SP", "AM=M-1", "D=M", "@SP", "A=M-1", "M=D+M"]
    expect(codeWriter.convertVmCommandToASM(parsedCommandExample)).toStrictEqual(asmCodeResult);
  });

  test("given StructuredData, write correct .asm File", async () => {
    const parsedFileData: StructuredData = [
      { command: "push", commandType: "C_MEMORY", segment: "constant", value: 7 },
      { command: "push", commandType: "C_MEMORY", segment: "constant", value: 8 },
      { command: "add", commandType: "C_ARITHMETIC" },
    ];
    codeWriter.buildAssemblyData(parsedFileData);

    const correctAssemblyData = ["@7", "D=A", "@SP", "M=M+1", "A=M-1", "M=D", "@8", "D=A", "@SP", "M=M+1", "A=M-1", "M=D", "@SP", "AM=M-1", "D=M", "@SP", "A=M-1", "M=D+M"]
    expect(codeWriter.assemblyData).toStrictEqual(correctAssemblyData);
  });
});

describe("function functionName nVars", () => {
  const outputFilePath = "/exampleAsmFile.asm";
  let codeWriter: CodeWriter
  beforeEach(() => {
    codeWriter = new CodeWriter(outputFilePath);
  });

  test("function functionName 0", () => {
    const structuredData: StructuredData = [
      { command: "function", commandType: "C_FUNCTION", functionName: 'functionName', value: 0 },
    ];
    codeWriter.setFileName(path.basename(outputFilePath, '.asm'))
    codeWriter.buildAssemblyData(structuredData);

    const correctAssemblyCode = ["(functionName)"];
    expect(codeWriter.assemblyData).toStrictEqual(correctAssemblyCode);
  });
  test("function functionName 1", () => {
    const structuredData: StructuredData = [
      { command: "function", commandType: "C_FUNCTION", functionName: 'functionName', value: 1 },
    ];
    codeWriter.setFileName(path.basename(outputFilePath, '.asm'))
    codeWriter.buildAssemblyData(structuredData);

    const correctAssemblyCode = ["(functionName)", "@0", "D=A", "@SP", "M=M+1", "A=M-1", "M=D"]
    expect(codeWriter.assemblyData).toStrictEqual(correctAssemblyCode);
  });
  test("function functionName 2", () => {
    const structuredData: StructuredData = [
      { command: "function", commandType: "C_FUNCTION", functionName: 'functionName', value: 2 },
    ];
    codeWriter.setFileName(path.basename(outputFilePath, '.asm'))
    codeWriter.buildAssemblyData(structuredData);

    const correctAssemblyCode = ["(functionName)", "@0", "D=A", "@SP", "M=M+1", "A=M-1", "M=D", "@SP", "M=M+1", "A=M-1", "M=D"]
    expect(codeWriter.assemblyData).toStrictEqual(correctAssemblyCode);
  });
})

describe("call functionName nArgs", () => {
  const outputFilePath = "/exampleAsmFile.asm";
  let codeWriter: CodeWriter
  beforeEach(() => {
    codeWriter = new CodeWriter(outputFilePath);
  });

  test("call functionName 0", () => {
    const structuredData: StructuredData = [
      { command: "call", commandType: "C_FUNCTION", functionName: 'functionName', value: 0 },
    ];
    codeWriter.setFileName(path.basename(outputFilePath, '.asm'))
    codeWriter.buildAssemblyData(structuredData);

    const correctAssemblyCode = ["@functionName$ret.0", "D=A", "@SP", "M=M+1", "A=M-1", "M=D", "@LCL", "D=M", "@SP", "M=M+1", "A=M-1", "M=D", "@ARG", "D=M", "@SP", "M=M+1", "A=M-1", "M=D", "@THIS", "D=M", "@SP", "M=M+1", "A=M-1", "M=D", "@THAT", "D=M", "@SP", "M=M+1", "A=M-1", "M=D", "@SP", "D=M", "@5", "D=D-A", "@0", "D=D-A", "@ARG", "M=D", "@SP", "D=M", "@LCL", "M=D", "@functionName", "0;JMP", "(functionName$ret.0)"]
    expect(codeWriter.assemblyData).toStrictEqual(correctAssemblyCode);
  });

  test("call functionName 1", () => {
    const structuredData: StructuredData = [
      { command: "call", commandType: "C_FUNCTION", functionName: 'functionName', value: 1 },
    ];
    codeWriter.setFileName(path.basename(outputFilePath, '.asm'))
    codeWriter.buildAssemblyData(structuredData);

    const correctAssemblyCode = ["@functionName$ret.0", "D=A", "@SP", "M=M+1", "A=M-1", "M=D", "@LCL", "D=M", "@SP", "M=M+1", "A=M-1", "M=D", "@ARG", "D=M", "@SP", "M=M+1", "A=M-1", "M=D", "@THIS", "D=M", "@SP", "M=M+1", "A=M-1", "M=D", "@THAT", "D=M", "@SP", "M=M+1", "A=M-1", "M=D", "@SP", "D=M", "@5", "D=D-A", "@1", "D=D-A", "@ARG", "M=D", "@SP", "D=M", "@LCL", "M=D", "@functionName", "0;JMP", "(functionName$ret.0)"]
    expect(codeWriter.assemblyData).toStrictEqual(correctAssemblyCode);
  });

  test("call functionName 2", () => {
    const structuredData: StructuredData = [
      { command: "call", commandType: "C_FUNCTION", functionName: 'functionName', value: 2 },
    ];
    codeWriter.setFileName(path.basename(outputFilePath, '.asm'))
    codeWriter.buildAssemblyData(structuredData);

    const correctAssemblyCode = ["@functionName$ret.0", "D=A", "@SP", "M=M+1", "A=M-1", "M=D", "@LCL", "D=M", "@SP", "M=M+1", "A=M-1", "M=D", "@ARG", "D=M", "@SP", "M=M+1", "A=M-1", "M=D", "@THIS", "D=M", "@SP", "M=M+1", "A=M-1", "M=D", "@THAT", "D=M", "@SP", "M=M+1", "A=M-1", "M=D", "@SP", "D=M", "@5", "D=D-A", "@2", "D=D-A", "@ARG", "M=D", "@SP", "D=M", "@LCL", "M=D", "@functionName", "0;JMP", "(functionName$ret.0)"]
    expect(codeWriter.assemblyData).toStrictEqual(correctAssemblyCode);
  });
})

describe("return", () => {
  const outputFilePath = "/exampleAsmFile.asm";
  let codeWriter: CodeWriter
  beforeEach(() => {
    codeWriter = new CodeWriter(outputFilePath);
  });

  test("return", () => {
    const structuredData: StructuredData = [
      { command: "call", commandType: "C_FUNCTION", functionName: 'functionName', value: 0 },
      { command: "function", commandType: "C_FUNCTION", functionName: 'functionName', value: 2 },
      { command: "return", commandType: "C_FUNCTION"}
    ];
    codeWriter.setFileName(path.basename(outputFilePath, '.asm'))
    codeWriter.buildAssemblyData(structuredData);

    const correctAssemblyCode = ["@functionName$ret.0", "D=A", "@SP", "M=M+1", "A=M-1", "M=D", "@LCL", "D=M", "@SP", "M=M+1", "A=M-1", "M=D", "@ARG", "D=M", "@SP", "M=M+1", "A=M-1", "M=D", "@THIS", "D=M", "@SP", "M=M+1", "A=M-1", "M=D", "@THAT", "D=M", "@SP", "M=M+1", "A=M-1", "M=D", "@SP", "D=M", "@5", "D=D-A", "@0", "D=D-A", "@ARG", "M=D", "@SP", "D=M", "@LCL", "M=D", "@functionName", "0;JMP", "(functionName$ret.0)", "(functionName)", "@0", "D=A", "@SP", "M=M+1", "A=M-1", "M=D", "@SP", "M=M+1", "A=M-1", "M=D", "@LCL", "D=M", "@endFrame", "M=D", "@5", "D=A", "@endFrame", "A=M-D", "D=M", "@retAddr", "M=D", "@SP", "AM=M-1", "D=M", "@ARG", "A=M", "M=D", "@ARG", "D=M+1", "@SP", "M=D", "@endFrame", "A=M-1", "D=M", "@THAT", "M=D", "@2", "D=A", "@endFrame", "A=M-D", "D=M", "@THIS", "M=D", "@3", "D=A", "@endFrame", "A=M-D", "D=M", "@ARG", "M=D", "@4", "D=A", "@endFrame", "A=M-D", "D=M", "@LCL", "M=D", "@retAddr", "A=M", "0;JMP"]
    expect(codeWriter.assemblyData).toStrictEqual(correctAssemblyCode);
  });
})

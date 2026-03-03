import { writeFileSync } from "node:fs";
import { type ParsedCommand, type StructuredData, type BranchingCommand, type ArithmeticCommand, type LogicCommand, type MemoryCommand, type FunctionCommand, type ReturnCommand } from "./mappings.js";
import { ArithmeticToAsmMap, branchToAsm, callSysInit0, functionToAsm, LogicToAsmMap, popToAsm, pushToAsm } from "./templates.js";

type ASMCode = string;
/*
CodeWriter translates the parsed vm-commands into assembly language
and outputs the final .asm file
*/
export default class CodeWriter {
  outPath: string; // final filepath to write to
  assemblyData: string[] = [];
  fileContents: string = "";
  //
  LabelCounter: number = 0;
  currentFileName: string = "";
  currentFunctionName: string = "";
  functionCallIteration: {
    [key: string]: number
  } = {}

  constructor(outPath: string) {
    this.outPath = outPath;
  }

  writeInit() {
    this.assemblyData = this.assemblyData.concat(callSysInit0)
  }

  buildAssemblyData(parsedFileData: StructuredData): void {
    for (const cmd of parsedFileData) {
      const asmCodeArr: string[] = this.convertVmCommandToASM(cmd);
      this.assemblyData = this.assemblyData.concat(asmCodeArr);  // keep the data in a format that is easy to handle (array instead of strings with new line characters)
    }
  }

  convertVmCommandToASM(cmd: ParsedCommand): string[] {
    switch (cmd.commandType) {
      case "C_ARITHMETIC":
        return this.convertArithmetic(cmd)
      case "C_LOGIC":
        return this.convertLogic(cmd)
      case "C_MEMORY":
        return this.convertMemory(cmd)
      case "C_BRANCH":
        return this.convertBranch(cmd)
      case "C_FUNCTION":
        if (cmd.command === "function" || cmd.command === "call") {
          return this.convertFunction(cmd)
        }
        if (cmd.command === "return") {
          return this.convertReturn(cmd)
        }
      default:
        throw new Error('something went wrong')
    }
  }

  convertArithmetic(cmd: ArithmeticCommand): string[] {
    return ArithmeticToAsmMap[cmd.command]()
  }

  convertLogic(cmd: LogicCommand): string[] {
    let template: string[];
    if (cmd.command === "eq" || cmd.command === "lt" || cmd.command === "gt") {
      template = LogicToAsmMap[cmd.command](this.LabelCounter);
      this.LabelCounter++;
    } else {
      template = LogicToAsmMap[cmd.command]();
    }
    return template;
  }

  convertMemory(cmd: MemoryCommand): string[] {
    if (cmd.command === "push") {
      if (cmd.segment === "static") {
        return pushToAsm[cmd.segment](this.currentFileName, cmd.value)
      }
      return pushToAsm[cmd.segment](cmd.value)
    }
    if (cmd.command === "pop" && cmd.segment != "constant") {
      if (cmd.segment === "static") {
        return popToAsm[cmd.segment](this.currentFileName, cmd.value)
      }
      return popToAsm[cmd.segment](cmd.value)
    }
    throw new Error(`Error cannot convert memory command: ${cmd}`)
  }

  convertBranch(cmd: BranchingCommand): string[] {
    return branchToAsm[cmd.command](this.currentFunctionName, cmd.label)
  }

  convertFunction(cmd: FunctionCommand): string[] {
    if (cmd.command === 'function') {
      // need current function context to generate return label for call command
      this.currentFunctionName = cmd.functionName
      return functionToAsm['function'](cmd.functionName, cmd.value)

    } else if (cmd.command === 'call') {
      if (this.functionCallIteration[cmd.functionName] === undefined) {
        this.functionCallIteration[cmd.functionName] = 0
      }
      const callIteration = this.functionCallIteration[cmd.functionName]
      const asmArray = functionToAsm['call'](cmd.functionName, cmd.value, callIteration!)
      this.functionCallIteration[cmd.functionName]!++
      return asmArray

    } else {
      throw new Error("something wrong")
    }
  }

  convertReturn(cmd: ReturnCommand): string[] {
    return functionToAsm[cmd.command]()
  }

  writeFile() {
    this.generateFileContents()
    writeFileSync(this.outPath, this.fileContents);
  }

  generateFileContents() {
    this.fileContents = this.assemblyData.join('\n');
  }

  setFileName(fileName: string) {
    this.currentFileName = fileName
  }
}
import { createReadStream, type PathLike } from "node:fs";
import readline from "node:readline";
import { commandTypeMapping, type Command, type CommandType, isCommand, isSegment, type Segment, type StructuredData, type BaseCommand, type ParsedCommand } from "./mappings";

/*
Parser translates each line of the VM file into its constituent arguments.
*/
export default class Parser {
  inputFilePath: PathLike;
  rawLines: string[] = []; // all lines including comments
  vmCommandList: string[] = []; // all vm commands
  currentVmCommand: string = "";
  parsedFile: StructuredData = []; // all parsed vm commands

  constructor(inputFilePath: PathLike) {
    this.inputFilePath = inputFilePath;
  }

  // iterates through the lines of the file, translates each line and stores populates the parsedFile
  async parseFile() {
    await this.readFile()
    this.cleanFile()
    this.convertVmCommandList()
  }

  async readFile() {
    const fileStream = createReadStream(this.inputFilePath);
    const rl = readline.createInterface({
      input: fileStream,
      crlfDelay: Infinity, // Handles all newline types
    });
    for await (const line of rl) {
      this.rawLines.push(line)
    }
  }

  cleanFile() {
    for (const line of this.rawLines) {
      let cleanedLine = line
      // first clean the line of comments
      if (cleanedLine.includes("//")) {
        cleanedLine = line.slice(0, line.indexOf("//"));
      }
      // trim starting and ending spaces
      cleanedLine = cleanedLine.trim()
      // if line not empty => populate vmCommandList
      if (cleanedLine.length > 0) {
        this.vmCommandList.push(cleanedLine);
      }
    }
  }

  convertVmCommandList() {
    for (const vmCommand of this.vmCommandList) {
      this.currentVmCommand = vmCommand
      const parsedCommand = this.parseVmCommand(this.currentVmCommand);
      this.parsedFile.push(parsedCommand);
    }
  }

  parseVmCommand(vmCommand: string): ParsedCommand {
    try {
      const args = vmCommand.split(" ");

      let parsedCommand: ParsedCommand;
      parsedCommand = this.parseBaseCommand(args.shift());

      switch (parsedCommand.commandType) {
        case "C_ARITHMETIC":
        case "C_LOGIC":
          break;
        case "C_MEMORY":
          parsedCommand.segment = this.parseSegment(args.shift())
          parsedCommand.value = this.parseValue(args.shift())
          break;
        case "C_BRANCH":
          parsedCommand.label = this.parseLabel(args.shift())
          break;
        case "C_FUNCTION":
          if (parsedCommand.command === "return") break;
          parsedCommand.functionName = this.parseFunctionName(args.shift())
          parsedCommand.value = this.parseValue(args.shift())
      }

      if (args.length > 0) {
        throw new Error("Too many arguments");
      }

      return parsedCommand;
    } catch (err) {
      throw new Error(`Error parsing command "${vmCommand}": ${(err as Error).message}`);
    }
  }

  parseBaseCommand(firstArg: string | undefined): ParsedCommand {
    if (firstArg === undefined) {
      throw new Error("First Argument undefined");
    } else if (!isCommand(firstArg)) {
      throw new Error(`${firstArg} is not a valid command.`);
    } else {
      return { command: firstArg, commandType: commandTypeMapping[firstArg] } as ParsedCommand;
    }
  }

  parseSegment(secondArg: string | undefined): Segment {
    if (secondArg === undefined) {
      throw new Error("Second Argument undefined");
    } else if (!isSegment(secondArg)) {
      throw new Error(`${secondArg} is not a Segment type`);
    }

    return secondArg;
  }

  parseValue(thirdArg: string | undefined): number {
    if (thirdArg === undefined) {
      throw new Error("Third Argument undefined");
    }

    const parsedValue = parseInt(thirdArg, 10);

    if (isNaN(parsedValue)) {
      throw new Error(`Error: "${thirdArg}" cannot be parsed as a number`)
    }

    return parsedValue
  }

  parseLabel(arg: string | undefined): string {
    if (arg === undefined) {
      throw new Error(`Error: label undefined at vm-command:"${this.currentVmCommand}"`)
    }
    return arg
  }

  parseFunctionName(arg: string | undefined): string {
    if (arg === undefined) {
      throw new Error(`Error: function name undefined at vm-command:"${this.currentVmCommand}"`)
    }
    return arg
  }
}
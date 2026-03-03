/* 
CREATE A VM-TRANSLATOR than can translate virtual machine language into the assembly language.

Overview:
Create a command line program that accepts as an argument the xxx.vm vm file.
This program should create a assembly language file called xxx.asm - which is able to be run on the hack VM machine.
*/

// --------------- STAY FOCUSED ON THE PROBLEM: VM-TRANSLATOR ------------------- //
import Parser from "./Parser.js";
import CodeWriter from "./CodeWriter.js";
import path from "node:path";
import fs from "node:fs"

// Domain layer. what to do with the data, not where the data came from.
// This is the orchestration class.
export class Main {
  userArg: string
  outPath: string = ""

  constructor(userArg: string) {
    this.userArg = userArg;
  }

  async start() {
    try {
      const stats = fs.lstatSync(this.userArg); // handle the userArg by parsing it and checking if its a directory or file.

      if (stats.isFile()) {
        await this.convertFile()
      } else if (stats.isDirectory()) {
        await this.convertDirectory()
      } else {
        throw new Error(`Error: Not File or Directory: ${this.userArg}`)
      }
    } catch (error) {
      if (error instanceof Error) {
        throw error
      }
      console.error(error)
    }
  }

  async convertFile() {
    this.outPath = this.userArg.replace(/.vm$/, ".asm")
    const codeWriter = new CodeWriter(this.outPath);
    const fileName = path.basename(this.outPath, ".asm")
    codeWriter.setFileName(fileName)

    const parser = new Parser(this.userArg); // the userArg serves as the argument for the fileName parameter
    await parser.parseFile();

    codeWriter.buildAssemblyData(parser.parsedFile);
    codeWriter.writeFile()
  }

  async convertDirectory() {
    const baseName = path.basename(this.userArg)
    this.outPath = path.join(this.userArg, `${baseName}.asm`)
    const codeWriter = new CodeWriter(this.outPath)
    codeWriter.writeInit()

    const allFiles = fs.readdirSync(this.userArg)
    const vmFiles = allFiles.filter(file => file.endsWith('.vm'))

    // must run sequentially, not concurrently
    for (const file of vmFiles) {
      const fileName = path.basename(file, '.vm')
      codeWriter.setFileName(fileName)
      const filePath = path.join(this.userArg, file)

      const parser = new Parser(filePath)
      await parser.parseFile()
      codeWriter.buildAssemblyData(parser.parsedFile)
    }

    codeWriter.writeFile()
  }
}
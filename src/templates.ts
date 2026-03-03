export const ArithmeticToAsmMap = {
  add: () => ["@SP", "AM=M-1", "D=M", "@SP", "A=M-1", "M=D+M"],
  sub: () => ["@SP", "AM=M-1", "D=M", "@SP", "A=M-1", "M=M-D"],
  neg: () => ["@SP", "A=M-1", "M=-M"],
} as const;

export const LogicToAsmMap = {
  eq: (count: number) => ["@SP", "AM=M-1", "D=M", "A=A-1", "D=D-M", "M=0", `@END${count}`, "D;JNE", "@SP", "A=M-1", "M=-1", `(END${count})`],
  lt: (count: number) => ["@SP", "AM=M-1", "D=M", "A=A-1", "D=M-D", "M=0", `@END${count}`, "D;JGE", "@SP", "A=M-1", "M=-1", `(END${count})`],
  gt: (count: number) => ["@SP", "AM=M-1", "D=M", "A=A-1", "D=M-D", "M=0", `@END${count}`, "D;JLE", "@SP", "A=M-1", "M=-1", `(END${count})`],
  and: () => ["@SP", "AM=M-1", "D=M", "A=A-1", "M=D&M"],
  or: () => ["@SP", "AM=M-1", "D=M", "A=A-1", "M=D|M"],
  not: () => ["@SP", "A=M-1", "M=!M"],
} as const;

export const pushToAsm = {
  constant: (value: number) => [`@${value}`, "D=A", "@SP", "M=M+1", "A=M-1", "M=D"],
  local: (value: number) => [`@${value}`, "D=A", "@LCL", "A=D+M", "D=M", "@SP", "M=M+1", "A=M-1", "M=D"],
  argument: (value: number) => [`@${value}`, "D=A", "@ARG", "A=D+M", "D=M", "@SP", "M=M+1", "A=M-1", "M=D"],
  this: (value: number) => [`@${value}`, "D=A", "@THIS", "A=D+M", "D=M", "@SP", "M=M+1", "A=M-1", "M=D"],
  that: (value: number) => [`@${value}`, "D=A", "@THAT", "A=D+M", "D=M", "@SP", "M=M+1", "A=M-1", "M=D"],
  static: (currentFileName: string, value: number) => [`@${currentFileName}.${value}`, "D=M", "@SP", "M=M+1", "A=M-1", "M=D"],
  temp: (value: number) => [`@${value}`, "D=A", "@5", "A=D+A", "D=M", "@SP", "M=M+1", "A=M-1", "M=D"],
  pointer: (value: number) => [`${value === 0 ? "@THIS" : value === 1 ? "@THAT" : "whatever"}`, "D=M", "@SP", "M=M+1", "A=M-1", "M=D"],
} as const;

export const popToAsm = {
  local: (value: number) => [`@${value}`, "D=A", `@LCL`, "D=D+M", "@R13", "M=D", "@SP", "AM=M-1", "D=M", "@R13", "A=M", "M=D"],
  argument: (value: number) => [`@${value}`, "D=A", `@ARG`, "D=D+M", "@R13", "M=D", "@SP", "AM=M-1", "D=M", "@R13", "A=M", "M=D"],
  this: (value: number) => [`@${value}`, "D=A", `@THIS`, "D=D+M", "@R13", "M=D", "@SP", "AM=M-1", "D=M", "@R13", "A=M", "M=D"],
  that: (value: number) => [`@${value}`, "D=A", `@THAT`, "D=D+M", "@R13", "M=D", "@SP", "AM=M-1", "D=M", "@R13", "A=M", "M=D"],
  static: (currentFileName: string, value: number) => ["@SP", "AM=M-1", "D=M", `@${currentFileName}.${value}`, "M=D"],
  temp: (value: number) => [`@${value}`, "D=A", `@5`, "D=D+A", "@R13", "M=D", "@SP", "AM=M-1", "D=M", "@R13", "A=M", "M=D"],
  pointer: (value: number) => ["@SP", "AM=M-1", "D=M", `${value === 0 ? "@THIS" : value === 1 ? "@THAT" : "whatever"}`, "M=D"],
} as const;

export const branchToAsm = {
  label: (currentFunctionName: string, labelName: string) => [`(${currentFunctionName}$${labelName})`],
  goto: (currentFunctionName: string, labelName: string) => [`@${currentFunctionName}$${labelName}`, "0;JMP"],
  "if-goto": (currentFunctionName: string, labelName: string) => ["@SP", "AM=M-1", "D=M", `@${currentFunctionName}$${labelName}`, "D;JNE"]
}

export const functionToAsm = {
  function: (functionName: string, nVars: number): string[] => {
    let asmArray: string[] = [`(${functionName})`]
    if (nVars === 0) return asmArray

    asmArray = asmArray.concat(["@0", "D=A"])
    let i = 0
    while (i < nVars) {
      asmArray = asmArray.concat(["@SP", "M=M+1", "A=M-1", "M=D"])
      ++i
    }
    return asmArray
  },
  call: (functionName: string, nArgs: number, i: number) => [`@${functionName}$ret.${i}`, "D=A", "@SP", "M=M+1", "A=M-1", "M=D", "@LCL", "D=M", "@SP", "M=M+1", "A=M-1", "M=D", "@ARG", "D=M", "@SP", "M=M+1", "A=M-1", "M=D", "@THIS", "D=M", "@SP", "M=M+1", "A=M-1", "M=D", "@THAT", "D=M", "@SP", "M=M+1", "A=M-1", "M=D", "@SP", "D=M", "@5", "D=D-A", `@${nArgs}`, "D=D-A", "@ARG", "M=D", "@SP", "D=M", "@LCL", "M=D", `@${functionName}`, "0;JMP", `(${functionName}$ret.${i})`],
  return: () => ["@LCL", "D=M", "@endFrame", "M=D", "@5", "D=A", "@endFrame", "A=M-D", "D=M", `@retAddr`, "M=D", "@SP", "AM=M-1", "D=M", "@ARG", "A=M", "M=D", "@ARG", "D=M+1", "@SP", "M=D", "@endFrame", "A=M-1", "D=M", "@THAT", "M=D", "@2", "D=A", "@endFrame", "A=M-D", "D=M", "@THIS", "M=D", "@3", "D=A", "@endFrame", "A=M-D", "D=M", "@ARG", "M=D", "@4", "D=A", "@endFrame", "A=M-D", "D=M", "@LCL", "M=D", `@retAddr`, "A=M", "0;JMP"]
}

export const callSysInit0 = ["@256", "D=A", "@SP", "M=D"]
  .concat(functionToAsm["call"]("Sys.init", 0, 0))
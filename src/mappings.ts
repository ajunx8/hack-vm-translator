export const commandTypeMapping = {
  add: "C_ARITHMETIC",
  sub: "C_ARITHMETIC",
  neg: "C_ARITHMETIC",
  eq: "C_LOGIC",
  gt: "C_LOGIC",
  lt: "C_LOGIC",
  and: "C_LOGIC",
  or: "C_LOGIC",
  not: "C_LOGIC",
  push: "C_MEMORY",          // segment, value
  pop: "C_MEMORY",           // segment, value
  label: "C_BRANCH",      // label LABEL
  goto: "C_BRANCH",
  "if-goto": "C_BRANCH",
  function: "C_FUNCTION", // function <functionName> <numberOfParameters>
  call: "C_FUNCTION",     // call <functionName> <numberOfArguments>
  return: "C_FUNCTION",   // return
} as const;
export const segmentList = ["constant", "local", "static", "temp", "pointer", "argument", "this", "that"] as const;

// Derived Types
export type CommandTypeMapping = typeof commandTypeMapping;
export type Command = keyof CommandTypeMapping;
export type CommandType = CommandTypeMapping[Command];
export type Segment = (typeof segmentList)[number];

export type CommandTypeKeys<T> = {
  [K in Command]: CommandTypeMapping[K] extends T ? K : never;
}[Command];

export interface BaseCommand {
  command: Command;
  commandType: CommandType;
}

export interface ArithmeticCommand extends BaseCommand {
  command: Extract<Command, "add" | "sub" | "neg">;
  commandType: Extract<CommandType, "C_ARITHMETIC">;
}

export interface LogicCommand extends BaseCommand {
  command: Extract<Command, "eq" | "gt" | "lt" | "and" | "or" | "not">;
  commandType: Extract<CommandType, "C_LOGIC">;
}

export interface MemoryCommand extends BaseCommand {
  command: Extract<Command, "push" | "pop">;
  commandType: Extract<CommandType, "C_MEMORY">;
  segment: Segment;
  value: number;
}

export interface BranchingCommand extends BaseCommand {
  command: Extract<Command, "label" | "goto" | "if-goto">;
  commandType: Extract<CommandType, "C_BRANCH">;
  label: string;
}

export interface FunctionCommand extends BaseCommand {
  command: Extract<Command, "function" | "call">
  commandType: Extract<CommandType, "C_FUNCTION">;
  functionName: string
  value: number
}

export interface ReturnCommand extends BaseCommand {
  command: Extract<Command, "return">;
  commandType: Extract<CommandType, "C_FUNCTION">;
}

export type ParsedCommand =
  | ArithmeticCommand
  | LogicCommand
  | MemoryCommand
  | BranchingCommand
  | FunctionCommand
  | ReturnCommand

export type StructuredData = ParsedCommand[];

function includes<S extends string>(haystack: readonly S[], needle: string): needle is S {
  const _haystack: readonly string[] = haystack;
  return _haystack.includes(needle);
}

export function isSegment(val: string): val is Segment {
  return includes(segmentList, val);
}

// type narrowing with type predicates
export function isCommand(firstArg: string): firstArg is Command {
  return firstArg in commandTypeMapping;
}

export function isMemoryCommand(parsedCmd: ParsedCommand): parsedCmd is MemoryCommand {
  const validators = {
    command(cmd: ParsedCommand) {
      return cmd.command === "push" || cmd.command === "pop";
    },
    commandType(cmd: ParsedCommand) {
      return cmd.commandType === "C_MEMORY";
    },
    segment(cmd: ParsedCommand) {
      return "segment" in cmd && typeof cmd.segment === "string" && isSegment(cmd.segment);
    },
    value(cmd: ParsedCommand) {
      return "value" in cmd && typeof cmd.value === "number";
    },
  };
  return Object.values(validators).every((fn) => fn(parsedCmd));
}

export function isArithmeticCommand(parsedCmd: ParsedCommand): parsedCmd is ArithmeticCommand {
  return parsedCmd.commandType === "C_ARITHMETIC";
}

export function isLogicCommand(parsedCmd: ParsedCommand): parsedCmd is LogicCommand {
  return parsedCmd.commandType === "C_LOGIC" && !("segment" in parsedCmd) && !("value" in parsedCmd);
}

export function isBranchingCommand(parsedCmd: ParsedCommand): parsedCmd is BranchingCommand {
  return parsedCmd.commandType === "C_BRANCH" && "label" in parsedCmd
}

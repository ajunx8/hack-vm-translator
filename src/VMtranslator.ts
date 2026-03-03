import { Main } from "./Main";
// Interface layer. Its job is to talk to the environment (Node.js), 
// parse user input (process.argv), and decide if the program can proceed.
async function run() {
    const userArg = process.argv[2];

    if (userArg === undefined) {
        console.error("Error: Please provide a .vm file or a directory.");
        console.log("Usage: node VMTranslator.js <file.vm | directory>");
        // process.exit(1)
        throw new Error("ERROR")
    }

    try {
        const main = new Main(userArg);
        await main.start()
        console.log("successfully converted file with result: ", main.outPath);
    } catch (err) {
        if (err instanceof Error) console.error("Runtime Error:", err.message);
        process.exit(1);
    }
}

run()
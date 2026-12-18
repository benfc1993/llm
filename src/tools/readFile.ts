import { existsSync, readFileSync } from "node:fs";
import { ToolConf } from "../types";
import z from "zod";

const argsSchema = z.object({ filePath: z.string() });
type Args = z.output<typeof argsSchema>;

export const readFile: ToolConf = {
  config: {
    type: "function",
    function: {
      name: "fileRead",
      description: "read files in the local file system",
      parameters: {
        type: "object",
        properties: {
          filePath: { type: "string", description: "path to the file to read" },
        },
        required: ["filePath"],
      },
    },
  },
  function(args: Args) {
    const { success, data } = argsSchema.safeParse(args);
    if (!success) return;

    const { filePath } = data;

    console.log("Reading file: %s", filePath);

    try {
      if (!existsSync(filePath)) throw "invalid path";

      return readFileSync(filePath, "utf8");
    } catch {
      return `failed to read file: ${filePath}. Please check the path is valid`;
    }
  },
};

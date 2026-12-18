import { existsSync, writeFileSync } from "node:fs";
import { ToolConf } from "../types";
import z from "zod";
import { userPermission } from "../lib/userPermision";

const argsSchema = z.object({
  filePath: z.string().startsWith(process.env.HOME!),
  contents: z.string(),
});
type Args = z.output<typeof argsSchema>;

const readIgnore = [/.*\/.ssh\/*/];
const readCheck = [/.*\/.config\/*/];

export const writeFile: ToolConf = {
  config: {
    type: "function",
    function: {
      name: "writeFile",
      description: "write to a file in the local file system",
      parameters: {
        type: "object",
        properties: {
          filePath: { type: "string", description: "path to the file to read" },
          contents: {
            type: "string",
            description: "contents to write to the file",
          },
        },
        required: ["filePath", "contents"],
      },
    },
  },
  async function(args: Args) {
    const { success, data } = argsSchema.safeParse(args);
    if (!success) return;

    const { filePath, contents } = data;

    if (readIgnore.some((pattern) => pattern.test(filePath)))
      return "you do not have permission to read this file";

    if (readCheck.some((pattern) => pattern.test(filePath))) {
      const permission = await userPermission(`Can I read file: ${filePath}`);
      if (!permission) return `User forbids reading file: ${filePath}`;
    }

    try {
      if (!existsSync(filePath.slice(0, filePath.lastIndexOf("/") + 1)))
        throw "invalid path";

      console.log("writing file...");

      return writeFileSync(filePath, contents);
    } catch {
      return `failed to read file: ${filePath}. Please check the path is valid`;
    }
  },
};

import { exec } from "../lib/exec";
import { ToolConf } from "../types";
import z from "zod";

const argsSchema = z.object({
  rootPath: z.string().startsWith("$HOME").optional().default("$HOME"),
  fileName: z.string(),
});
type Args = z.output<typeof argsSchema>;

export const findFile: ToolConf = {
  config: {
    type: "function",
    function: {
      name: "findFile",
      description: "find a file using unix find cli",
      parameters: {
        type: "object",
        properties: {
          rootPath: {
            type: "string",
            description:
              "root path to start search from, defaults to $HOME, This path must start with $HOME",
          },
          fileName: {
            type: "string",
            description:
              "file pattern to search for, this MUST either be a file name e.g. main.py or a file name with star expansion e.g. *.ts",
          },
        },
        required: ["fileName"],
      },
    },
  },
  function: async (args: Args) => {
    const { success, error, data } = argsSchema.safeParse(args);
    if (!success)
      return `Invalid args passed: ${JSON.stringify(error.message)}`;

    try {
      if (data.fileName.includes("/"))
        throw 'Invalid fileName, fileName cannot include "/" it must be a valid file name.';
      console.log(args);
      const { stdout } = await exec(
        `find ${data.rootPath} \\( -name Library -o -name ".Trash" -o -name "node_modules" \\) -prune -o -name '${data.fileName}' -type f -print`,
      );
      return stdout;
    } catch (e) {
      return e;
    }
  },
};

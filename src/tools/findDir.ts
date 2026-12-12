import { exec } from "../lib/exec";
import { ToolConf } from "../types";
import z from "zod";

const argsSchema = z.object({
  rootPath: z.string().startsWith("$HOME").optional().default("$HOME"),
  dirPattern: z.string(),
});
type Args = z.output<typeof argsSchema>;

export const findDir: ToolConf = {
  config: {
    type: "function",
    function: {
      name: "findDir",
      description:
        "find a directory using unix find cli, you cannot search higher than the users home directory. This function searches for directories NOT files",
      parameters: {
        type: "object",
        properties: {
          rootPath: {
            type: "string",
            description:
              "root path to start search from, defaults to $HOME. you must start any path with $HOME to ensure you don't search outside of the permitted area.",
          },
          dirPattern: {
            type: "string",
            description:
              "directory pattern to search for. This must be a valid directory name NOT a file name",
          },
        },
        required: ["dirPattern"],
      },
    },
  },
  function: async (args: Args) => {
    const { success, error, data } = argsSchema.safeParse(args);
    if (!success)
      return `Invalid args passed: ${JSON.stringify(error.message)}`;

    try {
      console.log(args);
      const { stdout } = await exec(
        `find ${data.rootPath} \\( -name Library -o -name ".Trash" -o -name "node_modules" \\) -prune -o -name '${data.dirPattern}' -type d -print`,
      );
      return stdout;
    } catch (e) {
      return "directory not found";
    }
  },
};

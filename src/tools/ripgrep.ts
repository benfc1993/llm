import util from "node:util";
import child_process from "node:child_process";
import { ToolConf } from "../types";
import z from "zod";

const exec = util.promisify(child_process.exec);

const argsSchema = z.object({
  query: z.string(),
  rootPath: z.string().startsWith("$HOME").optional().default("$HOME"),
});
type Args = z.output<typeof argsSchema>;

export const ripgrep: ToolConf = {
  config: {
    type: "function",
    function: {
      name: "ripgrep",
      description: "find files containing a pattern using ripgrep cli",
      parameters: {
        type: "object",
        properties: {
          rootPath: {
            type: "string",
            description:
              "root path to start search from, defaults to $HOME, This path must start with $HOME",
          },
          query: {
            type: "string",
            description: "ripgrep command",
          },
        },
        required: ["query"],
      },
    },
  },
  function: async (args: Args) => {
    const { success, error, data } = argsSchema.safeParse(args);
    if (!success) return error.message;
    try {
      console.log(args);
      const { stdout, stderr } = await exec(
        `rg ${data.query} ${data.rootPath} -o -m 2 -g '!Library/' -g '!node_modules/' -g '!go/pkg/' -g '!golang.org/' `,
      );
      if (stderr) return "no results";
      return stdout;
    } catch (e) {
      return "no results found";
    }
  },
};

import { exit } from "./exit";
import { findDir } from "./findDir";
import { findFile } from "./findFile";
import { ls } from "./ls";
import { readFile } from "./readFile";
import { ripgrep } from "./ripgrep";
import { webFetch } from "./webFetch";
import { webSearch } from "./webSearch";
import { writeFile } from "./writeFile";

export const tools = {
  webSearch,
  webFetch,
  readFile,
  writeFile,
  findDir,
  findFile,
  ripgrep,
  ls,
  exit,
};

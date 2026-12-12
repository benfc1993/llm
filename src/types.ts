import { Tool } from "ollama";

export type ToolConf = {
  config: Tool;
  function: (...args: any[]) => any;
};

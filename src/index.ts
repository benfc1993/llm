import { stdout } from "node:process";
import readline from "node:readline/promises";
import {
  AbortableAsyncIterator,
  ChatRequest,
  ChatResponse,
  Message,
  Ollama,
  ToolCall,
} from "ollama";
import { readFileSync } from "node:fs";
import path from "node:path";
import { webSearch } from "./tools/webSearch";
import { webFetch } from "./tools/webFetch";
import { fileRead } from "./tools/fileRead";
import { ripgrep } from "./tools/ripgrep";
import { exit } from "./tools/exit";
import { findDir } from "./tools/findDir";
import { findFile } from "./tools/findFile";
import { ls } from "./tools/ls";
import { writeFile } from "node:fs/promises";

const tools = {
  webSearch,
  webFetch,
  fileRead,
  findDir,
  findFile,
  ripgrep,
  ls,
  exit,
};
const ctx: {
  _model: null | string;
  messages: Message[];
  addMessage: (message: Message) => void;
  client: Ollama;
  done: boolean;
} = {
  _model: "qwen3.5:9b",
  messages: [],
  addMessage(message: Message) {
    this.messages.push(message);
  },
  client: new Ollama(),
  done: false,
};

async function main() {
  await getModel();

  const serverPrompt = readFileSync(
    path.join(__dirname, "./prompts/server.md"),
    "utf8",
  );
  ctx.messages.push({ role: "server", content: serverPrompt });

  query();
}

async function getModel(): Promise<string> {
  if (ctx._model) return ctx._model;

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const model = await rl.question("what model should I use?");
  rl.close();
  ctx._model = model;

  return model;
}

async function query() {
  ctx.client.abort();

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const userQuery = await rl.question("What is you query?\n");
  rl.close();

  ctx.addMessage({ role: "user", content: userQuery });
  stdout.write("\n");

  await chat();
}

async function checkCompletion() {
  const res = await submit({
    think: false,
    tools: [],
    messages: ctx.messages.concat([
      {
        role: "system",
        content:
          'Have you completed the task provided to you by the user? Spend 600 hours considering your answer, you must be sure you have completed all parts of the task. return a json object in the format { "done": boolean }.',
      },
    ]),
    stream: true,
    format: "json",
  });

  let thinking = "";
  let content = "";

  for await (const chunk of res) {
    if (chunk.message.thinking) {
      thinking += chunk.message.thinking;
      stdout.write(chunk.message.thinking);
    }
    if (chunk.message.content) content += chunk.message.content;
  }

  ctx.done = JSON.parse(content).done;
  ctx.addMessage({ role: "assistant", content });
}

async function submit<
  T extends true | false = true,
  TRes = T extends true ? AbortableAsyncIterator<ChatResponse> : ChatResponse,
>(options?: Partial<ChatRequest & { stream: T }>): Promise<TRes> {
  const opts = Object.assign(
    {
      model: await getModel(),
      think: false,
      tools: Object.values(tools).map((tool) => tool.config),
      messages: ctx.messages,
      stream: true,
    },
    options,
  );

  return ctx.client.chat(opts as any) as Promise<TRes>;
}

async function getReadout() {
  console.log("get readout");
  const res = await submit({ tools: [] });

  let content = "";

  for await (const chunk of res) {
    if (chunk.message.content) {
      stdout.write(chunk.message.content);
      content += chunk.message.content;
    }
  }
  if (content.length) stdout.write("\n");

  ctx.addMessage({ role: "assistant", content });
}

async function chat() {
  while (true) {
    const res = await submit();
    let content = "";
    let toolCalls: ToolCall[] = [];

    for await (const chunk of res) {
      if (chunk.message.content) {
        content += chunk.message.content;
        stdout.write(chunk.message.content);
      }
      if (chunk.message.tool_calls)
        chunk.message.tool_calls.forEach((c) => toolCalls.push(c));
    }

    ctx.addMessage({ role: "assistant", content });
    console.log(toolCalls.length);

    if (toolCalls.length) {
      for (const toolCall of toolCalls) {
        console.log("\ncalling function: %s", toolCall.function.name);
        const result = await tools[
          toolCall.function.name as keyof typeof tools
        ].function(toolCall.function.arguments as any);
        ctx.addMessage({
          role: "tool",
          tool_name: toolCall.function.name,
          tool_calls: [toolCall],
          content: JSON.stringify(result),
        });
      }
      continue;
    }

    stdout.write("\n");
    await checkCompletion();
    writeFile("out.json", JSON.stringify(ctx.messages));
    if (ctx.done) break;
  }

  ctx.messages = [];

  return query();
}

main();

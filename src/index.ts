import { Message, Ollama } from "ollama";
import { menu } from "./cli/menu";

export enum Status {
  New,
  Running,
  Paused,
  Done,
}

export const ctx: {
  _model: string;
  models: {
    textEmbed: string;
    decision: string;
    chat: string;
  };
  addMessage: (message: Message) => void;
  client: Ollama;
  query: {
    messages: Message[];
    status: Status;
  };
} = {
  _model: "qwen3.5:9b",
  get models() {
    return {
      textEmbed: "nomic-embed-text:latest",
      decision: "d3:2b",
      chat: this._model,
    };
  },
  addMessage(message: Message) {
    this.query.messages.push(message);
  },
  client: new Ollama({ host: "192.168.50.211:11434" }),
  query: {
    messages: [],
    status: Status.New,
  },
};

async function main() {
  await menu();
}

main();

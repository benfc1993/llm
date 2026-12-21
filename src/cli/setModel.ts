import prompts from "prompts";
import { ctx } from "..";
import { menu } from "./menu";

export async function setModel(): Promise<void> {
  const models = await ctx.client.list();
  console.log(models.models);

  const response = await prompts([
    {
      type: "select",
      name: "model",
      message: "Select a model",
      choices: models.models
        .map((model) => ({
          title: model.name,
          value: model.model,
          description: `Parameter size: ${model.details.parameter_size}, Context length: ${(model.details as any).context_length}`,
        }))
        .concat([
          { title: "Other...", value: "OTHER", description: "Pull a model" },
        ]),
    },
    {
      type: (prev) => (prev === "OTHER" ? "text" : null),
      name: "pull",
      message: "Model to pull",
    },
  ]);

  if (response.model === "OTHER") await ctx.client.pull(response.pull);

  ctx._model = response.model;
  menu();
}

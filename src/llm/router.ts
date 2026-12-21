import { SystemOneChoiceAnswer } from "ollama";
import { ctx } from "..";

export async function router(
  instructions: string,
  options: Record<string, string | null>,
) {
  const res = await ctx.client.systemone({
    questions: {
      complete: {
        type: "choice",
        criteria: options,
        instructions,
      },
    },
    model: ctx.models.decision,
    state: JSON.stringify(ctx.query.messages.concat()),
  });

  return (res.answers.complete as SystemOneChoiceAnswer).choice;
}

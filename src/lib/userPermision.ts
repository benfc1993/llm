import readline from "node:readline/promises";

export async function userPermission(message: string) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const permission = await rl.question(`${message} [y/N]`);
  rl.close();

  console.log(permission);

  return permission.length > 0 && permission[0].toLowerCase() === "y";
}

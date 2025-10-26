import { Server } from "./server";
import "dotenv/config";

async function main() {
  const server = new Server();
  await server.start();
}

(async () => {
  main()
})();

import { NativeConnection, Worker } from "@temporalio/worker";
import * as activities from "./activities/hotelActivities";
import path from "path";

async function run() {
  // Connect to Temporal Server
  const connection = await NativeConnection.connect({
    address: "localhost:7233",
  });

  // Create Temporal Worker
  const worker = await Worker.create({
    connection,
    namespace: "default",
    taskQueue: "hotel-comparison",
    workflowsPath: path.resolve(
      __dirname,
      "workflows",
      "hotelWorkflow.ts"
    ),
    activities,
  });

  console.log("Temporal Worker started successfully!");

  // Start processing workflows
  await worker.run();
}

run().catch((err) => {
  console.error("Worker failed:", err);
  process.exit(1);
});

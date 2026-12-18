import { logger, task } from "@trigger.dev/sdk"

export const helloWorldTask = task({
  id: "hello-world",
  maxDuration: 300,
  run: async (payload: { name?: string }) => {
    const name = payload?.name ?? "Frameo"
    logger.log("Running hello-world Trigger.dev task", { name })

    return {
      message: `Hello, ${name}!`,
      timestamp: new Date().toISOString(),
    }
  },
})

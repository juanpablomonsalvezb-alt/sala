// Entrada del Worker: la app de Next + las tareas programadas.
import app from "../.open-next/worker.js"
import { runCrons } from "./crons"

export default {
  fetch: app.fetch,
  async scheduled(controller, env, ctx) {
    ctx.waitUntil(runCrons(controller.cron, env))
  },
}

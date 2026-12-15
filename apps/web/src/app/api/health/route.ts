import { connection } from "next/server";
import { checkHealth } from "@/composition/container";

export async function GET() {
  await connection();
  const report = await checkHealth();
  return Response.json(report, { status: report.status === "up" ? 200 : 503 });
}

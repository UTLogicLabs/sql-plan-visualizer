import { data } from "react-router";
import type { Route } from "./+types/p.$id";
import { PlanViewer } from "~/components/PlanViewer";
import { getPlan } from "~/services/plans.server";

export async function loader({ params, context }: Route.LoaderArgs) {
  const plan = await getPlan(context.cloudflare.env.PLANS_DB, params.id);
  if (!plan) {
    throw data(null, { status: 404, statusText: "Plan not found" });
  }
  return plan;
}

export default function SharedPlan({ loaderData }: Route.ComponentProps) {
  return (
    <main className="max-w-4xl mx-auto px-6 py-16">
      <h1 className="text-3xl font-bold tracking-tight">Shared plan</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Saved {new Date(`${loaderData.createdAt.replace(" ", "T")}Z`).toLocaleString()}
      </p>
      <div className="mt-8">
        <PlanViewer
          initialRawText={loaderData.rawText}
          initialDialect={loaderData.dialect}
          showShareButton={false}
        />
      </div>
    </main>
  );
}

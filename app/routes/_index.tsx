import { redirect } from "react-router";
import type { Route } from "./+types/_index";
import { PlanViewer } from "~/components/PlanViewer";
import { savePlan, MAX_RAW_TEXT_BYTES } from "~/services/plans.server";
import type { Dialect } from "~/lib/parsers/types";

export async function action({ request, context }: Route.ActionArgs) {
  const formData = await request.formData();
  const rawText = String(formData.get("rawText") ?? "");
  const dialect = String(formData.get("dialect") ?? "");

  if (rawText.trim() === "" || new TextEncoder().encode(rawText).length > MAX_RAW_TEXT_BYTES) {
    return { formError: "Plan text is empty or too large to share." };
  }
  if (dialect !== "postgres" && dialect !== "sqlite") {
    return { formError: "Unknown dialect." };
  }

  const id = await savePlan(context.cloudflare.env.PLANS_DB, { rawText, dialect: dialect as Dialect });
  return redirect(`/p/${id}`);
}

export default function Index() {
  return (
    <main className="max-w-4xl mx-auto px-6 py-16">
      <h1 className="text-3xl font-bold tracking-tight">SQL Query Plan Visualizer</h1>
      <p className="mt-4 text-muted-foreground">
        Paste an EXPLAIN plan below to visualize it, spot missing indexes, and share a permalink.
      </p>
      <div className="mt-8">
        <PlanViewer />
      </div>
    </main>
  );
}

import { Form } from "react-router";
import type { Dialect } from "~/lib/parsers/types";

interface ShareButtonProps {
  rawText: string;
  dialect: Dialect;
}

export function ShareButton({ rawText, dialect }: ShareButtonProps) {
  return (
    <Form method="post" action="?index">
      <input type="hidden" name="rawText" value={rawText} />
      <input type="hidden" name="dialect" value={dialect} />
      <button
        type="submit"
        className="rounded-lg bg-primary text-primary-foreground px-5 py-2.5 font-medium hover:opacity-90 transition-opacity"
      >
        Share permalink
      </button>
    </Form>
  );
}

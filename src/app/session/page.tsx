import { Suspense } from "react";
import { SessionView } from "@/components/session/chat";

export const metadata = { title: "New session" };

export default function SessionPage() {
  return (
    <Suspense fallback={<div className="h-full" />}>
      <SessionView />
    </Suspense>
  );
}

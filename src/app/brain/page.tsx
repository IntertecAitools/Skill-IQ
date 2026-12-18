import { Suspense } from "react";
import { BrainView } from "@/components/brain/brain-view";

export const metadata = { title: "Brain" };

export default function BrainPage() {
  return (
    <Suspense fallback={null}>
      <BrainView />
    </Suspense>
  );
}

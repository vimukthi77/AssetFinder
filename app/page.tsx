import { Suspense } from "react";
import Finder from "./finder";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <Finder />
    </Suspense>
  );
}

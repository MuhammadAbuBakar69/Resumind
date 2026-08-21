import { redirect } from "react-router";

// Keep existing demo links valid while directing visitors to the usable flow.
export function loader() {
  return redirect("/upload");
}

export default function DemoRedirect() {
  return null;
}

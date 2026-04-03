import type { Route } from "./+types/home";
import HomePage from "../homepage/homepage";

export function meta({ }: Route.MetaArgs) {
  return [
    { title: "PayPro" },
    { name: "description", content: "Payment Access Demo" },
  ];
}

export default function Home() {
  return <HomePage />;
}

import { notFound } from "next/navigation";

/** Any unknown address inside a language shows the branded 404. */
export default function CatchAll() {
  notFound();
}
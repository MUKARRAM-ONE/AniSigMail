import type { Metadata } from "next";
import { Studio } from "@/components/studio";

export const metadata: Metadata = {
  title: "Make your signature | AniSigMail",
  description: "Add your details, choose how your signature moves, and copy it into your email app.",
};

export default function CreatePage() {
  return <Studio />;
}

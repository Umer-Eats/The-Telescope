import { FieldGuide } from "@/components/FieldGuide";
import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Field Atlas: Galaxies and Space Objects",
  description: "Explore the Field Atlas in The Telescope: real galaxies, nebulae, planets and deep-space objects you discover while studying AICE Global Perspectives.",
  alternates: { canonical: "/field-guide" },
};
export default function FieldGuidePage() { return <FieldGuide />; }

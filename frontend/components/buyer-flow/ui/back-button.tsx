"use client";

import { IconArrowLeft } from "@tabler/icons-react";
import Button from "@/components/buyer-flow/ui/button";

export default function BackButton() {
  return <Button variant="secondary" onClick={() => window.history.back()} icon={<IconArrowLeft size={16} />}>Go back</Button>;
}

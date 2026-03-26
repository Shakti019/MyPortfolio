"use client";

import { Button } from "@/components/ui/button";
import { deleteProject } from "@/app/actions/portfolio";
import { useTransition } from "react";

export function DeleteProjectButton({ id }: { id: string }) {
  const [isPending, startTransition] = useTransition();

  return (
    <Button 
      variant="destructive" 
      size="sm" 
      disabled={isPending}
      onClick={() => {
        startTransition(async () => {
           await deleteProject(id);
        });
      }}
    >
      {isPending ? "Deleting..." : "Delete"}
    </Button>
  );
}

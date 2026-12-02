import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";

describe("Dialog & modal primitives", () => {
  it("renders Dialog without invalid hook call errors", () => {
    render(
      <Dialog open>
        <DialogContent>
          <DialogTitle>Confirm registration</DialogTitle>
          <DialogDescription>Verify your student details.</DialogDescription>
        </DialogContent>
      </Dialog>,
    );

    expect(screen.getByText("Confirm registration")).toBeInTheDocument();
  });

  it("renders AlertDialog without invalid hook call errors", () => {
    render(
      <AlertDialog open>
        <AlertDialogContent>
          <AlertDialogTitle>Cancel registration?</AlertDialogTitle>
          <AlertDialogDescription>This will release your seat.</AlertDialogDescription>
        </AlertDialogContent>
      </AlertDialog>,
    );

    expect(screen.getByText("Cancel registration?")).toBeInTheDocument();
  });

  it("renders Sheet without invalid hook call errors", () => {
    render(
      <Sheet open>
        <SheetContent>
          <SheetTitle>Navigation</SheetTitle>
        </SheetContent>
      </Sheet>,
    );

    expect(screen.getByText("Navigation")).toBeInTheDocument();
  });
});

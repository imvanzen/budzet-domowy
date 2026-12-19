import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@/__tests__/test-utils";
import userEvent from "@testing-library/user-event";
import { fireEvent } from "@testing-library/react";
import { TransactionForm } from "../TransactionForm";
import type { Category } from "@/db/schema";

const mockPush = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}));

vi.mock("@/lib/pending-transaction", () => ({
  setPendingTransaction: vi.fn(),
}));

vi.mock("@/app/transactions/actions", () => ({ editTransaction: vi.fn() }));
vi.mock("@/lib/sync-toast", () => ({ showSyncToast: (fn: () => Promise<unknown>) => fn() }));

import { editTransaction } from "@/app/transactions/actions";

describe("TransactionForm", () => {
  const categories: Category[] = [
    { id: "cat-1", userId: "user-1", name: "Food", createdAt: new Date(), updatedAt: new Date() },
    {
      id: "cat-2",
      userId: "user-1",
      name: "Transport",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("rendering", () => {
    it("should render all form fields", () => {
      render(<TransactionForm categories={categories} />);

      expect(screen.getByLabelText("Kwota")).toBeInTheDocument();
      expect(screen.getAllByLabelText("Typ").length).toBeGreaterThan(0);
      expect(screen.getAllByLabelText("Data").length).toBeGreaterThan(0);
      expect(screen.getAllByText("Kategorie").length).toBeGreaterThan(0);
      expect(screen.getByLabelText("Opis")).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /dodaj transakcję/i })).toBeInTheDocument();
    });
  });

  describe("form validation", () => {
    it("should show error for amount <= 0", async () => {
      const user = userEvent.setup();
      const { container } = render(<TransactionForm categories={categories} />);

      const amountInput = screen.getByLabelText("Kwota");
      const form = container.querySelector("form");

      await user.clear(amountInput);
      await user.type(amountInput, "0");

      if (form) {
        fireEvent.submit(form);
      }

      await waitFor(() => {
        expect(screen.getByText("Kwota musi być większa od 0")).toBeInTheDocument();
      });
    });

    it("should show error for negative amount", async () => {
      const user = userEvent.setup();
      const { container } = render(<TransactionForm categories={categories} />);

      const amountInput = screen.getByLabelText("Kwota");
      const form = container.querySelector("form");

      await user.clear(amountInput);
      await user.type(amountInput, "-10");

      if (form) {
        fireEvent.submit(form);
      }

      await waitFor(() => {
        expect(screen.getByText("Kwota musi być większa od 0")).toBeInTheDocument();
      });
    });

    it("should default to expense and require a category", async () => {
      const user = userEvent.setup();
      const { container } = render(<TransactionForm categories={categories} />);

      const amountInput = screen.getByLabelText("Kwota");
      const form = container.querySelector("form");

      await user.clear(amountInput);
      await user.type(amountInput, "100");

      if (form) {
        fireEvent.submit(form);
      }

      await waitFor(() => {
        expect(screen.getByRole("tab", { name: "Wydatek" })).toHaveAttribute(
          "aria-selected",
          "true",
        );
        expect(screen.getByText("Wybierz co najmniej jedną kategorię")).toBeInTheDocument();
      });
    });
  });

  describe("form submission", () => {
    it("should save edited transaction with all its categories", async () => {
      const user = userEvent.setup();
      vi.mocked(editTransaction).mockResolvedValue({ success: true });
      const transaction = {
        id: "t-1",
        userId: "user-1",
        amount: 145,
        type: "EXPENSE" as const,
        date: new Date(2026, 11, 14),
        description: "Kolacja",
        createdAt: new Date(),
        updatedAt: new Date(),
        planned: false,
        categories: [
          { id: "cat-1", name: "Food" },
          { id: "cat-2", name: "Transport" },
        ],
      };

      render(<TransactionForm categories={categories} transaction={transaction} />);
      await user.click(screen.getByRole("button", { name: /zapisz/i }));

      await waitFor(() => {
        expect(editTransaction).toHaveBeenCalledWith("t-1", {
          amount: 145,
          type: "EXPENSE",
          date: new Date(2026, 11, 14),
          description: "Kolacja",
          categoryIds: ["cat-1", "cat-2"],
        });
        expect(mockPush).toHaveBeenCalledWith("/transactions");
      });
    });
  });
});

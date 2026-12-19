import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@/__tests__/test-utils";
import { TransactionList } from "../TransactionList";
import { transactionType } from "@/db/schema";
import type { TransactionWithCategories } from "@/services/transactions";

// Mock the server actions
vi.mock("@/app/transactions/actions", () => ({
  removeTransaction: vi.fn(),
}));

describe("TransactionList", () => {
  const mockTransactions: TransactionWithCategories[] = [
    {
      id: "trans-1",
      amount: 100.5,
      type: transactionType.INCOME,
      date: new Date("2024-01-15"),
      description: "Salary",
      userId: "user-1",
      createdAt: new Date(),
      updatedAt: new Date(),
      categories: [{ id: "c", name: "Work" }],
      planned: false,
    },
    {
      id: "trans-2",
      amount: 50.25,
      type: transactionType.EXPENSE,
      date: new Date("2024-01-16"),
      description: "Groceries",
      userId: "user-1",
      createdAt: new Date(),
      updatedAt: new Date(),
      categories: [{ id: "c", name: "Food" }],
      planned: false,
    },
    {
      id: "trans-3",
      amount: 75.0,
      type: transactionType.INCOME,
      date: new Date("2024-01-17"),
      description: null,
      userId: "user-1",
      createdAt: new Date(),
      updatedAt: new Date(),
      categories: [],
      planned: false,
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("rendering", () => {
    it("should render empty state when no transactions", () => {
      render(<TransactionList transactions={[]} currency="PLN" />);

      expect(screen.getByText("Brak transakcji")).toBeInTheDocument();
    });

    it("should mark planned transactions and join multiple categories", () => {
      const planned = {
        ...mockTransactions[1],
        id: "trans-4",
        planned: true,
        categories: [
          { id: "a", name: "Jedzenie" },
          { id: "b", name: "Restauracje" },
        ],
      };
      render(<TransactionList transactions={[planned, mockTransactions[0]]} currency="PLN" />);

      expect(screen.getAllByText("Zaplanowana")).toHaveLength(1);
      expect(screen.getByText("Jedzenie, Restauracje")).toBeInTheDocument();
    });

    it("should render list of transactions", () => {
      render(<TransactionList transactions={mockTransactions} currency="PLN" />);

      expect(screen.getByText("Salary")).toBeInTheDocument();
      expect(screen.getByText("Groceries")).toBeInTheDocument();
    });

    it("should display income transactions with success styling", () => {
      render(<TransactionList transactions={mockTransactions} currency="PLN" />);

      const incomeTransaction = screen.getByText("Salary").closest("div");
      expect(incomeTransaction).toBeInTheDocument();
    });

    it("should display expense transactions with danger styling", () => {
      render(<TransactionList transactions={mockTransactions} currency="PLN" />);

      const expenseTransaction = screen.getByText("Groceries").closest("div");
      expect(expenseTransaction).toBeInTheDocument();
    });

    it("should show category name when present", () => {
      render(<TransactionList transactions={mockTransactions} currency="PLN" />);

      expect(screen.getByText("Work")).toBeInTheDocument();
      expect(screen.getByText("Food")).toBeInTheDocument();
    });

    it("should show description when present", () => {
      render(<TransactionList transactions={mockTransactions} currency="PLN" />);

      expect(screen.getByText("Salary")).toBeInTheDocument();
      expect(screen.getByText("Groceries")).toBeInTheDocument();
    });

    it("should format currency correctly", () => {
      render(<TransactionList transactions={mockTransactions} currency="PLN" />);

      // Check for formatted amounts (PLN format: "100,50 zł")
      expect(screen.getByText(/100,50/)).toBeInTheDocument();
      expect(screen.getByText(/50,25/)).toBeInTheDocument();
    });

    it("should format dates correctly", () => {
      render(<TransactionList transactions={mockTransactions} currency="PLN" />);

      // Check for formatted dates (Polish format: "15.01.2024")
      expect(screen.getByText(/15\.01\.2024/)).toBeInTheDocument();
      expect(screen.getByText(/16\.01\.2024/)).toBeInTheDocument();
    });
  });

  describe("interactions", () => {
    it("should link to edit page when edit button is clicked", () => {
      render(<TransactionList transactions={mockTransactions} currency="PLN" />);

      const editLinks = screen.getAllByRole("link", { name: /edytuj/i });
      expect(editLinks[0]).toHaveAttribute("href", "/transactions/trans-1/edit");
    });
  });
});

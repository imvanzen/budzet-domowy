import { getDashboardData } from "@/app/actions";
import { DashboardContent } from "@/components/dashboard/DashboardContent";
import { getBudgets } from "@/services/budgets";
import { getSettings } from "@/services/settings";
import { requireUserId } from "@/lib/auth";
import { formatDateInput } from "@/lib/format";

export default async function Home() {
  const userId = await requireUserId();
  const [dashboardData, settings, budgets] = await Promise.all([
    getDashboardData(),
    getSettings(userId),
    getBudgets(userId),
  ]);
  const currentMonth = `${formatDateInput(new Date()).slice(0, 7)}-01`;

  return (
    <DashboardContent
      initialData={dashboardData}
      budgets={budgets.filter((budget) => budget.month === currentMonth)}
      currency={settings.currency}
    />
  );
}

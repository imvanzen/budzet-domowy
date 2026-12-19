import { CurrencySelector } from "@/components/settings/CurrencySelector";
import { ThemeSelector } from "@/components/settings/ThemeSelector";
import { Page } from "@/components/layout/Page";
import { getSettings } from "@/services/settings";
import { requireUserId } from "@/lib/auth";

function SettingRow({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 py-5 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2>{title}</h2>
        <p className="text-sm text-default-400">{description}</p>
      </div>
      {children}
    </div>
  );
}

export default async function SettingsPage() {
  const settings = await getSettings(await requireUserId());

  return (
    <Page title="Ustawienia">
      <div className="max-w-2xl divide-y divide-divider">
        <SettingRow title="Motyw" description="Jasny, ciemny lub zgodny z systemem">
          <ThemeSelector />
        </SettingRow>
        <SettingRow title="Waluta" description="Używana do formatowania wszystkich kwot">
          <CurrencySelector initialCurrency={settings.currency} />
        </SettingRow>
      </div>
    </Page>
  );
}

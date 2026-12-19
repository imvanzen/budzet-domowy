import { CategoriesManager } from "@/components/categories/CategoriesManager";
import { getCategories } from "@/services/categories";
import { requireUserId } from "@/lib/auth";

export default async function CategoriesPage() {
  const categories = await getCategories(await requireUserId());

  return <CategoriesManager initialCategories={categories} />;
}

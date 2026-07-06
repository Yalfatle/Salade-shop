import { getSupabase } from "@/lib/supabase";
import MenuDrawer from "./MenuDrawer";

export default async function Sidebar() {
  let stores = [];
  try {
    const supabase = getSupabase();
    const { data } = await supabase
      .from("stores")
      .select("name, slug")
      .order("name", { ascending: true });
    stores = data ?? [];
  } catch {
    // DB not configured yet - menu still opens with the basics.
  }
  return <MenuDrawer stores={stores} />;
}

import { supabase, isSupabaseConfigured } from "./supabase.js";

export async function loadStorefrontData() {
  if (!isSupabaseConfigured) return { products: [], categories: [], configured: false };
  const [productsResult, categoriesResult] = await Promise.all([
    supabase.from("products")
      .select("id,name,slug,description,price,compare_at_price,discount_percent,image_url,is_new,is_best_seller,is_featured,category_id,categories(name)")
      .eq("is_active", true)
      .order("created_at", { ascending: false }),
    supabase.from("categories")
      .select("id,name,slug,parent_id,sort_order")
      .eq("is_active", true)
      .order("sort_order")
      .order("name"),
  ]);
  if (productsResult.error) throw productsResult.error;
  if (categoriesResult.error) throw categoriesResult.error;
  return {
    products: (productsResult.data ?? []).map((product) => ({
      ...product,
      category: product.categories?.name ?? "Autres",
      tag: product.is_new ? "Nouveau" : product.is_best_seller ? "Best-seller" : "",
      tone: "peach",
    })),
    categories: categoriesResult.data ?? [],
    configured: true,
  };
}

export async function loadCustomerFavorites(userId) {
  if (!isSupabaseConfigured || !userId) return [];
  const { data, error } = await supabase.from("favorites").select("product_id").eq("user_id", userId);
  if (error) throw error;
  return (data ?? []).map((row) => row.product_id);
}

export async function saveCustomerFavorite(userId, productId, shouldFavorite) {
  if (!isSupabaseConfigured || !userId) throw new Error("Connectez-vous pour synchroniser vos favoris.");
  if (shouldFavorite) {
    const { error } = await supabase.from("favorites").upsert({ user_id: userId, product_id: productId });
    if (error) throw error;
  } else {
    const { error } = await supabase.from("favorites").delete().eq("user_id", userId).eq("product_id", productId);
    if (error) throw error;
  }
}
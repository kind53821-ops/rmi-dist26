import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { ...corsHeaders, "Content-Type": "application/json" },
});
const roundMoney = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100;
function validMoroccanPhone(value: unknown): value is string {
  if (typeof value !== "string") return false;
  return /^(?:(?:\+|00)?212|0)?[5-7]\d{8}$/.test(value.replace(/[\s().-]/g, ""));
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Méthode non autorisée." }, 405);
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !anonKey || !serviceRoleKey) return json({ error: "Configuration serveur incomplète." }, 500);

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return json({ error: "Corps JSON invalide." }, 400); }
  const customerName = typeof body.customer_name === "string" ? body.customer_name.trim() : "";
  const phone = typeof body.phone === "string" ? body.phone.trim() : "";
  const city = typeof body.city === "string" ? body.city.trim() : "";
  const address = typeof body.address === "string" ? body.address.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : null;
  const notes = typeof body.notes === "string" ? body.notes.trim().slice(0, 1000) : null;
  const items = Array.isArray(body.items) ? body.items : [];
  if (customerName.length < 2 || customerName.length > 120) return json({ error: "Nom client invalide." }, 400);
  if (!validMoroccanPhone(phone)) return json({ error: "Numéro marocain invalide." }, 400);
  if (city.length < 2 || city.length > 100) return json({ error: "Ville invalide." }, 400);
  if (address.length < 5 || address.length > 500) return json({ error: "Adresse invalide." }, 400);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: "Adresse e-mail invalide." }, 400);
  if (items.length < 1 || items.length > 50) return json({ error: "Le panier doit contenir de 1 à 50 lignes." }, 400);

  const normalized = new Map<string, number>();
  for (const item of items) {
    const productId = typeof item?.product_id === "string" ? item.product_id : "";
    const quantity = Number(item?.quantity);
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(productId)) return json({ error: "Identifiant produit invalide." }, 400);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 50) return json({ error: "Quantité invalide." }, 400);
    normalized.set(productId, (normalized.get(productId) ?? 0) + quantity);
  }
  if ([...normalized.values()].some((quantity) => quantity > 50)) return json({ error: "Quantité totale par produit trop élevée." }, 400);

  let customerId: string | null = null;
  const authHeader = req.headers.get("Authorization");
  if (authHeader?.startsWith("Bearer ")) {
    const token = authHeader.slice(7);
    const publicApiKey = req.headers.get("apikey");
    // A public API key is expected for guest checkout; any other bearer token
    // must resolve to a real Supabase user.
    if (token !== anonKey && token !== publicApiKey) {
      const userClient = createClient(supabaseUrl, anonKey, {
        global: { headers: { Authorization: "Bearer " + token } },
        auth: { persistSession: false, autoRefreshToken: false },
      });
      const { data, error } = await userClient.auth.getUser(token);
      if (error || !data.user) return json({ error: "Session utilisateur invalide." }, 401);
      customerId = data.user.id;
    }
  }

  const admin = createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const ids = [...normalized.keys()];
  const { data: products, error: productsError } = await admin.from("products")
    .select("id,name,price,compare_at_price,discount_percent,is_active")
    .in("id", ids).eq("is_active", true);
  if (productsError) return json({ error: "Impossible de vérifier le catalogue." }, 500);
  if (!products || products.length !== ids.length) return json({ error: "Un ou plusieurs produits ne sont plus disponibles." }, 409);

  const productById = new Map(products.map((product) => [product.id, product]));
  const orderLines = [];
  let subtotal = 0;
  let discountedTotal = 0;
  for (const [productId, quantity] of normalized.entries()) {
    const product = productById.get(productId);
    if (!product) return json({ error: "Produit introuvable." }, 409);
    const originalPrice = Number(product.compare_at_price ?? product.price);
    if (!Number.isFinite(originalPrice) || originalPrice < 0) return json({ error: "Prix non renseigné pour " + product.name + "." }, 409);
    const afterFirstDiscount = originalPrice * (1 - Number(product.discount_percent ?? 38) / 100);
    const finalUnitPrice = roundMoney(afterFirstDiscount * 0.95);
    const lineOriginal = roundMoney(originalPrice * quantity);
    const lineTotal = roundMoney(finalUnitPrice * quantity);
    subtotal += lineOriginal;
    discountedTotal += lineTotal;
    orderLines.push({
      product_id: product.id, product_name: product.name, quantity,
      unit_price: finalUnitPrice, original_unit_price: roundMoney(originalPrice), line_total: lineTotal,
    });
  }
  subtotal = roundMoney(subtotal);
  discountedTotal = roundMoney(discountedTotal);
  const discountAmount = roundMoney(subtotal - discountedTotal);
  const deliveryFee = 0;
  const total = roundMoney(discountedTotal + deliveryFee);

  const { data: order, error: orderError } = await admin.from("orders").insert({
    customer_id: customerId, customer_name: customerName, phone, email, city, address, notes,
    status: "pending", subtotal, discount_amount: discountAmount, delivery_fee: deliveryFee, total,
  }).select("id,order_number,total,status,created_at").single();
  if (orderError || !order) return json({ error: "La commande n'a pas pu être enregistrée." }, 500);

  const { error: linesError } = await admin.from("order_items").insert(orderLines.map((line) => ({ ...line, order_id: order.id })));
  if (linesError) {
    await admin.from("orders").delete().eq("id", order.id);
    return json({ error: "Les articles n'ont pas pu être enregistrés. La commande a été annulée." }, 500);
  }
  return json({
    order: { id: order.id, order_number: order.order_number, total: Number(order.total), status: order.status, created_at: order.created_at },
    message: "Merci pour votre commande. Notre équipe vous contactera pour la confirmation.",
  }, 201);
});
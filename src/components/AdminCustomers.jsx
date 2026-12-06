import { useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabase.js";

const money = (value) => new Intl.NumberFormat("fr-MA", { maximumFractionDigits: 2 }).format(Number(value || 0)) + " DH";

export default function AdminCustomers() {
  const [profiles, setProfiles] = useState([]);
  const [orders, setOrders] = useState([]);
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    setBusy(true);
    const [profilesResult, ordersResult] = await Promise.all([
      supabase.from("profiles").select("id,full_name,phone,role,created_at").order("created_at", { ascending: false }).limit(500),
      supabase.from("orders").select("id,order_number,customer_id,customer_name,phone,total,status,created_at").order("created_at", { ascending: false }).limit(1000),
    ]);
    if (profilesResult.error || ordersResult.error) setMessage(profilesResult.error?.message || ordersResult.error?.message);
    else { setProfiles(profilesResult.data ?? []); setOrders(ordersResult.data ?? []); setMessage(""); }
    setBusy(false);
  }

  useEffect(() => { load(); }, []);

  const customers = useMemo(() => {
    const search = query.trim().toLowerCase();
    return profiles.filter((profile) => profile.role !== "admin").map((profile) => {
      const history = orders.filter((order) => order.customer_id === profile.id);
      return {
        ...profile,
        orderCount: history.length,
        totalSpent: history.reduce((sum, order) => sum + Number(order.total || 0), 0),
        lastOrder: history[0]?.created_at ?? null,
      };
    }).filter((customer) => !search || [customer.full_name, customer.phone].some((value) => String(value ?? "").toLowerCase().includes(search)));
  }, [profiles, orders, query]);

  const guestOrders = orders.filter((order) => !order.customer_id);
  return <section className="admin-card">
    <div className="admin-section-title"><h2>Clients et historique</h2><button type="button" onClick={load} disabled={busy}>Actualiser</button></div>
    <p className="admin-hint">Les commandes invitées restent séparées : elles ne sont pas attribuées automatiquement à un compte client.</p>
    <div className="admin-customer-summary"><div><b>{profiles.length}</b><span>Comptes clients</span></div><div><b>{orders.length}</b><span>Commandes visibles</span></div><div><b>{guestOrders.length}</b><span>Commandes invitées</span></div></div>
    <input className="admin-customer-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Rechercher un client par nom ou téléphone…"/>
    {message && <p className="admin-message">{message}</p>}
    {busy && profiles.length === 0 ? <p>Chargement des clients…</p> : customers.length === 0 ? <p className="admin-hint">Aucun client correspondant.</p> :
      <div className="admin-customer-list">{customers.map((customer) => <article className="admin-customer" key={customer.id}>
        <div><b>{customer.full_name || "Client sans nom"}</b><small>{customer.phone || "Téléphone non renseigné"} · Inscrit le {new Date(customer.created_at).toLocaleDateString("fr-MA")}</small></div>
        <div className="admin-customer-stats"><span>{customer.orderCount} commande(s)</span><b>{money(customer.totalSpent)}</b><small>{customer.lastOrder ? "Dernière commande : "+new Date(customer.lastOrder).toLocaleDateString("fr-MA") : "Aucune commande rattachée"}</small></div>
      </article>)}</div>}
  </section>;
}
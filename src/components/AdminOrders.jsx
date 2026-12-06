import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase.js";

const statuses = [
  ["pending", "En attente"],
  ["confirmed", "Confirmée"],
  ["preparing", "En préparation"],
  ["shipped", "Expédiée"],
  ["delivered", "Livrée"],
  ["cancelled", "Annulée"],
];

const money = (value) => new Intl.NumberFormat("fr-MA", { maximumFractionDigits: 2 }).format(Number(value || 0)) + " DH";

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState("all");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function load() {
    setBusy(true);
    const { data, error } = await supabase.from("orders")
      .select("id,order_number,customer_name,phone,email,city,address,status,total,created_at,order_items(product_name,quantity,unit_price,line_total)")
      .order("created_at", { ascending: false }).limit(100);
    if (error) setMessage(error.message);
    else { setOrders(data ?? []); setMessage(""); }
    setBusy(false);
  }

  useEffect(() => { load(); }, []);

  async function changeStatus(id, status) {
    setBusy(true);
    const { error } = await supabase.from("orders").update({ status, updated_at: new Date().toISOString() }).eq("id", id);
    if (error) setMessage(error.message);
    else { setMessage("Statut de commande mis à jour."); await load(); }
    setBusy(false);
  }

  const visible = filter === "all" ? orders : orders.filter((order) => order.status === filter);
  return <section className="admin-card">
    <div className="admin-section-title"><h2>Gestion des commandes</h2><button type="button" onClick={load} disabled={busy}>Actualiser</button></div>
    <div className="admin-order-filters">
      <button type="button" className={filter === "all" ? "active" : ""} onClick={() => setFilter("all")}>Toutes ({orders.length})</button>
      {statuses.map(([value, label]) => <button type="button" key={value} className={filter === value ? "active" : ""} onClick={() => setFilter(value)}>{label}</button>)}
    </div>
    {message && <p className="admin-message">{message}</p>}
    {busy && orders.length === 0 ? <p>Chargement des commandes…</p> : visible.length === 0 ? <p className="admin-hint">Aucune commande pour ce filtre.</p> :
      <div className="admin-orders-list">{visible.map((order) => <article className="admin-order" key={order.id}>
        <div className="admin-order-main">
          <div><b>Commande #{order.order_number ?? order.id.slice(0, 8)}</b><small>{new Date(order.created_at).toLocaleString("fr-MA")}</small></div>
          <b>{money(order.total)}</b>
        </div>
        <div className="admin-order-customer"><b>{order.customer_name}</b><span>{order.phone}</span><span>{order.city} — {order.address}</span></div>
        <div className="admin-order-items">{(order.order_items ?? []).map((item) => <span key={item.product_name}>{item.product_name} × {item.quantity}</span>)}</div>
        <div className="admin-order-actions"><label>Statut<select value={order.status} disabled={busy} onChange={(event) => changeStatus(order.id, event.target.value)}>{statuses.map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label></div>
      </article>)}</div>}
  </section>;
}
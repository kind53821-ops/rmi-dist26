import { useState } from "react";
import { supabase } from "../lib/supabase.js";
import { formatMAD, getPromotionPricing } from "../lib/pricing.js";
import "./checkout-panel.css";

export default function CheckoutPanel({ cart, onClose, onSuccess }) {
  const [form, setForm] = useState({ customer_name: "", phone: "", email: "", city: "Casablanca", address: "", notes: "" });
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const grouped = Object.values(cart.reduce((acc, item) => {
    const key = item.id;
    acc[key] ??= { ...item, quantity: 0 };
    acc[key].quantity += 1;
    return acc;
  }, {}));
  const total = grouped.reduce((sum, item) => sum + (getPromotionPricing(item).final ?? 0) * item.quantity, 0);
  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    const items = grouped.map((item) => ({ product_id: item.id, quantity: item.quantity }));
    const { data, error } = await supabase.functions.invoke("create-order", {
      body: { ...form, items },
    });
    setBusy(false);
    if (error || data?.error) {
      setMessage(data?.error || error?.message || "Impossible d'enregistrer la commande.");
      return;
    }
    onSuccess(data);
  }

  return <div className="checkout-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
    <section className="checkout-panel" role="dialog" aria-modal="true" aria-labelledby="checkout-title">
      <header><div><small>FINALISER VOTRE ACHAT</small><h2 id="checkout-title">Votre commande</h2></div><button type="button" onClick={onClose} aria-label="Fermer">×</button></header>
      <div className="checkout-lines">{grouped.map((item) => <div className="checkout-line" key={item.id}><span>{item.name} × {item.quantity}</span><b>{formatMAD((getPromotionPricing(item).final ?? 0) * item.quantity)}</b></div>)}</div>
      <div className="checkout-total"><span>Total estimé · livraison gratuite à Casablanca</span><b>{formatMAD(total)}</b></div>
      <form onSubmit={submit}>
        <label>Nom complet<input required minLength={2} maxLength={120} value={form.customer_name} onChange={(e) => update("customer_name", e.target.value)}/></label>
        <label>Téléphone marocain<input required type="tel" placeholder="06XXXXXXXX" value={form.phone} onChange={(e) => update("phone", e.target.value)}/></label>
        <label>E-mail (facultatif)<input type="email" value={form.email} onChange={(e) => update("email", e.target.value)}/></label>
        <label>Ville<input required value={form.city} onChange={(e) => update("city", e.target.value)}/></label>
        <label className="checkout-wide">Adresse de livraison<textarea required minLength={5} value={form.address} onChange={(e) => update("address", e.target.value)}/></label>
        <label className="checkout-wide">Remarque (facultatif)<textarea value={form.notes} onChange={(e) => update("notes", e.target.value)}/></label>
        {message && <p className="checkout-error">{message}</p>}
        <button className="checkout-submit" disabled={busy || grouped.some((item) => typeof item.id !== "string" || !item.id.includes("-"))}>
          {busy ? "Enregistrement…" : "Confirmer ma commande"}
        </button>
      </form>
      <p className="checkout-footnote">Le prix définitif est recalculé côté serveur à partir du catalogue.</p>
    </section>
  </div>;
}
import { useEffect, useMemo, useState } from 'react';
import { supabase, isSupabaseConfigured } from './lib/supabase.js';
import { ArrowLeft, LogOut, ShieldCheck, FolderTree, Package, Upload, RefreshCw } from 'lucide-react';
import './admin.css';
import './components/admin-commerce.css';
import AdminOrders from './components/AdminOrders.jsx';
import AdminCustomers from './components/AdminCustomers.jsx';

const emptyCategory = { name: '', slug: '', parent_id: '' };
const emptyProduct = { name: '', slug: '', category_id: '', price: '', compare_at_price: '', description: '', image_url: '' };

function slugify(value) {
  return value.normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').toLowerCase().trim()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export default function AdminPanel() {
  const [session, setSession] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authChecked, setAuthChecked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [categoryForm, setCategoryForm] = useState(emptyCategory);
  const [productForm, setProductForm] = useState(emptyProduct);
  const [csvRows, setCsvRows] = useState([]);

  const isAdmin = session?.user?.app_metadata?.role === 'admin';

  useEffect(() => {
    if (!isSupabaseConfigured) { setAuthChecked(true); return; }
    supabase.auth.getSession().then(({ data, error }) => {
      if (error) setMessage(error.message);
      setSession(data?.session ?? null);
      setAuthChecked(true);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => setSession(nextSession));
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (isAdmin) loadAdminData();
  }, [isAdmin]);

  async function loadAdminData() {
    setBusy(true);
    setMessage('');
    const [catResult, productResult] = await Promise.all([
      supabase.from('categories').select('id,name,slug,parent_id,is_active,sort_order').order('sort_order').order('name'),
      supabase.from('products').select('id,name,slug,price,compare_at_price,is_active,category_id,created_at').order('created_at', { ascending: false }).limit(100)
    ]);
    if (catResult.error || productResult.error) setMessage(catResult.error?.message || productResult.error?.message);
    else { setCategories(catResult.data || []); setProducts(productResult.data || []); }
    setBusy(false);
  }

  async function signIn(event) {
    event.preventDefault(); setBusy(true); setMessage('');
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setMessage(error.message);
    else setSession(data.session);
    setBusy(false);
  }

  async function signOut() {
    await supabase.auth.signOut();
    setSession(null); setCategories([]); setProducts([]);
  }

  async function saveCategory(event) {
    event.preventDefault(); setBusy(true); setMessage('');
    const payload = { name: categoryForm.name.trim(), slug: slugify(categoryForm.slug || categoryForm.name), parent_id: categoryForm.parent_id || null };
    const { error } = await supabase.from('categories').insert(payload);
    setMessage(error ? error.message : 'Catégorie ajoutée.');
    if (!error) { setCategoryForm(emptyCategory); await loadAdminData(); }
    setBusy(false);
  }

  async function deactivateCategory(id) {
    if (!window.confirm('Désactiver cette catégorie ? Elle ne sera pas supprimée.')) return;
    setBusy(true);
    const { error } = await supabase.from('categories').update({ is_active: false }).eq('id', id);
    setMessage(error ? error.message : 'Catégorie désactivée (aucune suppression effectuée).');
    await loadAdminData(); setBusy(false);
  }

  async function saveProduct(event) {
    event.preventDefault(); setBusy(true); setMessage('');
    const payload = {
      name: productForm.name.trim(),
      slug: slugify(productForm.slug || productForm.name),
      category_id: productForm.category_id || null,
      description: productForm.description || null,
      image_url: productForm.image_url || null,
      price: productForm.price.trim() === '' ? null : Number(productForm.price),
      compare_at_price: productForm.compare_at_price.trim() === '' ? null : Number(productForm.compare_at_price),
      is_active: false
    };
    if ((payload.price !== null && (!Number.isFinite(payload.price) || payload.price < 0)) ||
        (payload.compare_at_price !== null && (!Number.isFinite(payload.compare_at_price) || payload.compare_at_price < 0))) {
      setMessage('Les prix doivent être des nombres positifs ou laissés vides.'); setBusy(false); return;
    }
    const { error } = await supabase.from('products').insert(payload);
    setMessage(error ? error.message : 'Produit enregistré comme inactif. Vérifiez-le avant publication.');
    if (!error) { setProductForm(emptyProduct); await loadAdminData(); }
    setBusy(false);
  }

  function previewCsv(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const lines = String(reader.result || '').split(/\\r?\\n/).filter(Boolean);
      const delimiter = (lines[0]?.match(/;/g) || []).length > (lines[0]?.match(/,/g) || []).length ? ';' : ',';
      const headers = (lines[0] || '').split(delimiter).map(x => x.trim().replace(/^"|"$/g, ''));
      const rows = lines.slice(1, 6).map(line => line.split(delimiter).map(x => x.trim().replace(/^"|"$/g, '')));
      setCsvRows(rows.map(row => Object.fromEntries(headers.map((h, i) => [h, row[i] || '']))));
      setMessage('Aperçu local uniquement : aucun produit n’a été importé dans la base.');
    };
    reader.readAsText(file, 'UTF-8');
  }

  const activeCategories = useMemo(() => categories.filter(c => c.is_active), [categories]);

  return <div className="admin-shell">
    <header className="admin-top"><a href="/" className="admin-back"><ArrowLeft size={17}/> Boutique</a><div><ShieldCheck size={18}/> Administration Rmi-Dist</div>{session && <button onClick={signOut}><LogOut size={16}/> Déconnexion</button>}</header>
    {!isSupabaseConfigured ? <section className="admin-panel"><h1>Configuration requise</h1><p>Ajoutez les variables publiques Supabase dans l’environnement local ou Netlify pour activer la connexion.</p></section>
    : !authChecked ? <section className="admin-panel">Vérification de la session…</section>
    : !session ? <form className="admin-panel admin-login" onSubmit={signIn}><ShieldCheck size={34}/><h1>Accès administrateur</h1><p>Connectez-vous avec un compte Supabase autorisé.</p><label>Adresse e-mail<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required autoComplete="username"/></label><label>Mot de passe<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required autoComplete="current-password"/></label><button className="admin-primary" disabled={busy}>{busy?'Connexion…':'Se connecter'}</button>{message && <p className="admin-message">{message}</p>}</form>
    : !isAdmin ? <section className="admin-panel"><h1>Accès refusé</h1><p>Ce compte n’a pas le rôle administrateur dans app_metadata. Aucun accès aux outils d’administration n’est accordé.</p><button onClick={signOut}>Déconnexion</button></section>
    : <main className="admin-content">
      <div className="admin-heading"><div><p className="admin-eyebrow">ESPACE SÉCURISÉ</p><h1>Tableau d’administration</h1><p>Connecté : {session.user.email}</p></div><button onClick={loadAdminData} disabled={busy}><RefreshCw size={16}/> Actualiser</button></div>
      {message && <p className="admin-message">{message}</p>}
      <section className="admin-stats"><div><FolderTree/><b>{categories.length}</b><span>Catégories</span></div><div><Package/><b>{products.length}</b><span>Produits récents</span></div></section>
      <AdminOrders />
      <AdminCustomers />
      <section className="admin-card"><h2>Catégories hiérarchiques</h2><form className="admin-form" onSubmit={saveCategory}><label>Nom<input value={categoryForm.name} onChange={e=>setCategoryForm({...categoryForm,name:e.target.value})} required/></label><label>Slug (facultatif)<input value={categoryForm.slug} onChange={e=>setCategoryForm({...categoryForm,slug:e.target.value})} placeholder="généré depuis le nom"/></label><label>Catégorie parente<select value={categoryForm.parent_id} onChange={e=>setCategoryForm({...categoryForm,parent_id:e.target.value})}><option value="">Aucune — catégorie principale</option>{activeCategories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label><button className="admin-primary" disabled={busy}>Ajouter la catégorie</button></form>
      <div className="admin-table">{categories.map(c=><div className="admin-row" key={c.id}><span>{c.parent_id?'↳ ':''}{c.name}</span><small>{c.is_active?'Active':'Inactive'}</small>{c.is_active && <button onClick={()=>deactivateCategory(c.id)} disabled={busy}>Désactiver</button>}</div>)}</div><p className="admin-hint">La suppression est bloquée : utilisez uniquement la désactivation. Vérifiez qu’aucune catégorie parente ne crée de boucle.</p></section>
      <section className="admin-card"><h2>Ajouter un produit</h2><form className="admin-form" onSubmit={saveProduct}><label>Nom<input value={productForm.name} onChange={e=>setProductForm({...productForm,name:e.target.value})} required/></label><label>Slug (facultatif)<input value={productForm.slug} onChange={e=>setProductForm({...productForm,slug:e.target.value})}/></label><label>Catégorie<select value={productForm.category_id} onChange={e=>setProductForm({...productForm,category_id:e.target.value})}><option value="">Sans catégorie</option>{activeCategories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label><label>Prix de vente (facultatif)<input type="number" min="0" step="0.01" value={productForm.price} onChange={e=>setProductForm({...productForm,price:e.target.value})} placeholder="Laisser vide si inconnu"/></label><label>Prix de comparaison<input type="number" min="0" step="0.01" value={productForm.compare_at_price} onChange={e=>setProductForm({...productForm,compare_at_price:e.target.value})}/></label><label>Image URL<input type="url" value={productForm.image_url} onChange={e=>setProductForm({...productForm,image_url:e.target.value})}/></label><label className="admin-wide">Description<textarea value={productForm.description} onChange={e=>setProductForm({...productForm,description:e.target.value})}/></label><button className="admin-primary" disabled={busy}>Enregistrer en brouillon</button></form><p className="admin-hint">Le prix de vente est facultatif. Aucun champ de stock n’est utilisé. Les nouveaux produits sont enregistrés inactifs jusqu’à vérification.</p></section>
      <section className="admin-card"><h2>Import CSV — aperçu</h2><label className="csv-picker"><Upload size={18}/> Choisir un fichier CSV<input type="file" accept=".csv,text/csv" onChange={e=>previewCsv(e.target.files?.[0])}/></label><p className="admin-hint">Cette étape affiche seulement les 5 premières lignes. Elle n’importe rien en base pour éviter un import incorrect avant validation du format.</p>{csvRows.length>0 && <div className="admin-table">{csvRows.map((row,i)=><pre key={i}>{JSON.stringify(row,null,2)}</pre>)}</div>}</section>
      <section className="admin-card"><h2>Produits récents</h2><div className="admin-table">{products.map(p=><div className="admin-row" key={p.id}><span>{p.name}</span><small>{p.price == null ? 'Prix non renseigné' : p.price+' DH'}</small><small>{p.is_active?'Publié':'Brouillon'}</small></div>)}</div></section>
    </main>}
  </div>;
}

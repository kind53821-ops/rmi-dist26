import { useEffect, useMemo, useState } from 'react';
import { Search, ShoppingBag, Heart, Menu, Sparkles, Truck, ShieldCheck, Headphones, Flower2, ChevronRight, X } from 'lucide-react';
import { isSupabaseConfigured } from './lib/supabase.js';
import { loadStorefrontData } from './lib/storefront.js';
import { formatMAD, getPromotionPricing } from './lib/pricing.js';
import AdminPanel from './AdminPanel.jsx';
import CheckoutPanel from './components/CheckoutPanel.jsx';

const fallbackCategories = ['Visage','Cheveux','Corps & hygiène','Parapharmacie','Bébé & maman','Bien-être'];
const fallbackProducts = [
  {id:1,name:'Sérum éclat vitamine C',category:'Visage',price:189,compare_at_price:289,discount_percent:38,tag:'Nouveau',tone:'peach',description:'Soin illuminateur pour une peau fraîche et lumineuse.'},
  {id:2,name:'Crème hydratante douceur',category:'Visage',price:145,compare_at_price:220,discount_percent:38,tag:'Best-seller',tone:'rose',description:'Hydratation quotidienne, fini doux et confortable.'},
  {id:3,name:'Shampooing nutrition',category:'Cheveux',price:119,compare_at_price:185,discount_percent:38,tag:'-38%',tone:'cream',description:'Nettoie délicatement et nourrit les longueurs.'},
  {id:4,name:'Lait corps velours',category:'Corps & hygiène',price:129,compare_at_price:199,discount_percent:38,tag:'Nouveau',tone:'lilac',description:'Une texture soyeuse pour une peau souple.'}
];

function LotusMark(){return <div className="mark"><Flower2 size={30}/></div>}

export default function App(){
 if (window.location.pathname === '/admin') return <AdminPanel/>;
 const [query,setQuery]=useState('');
 const [category,setCategory]=useState('Tous');
 const [favorites,setFavorites]=useState([]);
 const [cart,setCart]=useState([]);
 const [menuOpen,setMenuOpen]=useState(false);
 const [notice,setNotice]=useState('');
 const [liveProducts,setLiveProducts]=useState(null);
 const [liveCategories,setLiveCategories]=useState([]);
 const [checkoutOpen,setCheckoutOpen]=useState(false);

 useEffect(()=>{
   if(!isSupabaseConfigured) return;
   let active=true;
   loadStorefrontData()
     .then(({products:loadedProducts,categories:loadedCategories})=>{
       if(!active) return;
       setLiveProducts(loadedProducts);
       setLiveCategories(loadedCategories);
     })
     .catch(error=>{
       if(active) setNotice('Catalogue indisponible : '+(error?.message || 'erreur de chargement'));
     });
   return ()=>{active=false};
 },[]);

 const products=isSupabaseConfigured ? (liveProducts ?? []) : fallbackProducts;
 const categories=liveCategories.length ? liveCategories.map(c=>c.name) : fallbackCategories;
 const shown=useMemo(()=>products.filter(p=>(category==='Tous'||p.category===category)&&((p.name+' '+p.category).toLowerCase().includes(query.toLowerCase()))),[products,category,query]);
 const add=(p)=>{
   if(p.price==null && p.compare_at_price==null){setNotice('Prix à confirmer pour ce produit.');return;}
   setCart(c=>[...c,p]);
   setNotice(p.name+' ajouté au panier');
   setTimeout(()=>setNotice(''),2200);
 };
 const toggleFavorite=(productId)=>{
   setFavorites(current=>current.includes(productId)?current.filter(id=>id!==productId):[...current,productId]);
 };
 const completeOrder=(result)=>{
   setCart([]);
   setCheckoutOpen(false);
   setNotice(result?.order?.order_number ? 'Commande n°'+result.order.order_number+' enregistrée. Merci !' : 'Commande enregistrée. Merci !');
 };

 return <div className="site">
  <div className="topline">L'élégance du soin, au quotidien <span>•</span> Livraison à Casablanca</div>
  <header className="header">
   <button className="icon-btn mobile-menu" aria-label="Menu" onClick={()=>setMenuOpen(!menuOpen)}><Menu/></button>
   <a className="brand" href="#"><LotusMark/><span><b>Rmi-Dist</b><small>BEAUTÉ • SANTÉ • BIEN-ÊTRE</small></span></a>
   <nav className={menuOpen?'nav open':'nav'}>{['Accueil','Boutique','Promotions','Nos conseils'].map(x=><a key={x} href={x==='Boutique'?'#boutique':'#'} onClick={()=>setMenuOpen(false)}>{x}</a>)}</nav>
   <div className="head-actions">
    <button className="icon-btn" aria-label="Favoris" onClick={()=>{setCategory('Tous');setQuery('');document.getElementById('boutique')?.scrollIntoView({behavior:'smooth'})}}><Heart/><span>{favorites.length}</span></button>
    <button className="icon-btn bag" aria-label="Panier" onClick={()=>{if(!isSupabaseConfigured){setNotice('La commande sera disponible après configuration Supabase.');return;} if(!cart.length){setNotice('Votre panier est vide.');return;} setCheckoutOpen(true)}}><ShoppingBag/><span>{cart.length}</span></button>
   </div>
  </header>
  <main>
   <section className="hero">
    <div className="hero-copy"><p className="eyebrow"><Sparkles size={15}/> VOTRE RITUEL BEAUTÉ</p><h1>Révélez votre<br/><em>éclat naturel.</em></h1><p className="hero-text">Découvrez une sélection de soins et de produits de parapharmacie choisis pour prendre soin de vous, chaque jour.</p><a className="primary-btn" href="#boutique">Découvrir la boutique <ChevronRight size={17}/></a><div className="hero-note"><span>✦</span> Beauté, confiance et bien-être</div></div>
    <div className="hero-art"><div className="sun-disc"></div><div className="bottle bottle-one"><i>R</i><b>GLOW</b><small>VITAMIN C</small></div><div className="bottle bottle-two"><i>R</i><b>PURE</b><small>SKIN CARE</small></div><div className="flower-stamp"><Flower2 size={42}/><small>PRENDRE<br/>SOIN DE SOI</small></div><div className="art-caption">LA BEAUTÉ EN HARMONIE</div></div>
   </section>
   <section className="benefits">{[[Truck,'Livraison à Casablanca','Simple et pratique'],[ShieldCheck,'Sélection de qualité','Des soins choisis avec attention'],[Headphones,'À votre écoute','Un service client disponible']].map(([Icon,t,s])=><div className="benefit" key={t}><Icon/><span><b>{t}</b><small>{s}</small></span></div>)}</section>
   <section className="categories"><div className="section-head"><div><p className="eyebrow">PRENEZ LE TEMPS DE VOUS</p><h2>Explorer nos univers</h2></div><a href="#boutique">Tout découvrir <ChevronRight size={16}/></a></div><div className="category-grid">{categories.map((c,i)=><button key={c} onClick={()=>{setCategory(c);document.getElementById('boutique')?.scrollIntoView({behavior:'smooth'})}} className={'category-tile tile-'+(i%6)}><span className="cat-number">0{i+1}</span><b>{c}</b><span className="cat-arrow"><ChevronRight size={17}/></span></button>)}</div></section>
   <section className="shop" id="boutique"><div className="section-head"><div><p className="eyebrow">UNE SÉLECTION POUR VOUS</p><h2>Nos essentiels beauté</h2><p className="muted">Des indispensables pour vos routines quotidiennes.</p></div><div className="search"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Rechercher un produit..."/></div></div>
    <div className="filters"><button className={category==='Tous'?'active':''} onClick={()=>setCategory('Tous')}>Tout</button>{categories.map(c=><button key={c} className={category===c?'active':''} onClick={()=>setCategory(c)}>{c}</button>)}</div>
    <div className="product-grid">{shown.map(p=>{
      const pricing=getPromotionPricing(p);
      return <article className="product-card" key={p.id}>
       <div className={'product-art '+(p.tone||'peach')}>
        <span className="product-tag">{p.tag || (p.is_best_seller?'Best-seller':p.is_new?'Nouveau':'')}</span>
        <button className={'favorite '+(favorites.includes(p.id)?'selected':'')} aria-label="Ajouter aux favoris" onClick={()=>toggleFavorite(p.id)}><Heart size={18} fill={favorites.includes(p.id)?'currentColor':'none'}/></button>
        {p.image_url ? <img className="product-photo" src={p.image_url} alt={p.name}/> : <div className="product-vessel"><div className="vessel-cap"></div><b>Rmi-Dist</b><small>{p.category.toUpperCase()}</small></div>}
       </div>
       <div className="product-info"><small>{p.category}</small><h3>{p.name}</h3><p>{p.description}</p>
        <div className="price-row"><span>{pricing.original!==null&&<del>{formatMAD(pricing.original)}</del>}{pricing.final!==null?<b>{formatMAD(pricing.final)}</b>:<b>Prix sur demande</b>}</span><em>-38% + 5%</em></div>
        <button className="add-btn" onClick={()=>add(p)} disabled={pricing.final===null}>Ajouter au panier <ShoppingBag size={16}/></button>
       </div>
      </article>
    })}</div>{shown.length===0&&<p className="empty">{liveProducts===null&&isSupabaseConfigured?'Chargement du catalogue…':'Aucun produit ne correspond à votre recherche.'}</p>}
   </section>
   <section className="promo"><div><p className="eyebrow">UNE PAUSE POUR VOUS</p><h2>Votre beauté mérite<br/><em>toute notre attention.</em></h2><p>Explorez nos nouveautés et trouvez les soins qui vous ressemblent.</p><a href="#boutique" className="light-btn">Voir la sélection <ChevronRight size={16}/></a></div><Flower2 className="promo-flower" size={180}/></section>
  </main>
  <footer><a className="brand" href="#"><LotusMark/><span><b>Rmi-Dist</b><small>BEAUTÉ • SANTÉ • BIEN-ÊTRE</small></span></a><p>Casablanca, Maroc</p><a className="admin-footer-link" href="/admin">Administration</a><small>© {new Date().getFullYear()} Rmi-Dist. Tous droits réservés.</small></footer>
  {notice&&<div className="toast"><span>{notice}</span><button onClick={()=>setNotice('')}><X size={15}/></button></div>}
  {checkoutOpen&&<CheckoutPanel cart={cart} onClose={()=>setCheckoutOpen(false)} onSuccess={completeOrder}/>}
  {!isSupabaseConfigured&&<div className="setup-note">Mode aperçu : la connexion Supabase sera activée après configuration des clés publiques.</div>}
 </div>
}
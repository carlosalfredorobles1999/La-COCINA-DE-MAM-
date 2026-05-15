import { useState, useEffect, useCallback, useRef } from 'react';

// ─── SUPABASE CONFIG (replace with your own keys) ───────────────────────────
const SUPABASE_URL = 'https://YOUR_PROJECT.supabase.co';
const SUPABASE_KEY = 'YOUR_ANON_KEY';

const supabase = {
  from: (table) => ({
    select: async (cols = '*') => {
      try {
        const r = await fetch(
          `${SUPABASE_URL}/rest/v1/${table}?select=${cols}`,
          {
            headers: {
              apikey: SUPABASE_KEY,
              Authorization: `Bearer ${SUPABASE_KEY}`,
            },
          }
        );
        const data = await r.json();
        return { data: Array.isArray(data) ? data : [], error: null };
      } catch (e) {
        return { data: [], error: e };
      }
    },
    insert: async (payload) => {
      try {
        const r = await fetch(`${SUPABASE_URL}/rest/v1/${table}`, {
          method: 'POST',
          headers: {
            apikey: SUPABASE_KEY,
            Authorization: `Bearer ${SUPABASE_KEY}`,
            'Content-Type': 'application/json',
            Prefer: 'return=representation',
          },
          body: JSON.stringify(payload),
        });
        const data = await r.json();
        return { data, error: null };
      } catch (e) {
        return { data: null, error: e };
      }
    },
    update: async (payload) => ({
      eq: async (col, val) => {
        try {
          const r = await fetch(
            `${SUPABASE_URL}/rest/v1/${table}?${col}=eq.${val}`,
            {
              method: 'PATCH',
              headers: {
                apikey: SUPABASE_KEY,
                Authorization: `Bearer ${SUPABASE_KEY}`,
                'Content-Type': 'application/json',
                Prefer: 'return=representation',
              },
              body: JSON.stringify(payload),
            }
          );
          return { data: await r.json(), error: null };
        } catch (e) {
          return { data: null, error: e };
        }
      },
    }),
    delete: async () => ({
      eq: async (col, val) => {
        try {
          await fetch(`${SUPABASE_URL}/rest/v1/${table}?${col}=eq.${val}`, {
            method: 'DELETE',
            headers: {
              apikey: SUPABASE_KEY,
              Authorization: `Bearer ${SUPABASE_KEY}`,
            },
          });
          return { error: null };
        } catch (e) {
          return { error: e };
        }
      },
    }),
  }),
};

// ─── SAMPLE DATA (used when Supabase isn't configured) ───────────────────────
const SAMPLE_PRODUCTS = [
  {
    id: 1,
    nombre: 'Classic Smash Burger',
    descripcion:
      'Doble carne smash, cheddar derretido, pickles, salsa especial',
    precio: 8500,
    categoria: 'Hamburguesas',
    imagen:
      'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&q=80',
    disponible: true,
    destacado: true,
  },
  {
    id: 2,
    nombre: 'BBQ Bacon Bomb',
    descripcion: 'Triple carne, bacon crocante, aros de cebolla, BBQ smoky',
    precio: 10900,
    categoria: 'Hamburguesas',
    imagen:
      'https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=400&q=80',
    disponible: true,
    destacado: true,
  },
  {
    id: 3,
    nombre: 'Chicken Crispy',
    descripcion: 'Pollo empanado crocante, coleslaw, jalapeños, mayo chipotle',
    precio: 7800,
    categoria: 'Hamburguesas',
    imagen:
      'https://images.unsplash.com/photo-1606755962773-d324e0a13086?w=400&q=80',
    disponible: true,
    destacado: false,
  },
  {
    id: 4,
    nombre: 'Margherita Fuego',
    descripcion: 'Salsa pomodoro, mozzarella fior di latte, albahaca fresca',
    precio: 9200,
    categoria: 'Pizzas',
    imagen:
      'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400&q=80',
    disponible: true,
    destacado: true,
  },
  {
    id: 5,
    nombre: 'Pepperoni Supreme',
    descripcion: 'Pepperoni importado, mozzarella extra, orégano',
    precio: 11500,
    categoria: 'Pizzas',
    imagen:
      'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=400&q=80',
    disponible: true,
    destacado: true,
  },
  {
    id: 6,
    nombre: 'BBQ Chicken Pizza',
    descripcion: 'Pollo grillado, salsa BBQ, cebolla morada, cilantro',
    precio: 12000,
    categoria: 'Pizzas',
    imagen:
      'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&q=80',
    disponible: true,
    destacado: false,
  },
  {
    id: 7,
    nombre: 'Combo Pareja',
    descripcion: '2 smash burgers + 2 papas fritas + 2 bebidas',
    precio: 18500,
    categoria: 'Combos',
    imagen:
      'https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?w=400&q=80',
    disponible: true,
    destacado: true,
  },
  {
    id: 8,
    nombre: 'Combo Familia',
    descripcion: '2 pizzas grandes + 4 bebidas + postre del día',
    precio: 28000,
    categoria: 'Combos',
    imagen:
      'https://images.unsplash.com/photo-1565299507177-b0ac66763828?w=400&q=80',
    disponible: true,
    destacado: false,
  },
  {
    id: 9,
    nombre: 'Coca-Cola 600ml',
    descripcion: 'Bebida gaseosa fría',
    precio: 2200,
    categoria: 'Bebidas',
    imagen:
      'https://images.unsplash.com/photo-1629203851122-3726a7f08d7a?w=400&q=80',
    disponible: true,
    destacado: false,
  },
  {
    id: 10,
    nombre: 'Limonada Natural',
    descripcion: 'Limonada casera con menta y jengibre',
    precio: 2800,
    categoria: 'Bebidas',
    imagen:
      'https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=400&q=80',
    disponible: true,
    destacado: false,
  },
  {
    id: 11,
    nombre: 'Brownie Lava',
    descripcion: 'Brownie caliente con helado de vainilla y salsa de chocolate',
    precio: 4500,
    categoria: 'Postres',
    imagen:
      'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=400&q=80',
    disponible: true,
    destacado: true,
  },
  {
    id: 12,
    nombre: 'Cheesecake NY',
    descripcion: 'Cheesecake estilo Nueva York con coulis de frutos rojos',
    precio: 4200,
    categoria: 'Postres',
    imagen:
      'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=400&q=80',
    disponible: true,
    destacado: false,
  },
];

const CATEGORIES = [
  'Todos',
  'Hamburguesas',
  'Pizzas',
  'Combos',
  'Bebidas',
  'Postres',
];
const CATEGORY_ICONS = {
  Todos: '🍽️',
  Hamburguesas: '🍔',
  Pizzas: '🍕',
  Combos: '🎁',
  Bebidas: '🥤',
  Postres: '🍰',
};
const WHATSAPP_NUMBER = '50372033051'; // Replace with your number
const ADMIN_PASSWORD = 'admin123';
const DELIVERY_FEE = 3; //
const PROMO_CODES = { BIENVENIDO: 10, PROMO20: 20, GRATIS: 100 };

const fmt = (n) => `$${Number(n).toLocaleString('en-US')}`;

// ─── ICONS ───────────────────────────────────────────────────────────────────
const Icon = ({ name, size = 20, color = 'currentColor' }) => {
  const icons = {
    cart: (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="9" cy="21" r="1" />
        <circle cx="20" cy="21" r="1" />
        <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
      </svg>
    ),
    search: (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="11" cy="11" r="8" />
        <line x1="21" y1="21" x2="16.65" y2="16.65" />
      </svg>
    ),
    home: (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </svg>
    ),
    user: (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    ),
    orders: (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
        <polyline points="10 9 9 9 8 9" />
      </svg>
    ),
    plus: (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth="2.5"
        strokeLinecap="round"
      >
        <line x1="12" y1="5" x2="12" y2="19" />
        <line x1="5" y1="12" x2="19" y2="12" />
      </svg>
    ),
    minus: (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth="2.5"
        strokeLinecap="round"
      >
        <line x1="5" y1="12" x2="19" y2="12" />
      </svg>
    ),
    trash: (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <polyline points="3 6 5 6 21 6" />
        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      </svg>
    ),
    back: (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <line x1="19" y1="12" x2="5" y2="12" />
        <polyline points="12 19 5 12 12 5" />
      </svg>
    ),
    check: (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <polyline points="20 6 9 17 4 12" />
      </svg>
    ),
    star: (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill={color}
        stroke={color}
        strokeWidth="1"
      >
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
    ),
    fire: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
        <path d="M12 2C12 2 6 8 6 13a6 6 0 0 0 12 0C18 8 12 2 12 2zm0 16a4 4 0 0 1-4-4c0-3 4-8 4-8s4 5 4 8a4 4 0 0 1-4 4z" />
      </svg>
    ),
    tag: (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
        <line x1="7" y1="7" x2="7.01" y2="7" />
      </svg>
    ),
    truck: (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="1" y="3" width="15" height="13" />
        <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
        <circle cx="5.5" cy="18.5" r="2.5" />
        <circle cx="18.5" cy="18.5" r="2.5" />
      </svg>
    ),
    whatsapp: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
      </svg>
    ),
    close: (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth="2.5"
        strokeLinecap="round"
      >
        <line x1="18" y1="6" x2="6" y2="18" />
        <line x1="6" y1="6" x2="18" y2="18" />
      </svg>
    ),
    edit: (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
      </svg>
    ),
    lock: (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
      </svg>
    ),
    bike: (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="5.5" cy="17.5" r="3.5" />
        <circle cx="18.5" cy="17.5" r="3.5" />
        <path d="M15 6a1 1 0 0 0-1-1h-2" />
        <path d="M12 6l-4 9h8l-3.5-5.5" />
      </svg>
    ),
  };
  return icons[name] || null;
};

// ─── CSS ─────────────────────────────────────────────────────────────────────
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Sans:wght@300;400;500;600&display=swap');
  
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  
  :root {
    --bg: #0a0a0a;
    --bg2: #111111;
    --bg3: #181818;
    --bg4: #222222;
    --border: #2a2a2a;
    --border2: #333333;
    --accent: #ff4500;
    --accent2: #ff6b35;
    --accent3: #ff8c42;
    --gold: #f5a623;
    --text: #f0f0f0;
    --text2: #a0a0a0;
    --text3: #606060;
    --success: #22c55e;
    --info: #3b82f6;
    --radius: 16px;
    --radius-sm: 10px;
    --radius-lg: 24px;
    --shadow: 0 4px 24px rgba(0,0,0,0.4);
    --shadow-accent: 0 8px 32px rgba(255,69,0,0.25);
    --font-head: 'Syne', sans-serif;
    --font-body: 'DM Sans', sans-serif;
    --nav-h: 64px;
    --bottom-h: 72px;
  }
  
  html { font-size: 16px; scroll-behavior: smooth; }
  body { background: var(--bg); color: var(--text); font-family: var(--font-body); min-height: 100vh; overflow-x: hidden; }
  
  #app-root { max-width: 480px; margin: 0 auto; min-height: 100vh; position: relative; background: var(--bg); }
  
  /* ── SPLASH ── */
  .splash { position: fixed; inset: 0; background: var(--bg); display: flex; flex-direction: column; align-items: center; justify-content: center; z-index: 9999; animation: splashOut 0.6s ease 2.2s forwards; }
  .splash-logo { width: 90px; height: 90px; background: linear-gradient(135deg, var(--accent), var(--accent3)); border-radius: 26px; display: flex; align-items: center; justify-content: center; font-size: 42px; animation: logoPop 0.7s cubic-bezier(.34,1.56,.64,1) 0.3s both; box-shadow: var(--shadow-accent); }
  .splash-name { font-family: var(--font-head); font-size: 28px; font-weight: 800; margin-top: 20px; letter-spacing: -0.5px; animation: fadeUp 0.6s ease 0.8s both; }
  .splash-name span { color: var(--accent); }
  .splash-sub { color: var(--text2); font-size: 13px; margin-top: 6px; animation: fadeUp 0.6s ease 1s both; letter-spacing: 2px; text-transform: uppercase; }
  .splash-bar { width: 180px; height: 3px; background: var(--bg3); border-radius: 99px; margin-top: 48px; overflow: hidden; animation: fadeUp 0.6s ease 1.2s both; }
  .splash-bar-fill { height: 100%; background: linear-gradient(90deg, var(--accent), var(--accent3)); border-radius: 99px; animation: barFill 1.6s ease 1.4s both; }
  @keyframes logoPop { from { transform: scale(0) rotate(-20deg); opacity: 0; } to { transform: scale(1) rotate(0); opacity: 1; } }
  @keyframes fadeUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes barFill { from { width: 0; } to { width: 100%; } }
  @keyframes splashOut { to { opacity: 0; pointer-events: none; transform: scale(1.04); } }
  
  /* ── NAV ── */
  .topnav { position: sticky; top: 0; z-index: 100; background: rgba(10,10,10,0.92); backdrop-filter: blur(20px); height: var(--nav-h); display: flex; align-items: center; padding: 0 16px; gap: 12px; border-bottom: 1px solid var(--border); }
  .nav-logo { font-family: var(--font-head); font-weight: 800; font-size: 20px; flex: 1; letter-spacing: -0.5px; }
  .nav-logo span { color: var(--accent); }
  .nav-btn { width: 40px; height: 40px; border-radius: 12px; background: var(--bg3); border: none; cursor: pointer; display: flex; align-items: center; justify-content: center; color: var(--text); transition: background 0.2s, transform 0.15s; position: relative; flex-shrink: 0; }
  .nav-btn:active { transform: scale(0.92); }
  .nav-btn.accent { background: var(--accent); box-shadow: var(--shadow-accent); }
  .cart-badge { position: absolute; top: -4px; right: -4px; background: var(--gold); color: #000; border-radius: 99px; font-size: 10px; font-weight: 700; min-width: 18px; height: 18px; display: flex; align-items: center; justify-content: center; padding: 0 4px; font-family: var(--font-head); }
  
  /* ── BOTTOM NAV ── */
  .bottomnav { position: fixed; bottom: 0; left: 50%; transform: translateX(-50%); width: 100%; max-width: 480px; background: rgba(17,17,17,0.96); backdrop-filter: blur(20px); border-top: 1px solid var(--border); height: var(--bottom-h); display: flex; align-items: center; justify-content: space-around; z-index: 100; padding: 0 8px; padding-bottom: env(safe-area-inset-bottom, 0); }
  .bn-item { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 4px; color: var(--text3); cursor: pointer; transition: color 0.2s; padding: 8px 0; }
  .bn-item.active { color: var(--accent); }
  .bn-item span { font-size: 10px; font-weight: 500; letter-spacing: 0.3px; }
  .bn-center { background: linear-gradient(135deg, var(--accent), var(--accent2)); border-radius: 18px; width: 52px; height: 52px; display: flex; align-items: center; justify-content: center; box-shadow: var(--shadow-accent); margin-top: -8px; position: relative; }
  
  /* ── MAIN CONTENT ── */
  .page { padding-bottom: calc(var(--bottom-h) + 16px); min-height: calc(100vh - var(--nav-h)); }
  
  /* ── BANNER ── */
  .banner { margin: 12px 16px; border-radius: var(--radius-lg); overflow: hidden; position: relative; height: 180px; }
  .banner-img { width: 100%; height: 100%; object-fit: cover; }
  .banner-overlay { position: absolute; inset: 0; background: linear-gradient(135deg, rgba(255,69,0,0.85) 0%, rgba(0,0,0,0.3) 100%); }
  .banner-content { position: absolute; inset: 0; padding: 24px 20px; display: flex; flex-direction: column; justify-content: center; }
  .banner-tag { background: rgba(255,255,255,0.15); backdrop-filter: blur(8px); border: 1px solid rgba(255,255,255,0.2); border-radius: 99px; padding: 4px 12px; font-size: 11px; font-weight: 600; letter-spacing: 1px; text-transform: uppercase; width: fit-content; margin-bottom: 10px; }
  .banner-title { font-family: var(--font-head); font-size: 26px; font-weight: 800; line-height: 1.15; letter-spacing: -0.5px; }
  .banner-sub { font-size: 13px; color: rgba(255,255,255,0.75); margin-top: 4px; }
  .banner-btn { margin-top: 14px; background: white; color: var(--accent); border: none; border-radius: 99px; padding: 8px 20px; font-size: 13px; font-weight: 700; cursor: pointer; width: fit-content; font-family: var(--font-head); }
  .banner-dots { display: flex; gap: 6px; position: absolute; bottom: 14px; right: 20px; }
  .banner-dot { width: 6px; height: 6px; border-radius: 99px; background: rgba(255,255,255,0.35); transition: 0.3s; }
  .banner-dot.active { width: 20px; background: white; }
  
  /* ── SEARCH ── */
  .search-wrap { padding: 12px 16px; }
  .search-box { background: var(--bg3); border: 1px solid var(--border); border-radius: var(--radius); display: flex; align-items: center; gap: 10px; padding: 0 16px; height: 48px; transition: border-color 0.2s; }
  .search-box:focus-within { border-color: var(--accent); }
  .search-box input { flex: 1; background: none; border: none; outline: none; color: var(--text); font-size: 15px; font-family: var(--font-body); }
  .search-box input::placeholder { color: var(--text3); }
  
  /* ── CATEGORIES ── */
  .cats-scroll { display: flex; gap: 10px; padding: 4px 16px 12px; overflow-x: auto; scrollbar-width: none; }
  .cats-scroll::-webkit-scrollbar { display: none; }
  .cat-pill { flex-shrink: 0; display: flex; flex-direction: column; align-items: center; gap: 6px; cursor: pointer; }
  .cat-icon { width: 56px; height: 56px; border-radius: 18px; background: var(--bg3); border: 2px solid var(--border); display: flex; align-items: center; justify-content: center; font-size: 24px; transition: all 0.25s; }
  .cat-pill.active .cat-icon { background: var(--accent); border-color: var(--accent); box-shadow: var(--shadow-accent); }
  .cat-label { font-size: 11px; font-weight: 500; color: var(--text2); white-space: nowrap; }
  .cat-pill.active .cat-label { color: var(--accent); font-weight: 600; }
  
  /* ── SECTION HEADER ── */
  .sec-head { display: flex; align-items: center; justify-content: space-between; padding: 4px 16px 12px; }
  .sec-title { font-family: var(--font-head); font-size: 18px; font-weight: 700; }
  .sec-more { font-size: 13px; color: var(--accent); font-weight: 600; cursor: pointer; }
  
  /* ── PRODUCT CARDS ── */
  .products-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; padding: 0 16px; }
  .prod-card { background: var(--bg2); border: 1px solid var(--border); border-radius: var(--radius); overflow: hidden; cursor: pointer; transition: transform 0.2s, box-shadow 0.2s; animation: cardIn 0.4s ease both; position: relative; }
  .prod-card:active { transform: scale(0.97); }
  .prod-card:hover { box-shadow: var(--shadow); border-color: var(--border2); }
  @keyframes cardIn { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
  .prod-img-wrap { position: relative; height: 130px; overflow: hidden; }
  .prod-img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.4s; }
  .prod-card:hover .prod-img { transform: scale(1.06); }
  .prod-badge { position: absolute; top: 8px; left: 8px; background: var(--accent); color: white; border-radius: 99px; font-size: 9px; font-weight: 700; padding: 3px 8px; letter-spacing: 0.5px; text-transform: uppercase; }
  .prod-badge.gold { background: var(--gold); color: #000; }
  .prod-unavail { position: absolute; inset: 0; background: rgba(0,0,0,0.6); display: flex; align-items: center; justify-content: center; }
  .prod-unavail span { background: var(--bg2); color: var(--text2); font-size: 11px; font-weight: 600; padding: 4px 12px; border-radius: 99px; }
  .prod-info { padding: 10px 10px 12px; }
  .prod-name { font-family: var(--font-head); font-size: 13px; font-weight: 700; line-height: 1.3; margin-bottom: 4px; }
  .prod-desc { font-size: 11px; color: var(--text2); line-height: 1.4; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  .prod-footer { display: flex; align-items: center; justify-content: space-between; margin-top: 10px; }
  .prod-price { font-family: var(--font-head); font-size: 15px; font-weight: 800; color: var(--accent); }
  .prod-add { width: 32px; height: 32px; background: var(--accent); border: none; border-radius: 10px; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: transform 0.15s, background 0.2s; box-shadow: 0 4px 12px rgba(255,69,0,0.3); }
  .prod-add:active { transform: scale(0.88); }
  .prod-add.added { background: var(--success); }
  
  /* ── HORIZONTAL SCROLL CARDS ── */
  .h-scroll { display: flex; gap: 12px; padding: 0 16px 4px; overflow-x: auto; scrollbar-width: none; }
  .h-scroll::-webkit-scrollbar { display: none; }
  .feat-card { flex-shrink: 0; width: 200px; background: var(--bg2); border: 1px solid var(--border); border-radius: var(--radius); overflow: hidden; cursor: pointer; transition: transform 0.2s; }
  .feat-card:active { transform: scale(0.97); }
  .feat-img { width: 100%; height: 120px; object-fit: cover; }
  .feat-info { padding: 10px; }
  .feat-name { font-family: var(--font-head); font-size: 13px; font-weight: 700; margin-bottom: 6px; }
  .feat-bottom { display: flex; justify-content: space-between; align-items: center; }
  .feat-price { font-size: 14px; font-weight: 700; color: var(--accent); font-family: var(--font-head); }
  
  /* ── PROMO BANNER ── */
  .promo-strip { margin: 4px 16px 16px; background: linear-gradient(135deg, #1a1a1a, #222); border: 1px solid var(--border2); border-radius: var(--radius); padding: 16px 20px; display: flex; align-items: center; gap: 16px; }
  .promo-icon { width: 48px; height: 48px; background: rgba(245,166,35,0.15); border-radius: 14px; display: flex; align-items: center; justify-content: center; font-size: 22px; flex-shrink: 0; }
  .promo-text { flex: 1; }
  .promo-title { font-family: var(--font-head); font-size: 14px; font-weight: 700; }
  .promo-sub { font-size: 12px; color: var(--text2); margin-top: 2px; }
  .promo-code { background: var(--gold); color: #000; font-size: 11px; font-weight: 800; padding: 4px 10px; border-radius: 99px; letter-spacing: 1px; }
  
  /* ── CART SLIDE ── */
  .cart-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.7); z-index: 200; backdrop-filter: blur(4px); animation: fadeIn 0.25s ease; }
  .cart-sheet { position: fixed; bottom: 0; left: 50%; transform: translateX(-50%); width: 100%; max-width: 480px; background: var(--bg2); border-radius: 28px 28px 0 0; z-index: 201; max-height: 88vh; display: flex; flex-direction: column; animation: slideUp 0.35s cubic-bezier(.34,.95,.54,1); }
  .cart-handle { width: 36px; height: 4px; background: var(--border2); border-radius: 99px; margin: 12px auto 0; flex-shrink: 0; }
  .cart-head { padding: 16px 20px 12px; display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; border-bottom: 1px solid var(--border); }
  .cart-title { font-family: var(--font-head); font-size: 20px; font-weight: 800; }
  .cart-body { overflow-y: auto; flex: 1; padding: 12px 0; }
  .cart-item { display: flex; align-items: center; gap: 12px; padding: 10px 20px; transition: background 0.2s; }
  .cart-item:active { background: var(--bg3); }
  .ci-img { width: 60px; height: 60px; border-radius: 12px; object-fit: cover; flex-shrink: 0; }
  .ci-info { flex: 1; min-width: 0; }
  .ci-name { font-size: 14px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .ci-price { font-size: 13px; color: var(--accent); font-weight: 700; margin-top: 2px; }
  .ci-qty { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
  .qty-btn { width: 28px; height: 28px; border-radius: 8px; background: var(--bg4); border: none; display: flex; align-items: center; justify-content: center; cursor: pointer; color: var(--text); transition: background 0.15s; }
  .qty-btn:active { background: var(--accent); }
  .qty-num { font-size: 14px; font-weight: 700; min-width: 20px; text-align: center; }
  .cart-footer { padding: 16px 20px; border-top: 1px solid var(--border); flex-shrink: 0; padding-bottom: calc(16px + env(safe-area-inset-bottom, 0)); }
  .cart-summary { margin-bottom: 14px; }
  .cart-row { display: flex; justify-content: space-between; font-size: 14px; color: var(--text2); margin-bottom: 6px; }
  .cart-row.total { color: var(--text); font-size: 16px; font-weight: 700; margin-top: 10px; padding-top: 10px; border-top: 1px solid var(--border); }
  .coupon-row { display: flex; gap: 8px; margin-bottom: 14px; }
  .coupon-input { flex: 1; background: var(--bg3); border: 1px solid var(--border); border-radius: var(--radius-sm); padding: 0 14px; height: 42px; color: var(--text); font-size: 13px; font-family: var(--font-body); outline: none; transition: border-color 0.2s; text-transform: uppercase; }
  .coupon-input:focus { border-color: var(--accent); }
  .coupon-btn { background: var(--bg3); border: 1px solid var(--border); border-radius: var(--radius-sm); padding: 0 16px; font-size: 13px; font-weight: 600; color: var(--accent); cursor: pointer; white-space: nowrap; }
  .cart-empty { text-align: center; padding: 40px 20px; color: var(--text2); }
  .cart-empty .e-icon { font-size: 48px; margin-bottom: 12px; }
  .cart-empty p { font-size: 15px; font-weight: 500; margin-bottom: 4px; }
  .cart-empty small { font-size: 13px; }
  @keyframes slideUp { from { transform: translate(-50%, 100%); } to { transform: translate(-50%, 0); } }
  @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
  
  /* ── CHECKOUT ── */
  .checkout-page { padding: 16px; }
  .checkout-section { background: var(--bg2); border: 1px solid var(--border); border-radius: var(--radius); margin-bottom: 16px; overflow: hidden; }
  .cs-head { padding: 16px 16px 12px; border-bottom: 1px solid var(--border); display: flex; align-items: center; gap: 10px; }
  .cs-num { width: 28px; height: 28px; background: var(--accent); border-radius: 8px; display: flex; align-items: center; justify-content: center; font-family: var(--font-head); font-size: 13px; font-weight: 800; flex-shrink: 0; }
  .cs-title { font-family: var(--font-head); font-size: 15px; font-weight: 700; }
  .cs-body { padding: 16px; }
  .field-group { display: flex; flex-direction: column; gap: 10px; }
  .field { display: flex; flex-direction: column; gap: 6px; }
  .field label { font-size: 12px; font-weight: 600; color: var(--text2); text-transform: uppercase; letter-spacing: 0.5px; }
  .field input, .field textarea, .field select { background: var(--bg3); border: 1px solid var(--border); border-radius: var(--radius-sm); padding: 12px 14px; color: var(--text); font-size: 15px; font-family: var(--font-body); outline: none; transition: border-color 0.2s; resize: none; appearance: none; }
  .field input:focus, .field textarea:focus, .field select:focus { border-color: var(--accent); }
  .field textarea { height: 80px; }
  .payment-option { display: flex; align-items: center; gap: 12px; padding: 14px; background: var(--bg3); border: 2px solid var(--border); border-radius: var(--radius-sm); cursor: pointer; transition: border-color 0.2s; margin-bottom: 10px; }
  .payment-option.selected { border-color: var(--accent); background: rgba(255,69,0,0.06); }
  .pay-icon { width: 40px; height: 40px; background: var(--bg4); border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 20px; }
  .pay-info { flex: 1; }
  .pay-name { font-size: 14px; font-weight: 600; }
  .pay-sub { font-size: 12px; color: var(--text2); margin-top: 2px; }
  .pay-check { width: 20px; height: 20px; border-radius: 99px; border: 2px solid var(--border2); display: flex; align-items: center; justify-content: center; transition: 0.2s; }
  .payment-option.selected .pay-check { background: var(--accent); border-color: var(--accent); }
  .checkout-summary { background: var(--bg2); border: 1px solid var(--border); border-radius: var(--radius); padding: 16px; margin-bottom: 16px; }
  .co-item { display: flex; justify-content: space-between; align-items: center; padding: 8px 0; border-bottom: 1px solid var(--border); }
  .co-item:last-child { border: none; }
  .co-item-name { font-size: 14px; }
  .co-item-qty { font-size: 12px; color: var(--text2); }
  .co-item-price { font-size: 14px; font-weight: 600; color: var(--accent); }
  .checkout-total { background: linear-gradient(135deg, var(--accent), var(--accent2)); border-radius: var(--radius); padding: 18px 20px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: center; }
  .ct-label { font-family: var(--font-head); font-size: 14px; font-weight: 600; }
  .ct-amount { font-family: var(--font-head); font-size: 24px; font-weight: 800; }
  
  /* ── SUCCESS ── */
  .success-page { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 40px 24px; text-align: center; min-height: 70vh; }
  .success-icon { width: 90px; height: 90px; background: rgba(34,197,94,0.15); border-radius: 99px; display: flex; align-items: center; justify-content: center; margin-bottom: 20px; animation: popIn 0.6s cubic-bezier(.34,1.56,.64,1) both; }
  @keyframes popIn { from { transform: scale(0); opacity: 0; } to { transform: scale(1); opacity: 1; } }
  .success-title { font-family: var(--font-head); font-size: 26px; font-weight: 800; margin-bottom: 8px; }
  .success-sub { color: var(--text2); font-size: 15px; line-height: 1.5; max-width: 280px; }
  .order-id { background: var(--bg3); border: 1px solid var(--border); border-radius: var(--radius-sm); padding: 12px 20px; margin: 24px 0; font-family: var(--font-head); font-size: 13px; letter-spacing: 2px; color: var(--gold); }
  .tracking-steps { width: 100%; margin: 24px 0; }
  .t-step { display: flex; align-items: center; gap: 12px; padding: 12px 0; }
  .t-dot { width: 36px; height: 36px; border-radius: 99px; flex-shrink: 0; display: flex; align-items: center; justify-content: center; transition: 0.3s; }
  .t-dot.done { background: rgba(34,197,94,0.2); color: var(--success); }
  .t-dot.active { background: rgba(255,69,0,0.2); color: var(--accent); }
  .t-dot.pending { background: var(--bg3); color: var(--text3); }
  .t-info { flex: 1; text-align: left; }
  .t-name { font-size: 14px; font-weight: 600; }
  .t-time { font-size: 12px; color: var(--text2); margin-top: 2px; }
  .t-line { width: 2px; height: 20px; background: var(--border); margin-left: 17px; }
  
  /* ── ORDERS ── */
  .orders-page { padding: 16px; }
  .order-card { background: var(--bg2); border: 1px solid var(--border); border-radius: var(--radius); padding: 16px; margin-bottom: 12px; }
  .oc-head { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12px; }
  .oc-id { font-family: var(--font-head); font-size: 13px; font-weight: 700; letter-spacing: 1px; }
  .oc-date { font-size: 11px; color: var(--text2); margin-top: 2px; }
  .status-badge { padding: 4px 10px; border-radius: 99px; font-size: 11px; font-weight: 700; }
  .status-pendiente { background: rgba(245,166,35,0.15); color: var(--gold); }
  .status-confirmado { background: rgba(59,130,246,0.15); color: #60a5fa; }
  .status-preparando { background: rgba(255,69,0,0.15); color: var(--accent); }
  .status-en-camino { background: rgba(139,92,246,0.15); color: #a78bfa; }
  .status-entregado { background: rgba(34,197,94,0.15); color: var(--success); }
  .oc-items { font-size: 13px; color: var(--text2); margin-bottom: 10px; }
  .oc-footer { display: flex; justify-content: space-between; align-items: center; }
  .oc-total { font-family: var(--font-head); font-size: 16px; font-weight: 800; color: var(--accent); }
  
  /* ── ADMIN ── */
  .admin-page { padding: 16px; }
  .admin-login { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 70vh; padding: 24px; }
  .admin-logo { width: 70px; height: 70px; background: linear-gradient(135deg, var(--accent), var(--accent3)); border-radius: 20px; display: flex; align-items: center; justify-content: center; font-size: 32px; margin-bottom: 20px; box-shadow: var(--shadow-accent); }
  .admin-title { font-family: var(--font-head); font-size: 22px; font-weight: 800; margin-bottom: 6px; }
  .admin-sub { font-size: 14px; color: var(--text2); margin-bottom: 32px; }
  .login-form { width: 100%; max-width: 320px; display: flex; flex-direction: column; gap: 14px; }
  .admin-tabs { display: flex; background: var(--bg2); border: 1px solid var(--border); border-radius: var(--radius-sm); padding: 4px; gap: 4px; margin-bottom: 16px; }
  .admin-tab { flex: 1; padding: 8px; border-radius: 8px; border: none; background: none; color: var(--text2); font-size: 12px; font-weight: 600; cursor: pointer; transition: 0.2s; font-family: var(--font-body); text-align: center; }
  .admin-tab.active { background: var(--accent); color: white; }
  .admin-card { background: var(--bg2); border: 1px solid var(--border); border-radius: var(--radius); padding: 16px; margin-bottom: 12px; }
  .admin-prod-row { display: flex; align-items: center; gap: 12px; }
  .admin-prod-img { width: 56px; height: 56px; border-radius: 10px; object-fit: cover; flex-shrink: 0; }
  .admin-prod-info { flex: 1; min-width: 0; }
  .admin-prod-name { font-size: 14px; font-weight: 600; }
  .admin-prod-cat { font-size: 11px; color: var(--text2); margin-top: 2px; }
  .admin-prod-price { font-size: 15px; font-weight: 800; color: var(--accent); font-family: var(--font-head); }
  .admin-actions { display: flex; gap: 8px; margin-top: 10px; }
  .btn-icon { width: 34px; height: 34px; border-radius: 8px; border: none; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: 0.15s; }
  .btn-icon:active { transform: scale(0.9); }
  .btn-icon.edit { background: rgba(59,130,246,0.15); color: #60a5fa; }
  .btn-icon.del { background: rgba(239,68,68,0.15); color: #f87171; }
  .toggle-avail { background: rgba(34,197,94,0.12); color: var(--success); border: none; border-radius: 99px; padding: 4px 12px; font-size: 11px; font-weight: 600; cursor: pointer; transition: 0.2s; font-family: var(--font-body); }
  .toggle-avail.off { background: rgba(100,100,100,0.15); color: var(--text3); }
  .stats-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 16px; }
  .stat-card { background: var(--bg2); border: 1px solid var(--border); border-radius: var(--radius-sm); padding: 16px; }
  .stat-val { font-family: var(--font-head); font-size: 22px; font-weight: 800; }
  .stat-label { font-size: 11px; color: var(--text2); margin-top: 4px; text-transform: uppercase; letter-spacing: 0.5px; }
  
  /* ── MODAL ── */
  .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.75); z-index: 300; display: flex; align-items: flex-end; justify-content: center; backdrop-filter: blur(4px); animation: fadeIn 0.2s; }
  .modal-sheet { background: var(--bg2); border-radius: 28px 28px 0 0; width: 100%; max-width: 480px; max-height: 92vh; overflow-y: auto; padding: 20px 20px 36px; animation: slideUp 0.3s cubic-bezier(.34,.95,.54,1); }
  .modal-handle { width: 36px; height: 4px; background: var(--border2); border-radius: 99px; margin: 0 auto 20px; }
  .modal-title { font-family: var(--font-head); font-size: 20px; font-weight: 800; margin-bottom: 20px; }
  
  /* ── BUTTONS ── */
  .btn-primary { width: 100%; background: linear-gradient(135deg, var(--accent), var(--accent2)); color: white; border: none; border-radius: var(--radius); padding: 16px; font-size: 16px; font-weight: 700; cursor: pointer; font-family: var(--font-head); letter-spacing: 0.3px; transition: transform 0.15s, box-shadow 0.2s; box-shadow: var(--shadow-accent); }
  .btn-primary:active { transform: scale(0.97); }
  .btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }
  .btn-secondary { width: 100%; background: var(--bg3); color: var(--text); border: 1px solid var(--border2); border-radius: var(--radius); padding: 14px; font-size: 15px; font-weight: 600; cursor: pointer; font-family: var(--font-head); transition: background 0.2s; }
  .btn-secondary:active { background: var(--bg4); }
  .btn-danger { background: rgba(239,68,68,0.15); color: #f87171; border: 1px solid rgba(239,68,68,0.2); border-radius: var(--radius-sm); padding: 10px 16px; font-size: 14px; font-weight: 600; cursor: pointer; font-family: var(--font-body); }
  .btn-success { background: linear-gradient(135deg, #16a34a, #22c55e); color: white; border: none; border-radius: var(--radius); padding: 14px 20px; font-size: 14px; font-weight: 700; cursor: pointer; font-family: var(--font-head); transition: 0.15s; }
  
  /* ── WHATSAPP FAB ── */
  .wa-fab { position: fixed; bottom: calc(var(--bottom-h) + 16px); right: 16px; z-index: 50; }
  .wa-fab-btn { width: 52px; height: 52px; border-radius: 16px; background: #25D366; border: none; display: flex; align-items: center; justify-content: center; cursor: pointer; box-shadow: 0 4px 20px rgba(37,211,102,0.35); animation: pulse 2.5s infinite; }
  @keyframes pulse { 0%, 100% { box-shadow: 0 4px 20px rgba(37,211,102,0.35); } 50% { box-shadow: 0 4px 28px rgba(37,211,102,0.55); } }
  
  /* ── TOAST ── */
  .toast { position: fixed; top: 80px; left: 50%; transform: translateX(-50%); background: var(--bg3); border: 1px solid var(--border2); border-radius: 99px; padding: 10px 20px; font-size: 14px; font-weight: 500; z-index: 500; white-space: nowrap; animation: toastIn 0.3s ease, toastOut 0.3s ease 2s forwards; box-shadow: var(--shadow); }
  .toast.success { border-color: rgba(34,197,94,0.3); color: var(--success); }
  .toast.error { border-color: rgba(239,68,68,0.3); color: #f87171; }
  @keyframes toastIn { from { opacity: 0; transform: translate(-50%, -10px); } to { opacity: 1; transform: translate(-50%, 0); } }
  @keyframes toastOut { to { opacity: 0; transform: translate(-50%, -10px); } }
  
  /* ── MISC ── */
  .divider { height: 1px; background: var(--border); margin: 8px 0; }
  .empty-state { text-align: center; padding: 48px 24px; color: var(--text2); }
  .empty-state .e-icon { font-size: 52px; margin-bottom: 14px; }
  .empty-state h3 { font-family: var(--font-head); font-size: 18px; font-weight: 700; color: var(--text); margin-bottom: 6px; }
  .empty-state p { font-size: 14px; line-height: 1.5; }
  .badge-row { display: flex; align-items: center; gap: 6px; padding: 8px 16px 0; overflow-x: auto; scrollbar-width: none; }
  .badge-row::-webkit-scrollbar { display: none; }
  .info-badge { flex-shrink: 0; background: var(--bg3); border: 1px solid var(--border); border-radius: 99px; padding: 5px 12px; font-size: 11px; font-weight: 500; color: var(--text2); display: flex; align-items: center; gap: 5px; }
  .page-header { display: flex; align-items: center; gap: 12px; padding: 16px 16px 8px; }
  .page-header h1 { font-family: var(--font-head); font-size: 22px; font-weight: 800; }
`;

// ─── TOAST ────────────────────────────────────────────────────────────────────
function Toast({ msg, type }) {
  return <div className={`toast ${type}`}>{msg}</div>;
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [splash, setSplash] = useState(true);
  const [page, setPage] = useState('home');
  const [products, setProducts] = useState(SAMPLE_PRODUCTS);
  const [orders, setOrders] = useState([]);
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Todos');
  const [checkoutData, setCheckoutData] = useState(null);
  const [orderSuccess, setOrderSuccess] = useState(null);
  const [adminAuth, setAdminAuth] = useState(false);
  const [toast, setToast] = useState(null);
  const [coupon, setCoupon] = useState('');
  const [discount, setDiscount] = useState(0);
  const [couponApplied, setCouponApplied] = useState('');
  const [editProduct, setEditProduct] = useState(null);
  const [addProductOpen, setAddProductOpen] = useState(false);
  const [bannerIdx, setBannerIdx] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => setSplash(false), 2800);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const t = setInterval(() => setBannerIdx((i) => (i + 1) % 3), 3500);
    return () => clearInterval(t);
  }, []);

  const showToast = useCallback((msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2400);
  }, []);

  const addToCart = useCallback(
    (product) => {
      setCart((prev) => {
        const existing = prev.find((i) => i.id === product.id);
        if (existing)
          return prev.map((i) =>
            i.id === product.id ? { ...i, qty: i.qty + 1 } : i
          );
        return [...prev, { ...product, qty: 1 }];
      });
      showToast(`${product.nombre} agregado 🔥`);
    },
    [showToast]
  );

  const updateQty = (id, delta) => {
    setCart((prev) => {
      const updated = prev.map((i) =>
        i.id === id ? { ...i, qty: Math.max(0, i.qty + delta) } : i
      );
      return updated.filter((i) => i.qty > 0);
    });
  };

  const cartCount = cart.reduce((s, i) => s + i.qty, 0);
  const subtotal = cart.reduce((s, i) => s + i.precio * i.qty, 0);
  const discountAmt = Math.round((subtotal * discount) / 100);
  const total = subtotal - discountAmt + (cart.length > 0 ? DELIVERY_FEE : 0);

  const applyCoupon = () => {
    const code = coupon.toUpperCase();
    if (PROMO_CODES[code]) {
      setDiscount(PROMO_CODES[code]);
      setCouponApplied(code);
      showToast(`¡Cupón aplicado! ${PROMO_CODES[code]}% de descuento`);
    } else {
      showToast('Cupón inválido', 'error');
    }
  };

  const filteredProducts = products.filter((p) => {
    const matchCat = category === 'Todos' || p.categoria === category;
    const matchSearch =
      !search ||
      p.nombre.toLowerCase().includes(search.toLowerCase()) ||
      p.descripcion.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const featured = products.filter((p) => p.destacado && p.disponible);

  const sendWhatsApp = (orderData) => {
    const items = orderData.cart
      .map((i) => ` • ${i.nombre} x${i.qty} — ${fmt(i.precio * i.qty)}`)
      .join('\n');
    const disc =
      orderData.discount > 0
        ? `\n🏷️ Descuento (${orderData.coupon}): -${fmt(
            Math.round((orderData.subtotal * orderData.discount) / 100)
          )}`
        : '';
    const msg = `🍔 *NUEVO PEDIDO*\n\n👤 *Cliente:* ${
      orderData.nombre
    }\n📱 *Teléfono:* ${orderData.telefono}\n📍 *Dirección:* ${
      orderData.direccion
    }${
      orderData.referencias ? '\n📌 Referencia: ' + orderData.referencias : ''
    }\n\n*Productos:*\n${items}\n\n💰 Subtotal: ${fmt(
      orderData.subtotal
    )}${disc}\n🛵 Envío: ${fmt(DELIVERY_FEE)}\n\n✅ *TOTAL: ${fmt(
      orderData.total
    )}*\n💳 Pago: ${orderData.metodoPago}\n\n🕐 ${new Date().toLocaleString(
      'es-AR'
    )}`;
    window.open(
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`,
      '_blank'
    );
  };

  const handleCheckout = (formData) => {
    const orderId = `ORD-${Date.now().toString(36).toUpperCase()}`;
    const order = {
      id: orderId,
      ...formData,
      cart: [...cart],
      subtotal,
      discount,
      coupon: couponApplied,
      total,
      estado: 'Pendiente',
      fecha: new Date().toISOString(),
    };
    setOrders((prev) => [order, ...prev]);
    sendWhatsApp(order);
    setCart([]);
    setDiscount(0);
    setCouponApplied('');
    setOrderSuccess(order);
    setPage('success');
  };

  const bannerData = [
    {
      title: '¡Smash Burgers\nRecién Hechas!',
      sub: 'Doble carne, extra cheddar',
      tag: '⚡ Pedí Ahora',
      img: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=80',
    },
    {
      title: 'Pizzas al\nHorno de Piedra',
      sub: 'Masa artesanal, ingredientes frescos',
      tag: '🍕 Ver Menú',
      img: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=600&q=80',
    },
    {
      title: 'Combos para\nCompartir',
      sub: '2 personas desde $18.500',
      tag: '🎁 Ver Combos',
      img: 'https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?w=600&q=80',
    },
  ];

  return (
    <>
      <style>{CSS}</style>
      <div id="app-root">
        {splash && (
          <div className="splash">
            <div className="splash-logo">🍔</div>
            <div className="splash-name">
              La cocina de<span>mamá</span>
            </div>
            <div className="splash-sub">Premium Delivery</div>
            <div className="splash-bar">
              <div className="splash-bar-fill" />
            </div>
          </div>
        )}

        {toast && <Toast msg={toast.msg} type={toast.type} />}

        {/* TOP NAV */}
        {page !== 'checkout' && page !== 'success' && (
          <nav className="topnav">
            {page !== 'home' && page !== 'orders' && page !== 'admin' ? (
              <button className="nav-btn" onClick={() => setPage('home')}>
                <Icon name="back" size={20} />
              </button>
            ) : null}
            <div className="nav-logo">
              La cocina de<span>mamá</span>
            </div>
            {page === 'admin' ? (
              adminAuth && (
                <button className="nav-btn" onClick={() => setAdminAuth(false)}>
                  <Icon name="lock" size={18} />
                </button>
              )
            ) : (
              <button
                className="nav-btn accent"
                onClick={() => setCartOpen(true)}
                style={{ position: 'relative' }}
              >
                <Icon name="cart" size={20} />
                {cartCount > 0 && (
                  <span className="cart-badge">{cartCount}</span>
                )}
              </button>
            )}
          </nav>
        )}

        {/* PAGES */}
        {page === 'home' && (
          <HomePage
            products={filteredProducts}
            featured={featured}
            category={category}
            setCategory={setCategory}
            search={search}
            setSearch={setSearch}
            addToCart={addToCart}
            cart={cart}
            bannerData={bannerData}
            bannerIdx={bannerIdx}
            setBannerIdx={setBannerIdx}
            cartCount={cartCount}
            total={total}
            setCartOpen={setCartOpen}
          />
        )}
        {page === 'checkout' && (
          <CheckoutPage
            cart={cart}
            subtotal={subtotal}
            discount={discount}
            discountAmt={discountAmt}
            total={total}
            couponApplied={couponApplied}
            onBack={() => setPage('home')}
            onSubmit={handleCheckout}
          />
        )}
        {page === 'success' && orderSuccess && (
          <SuccessPage
            order={orderSuccess}
            onHome={() => {
              setPage('home');
              setOrderSuccess(null);
            }}
          />
        )}
        {page === 'orders' && <OrdersPage orders={orders} />}
        {page === 'admin' && (
          <AdminPage
            auth={adminAuth}
            setAuth={setAdminAuth}
            products={products}
            setProducts={setProducts}
            orders={orders}
            setOrders={setOrders}
            showToast={showToast}
          />
        )}

        {/* CART DRAWER */}
        {cartOpen && (
          <CartDrawer
            cart={cart}
            updateQty={updateQty}
            subtotal={subtotal}
            discount={discount}
            discountAmt={discountAmt}
            total={total}
            coupon={coupon}
            setCoupon={setCoupon}
            couponApplied={couponApplied}
            applyCoupon={applyCoupon}
            onClose={() => setCartOpen(false)}
            onCheckout={() => {
              setCartOpen(false);
              setPage('checkout');
            }}
          />
        )}

        {/* WHATSAPP FAB */}
        {page === 'home' && (
          <div className="wa-fab">
            <button
              className="wa-fab-btn"
              onClick={() =>
                window.open(`https://wa.me/${WHATSAPP_NUMBER}`, '_blank')
              }
            >
              <Icon name="whatsapp" size={26} color="white" />
            </button>
          </div>
        )}

        {/* BOTTOM NAV */}
        {page !== 'checkout' && page !== 'success' && (
          <nav className="bottomnav">
            <div
              className={`bn-item ${page === 'home' ? 'active' : ''}`}
              onClick={() => setPage('home')}
            >
              <Icon name="home" size={22} />
              <span>Inicio</span>
            </div>
            <div
              className={`bn-item ${page === 'search' ? 'active' : ''}`}
              onClick={() => {
                setPage('home');
                setTimeout(
                  () => document.querySelector('.search-box input')?.focus(),
                  100
                );
              }}
            >
              <Icon name="search" size={22} />
              <span>Buscar</span>
            </div>
            <div className="bn-item" onClick={() => setCartOpen(true)}>
              <div className="bn-center">
                <Icon name="cart" size={24} color="white" />
                {cartCount > 0 && (
                  <span className="cart-badge" style={{ top: -6, right: -6 }}>
                    {cartCount}
                  </span>
                )}
              </div>
              <span style={{ marginTop: 4 }}>Carrito</span>
            </div>
            <div
              className={`bn-item ${page === 'orders' ? 'active' : ''}`}
              onClick={() => setPage('orders')}
            >
              <Icon name="orders" size={22} />
              <span>Pedidos</span>
            </div>
            <div
              className={`bn-item ${page === 'admin' ? 'active' : ''}`}
              onClick={() => setPage('admin')}
            >
              <Icon name="user" size={22} />
              <span>Admin</span>
            </div>
          </nav>
        )}
      </div>
    </>
  );
}

// ─── HOME PAGE ────────────────────────────────────────────────────────────────
function HomePage({
  products,
  featured,
  category,
  setCategory,
  search,
  setSearch,
  addToCart,
  cart,
  bannerData,
  bannerIdx,
  setBannerIdx,
  cartCount,
  total,
  setCartOpen,
}) {
  const [addedIds, setAddedIds] = useState(new Set());
  const handleAdd = (p) => {
    addToCart(p);
    setAddedIds((prev) => new Set([...prev, p.id]));
    setTimeout(
      () =>
        setAddedIds((prev) => {
          const n = new Set(prev);
          n.delete(p.id);
          return n;
        }),
      1000
    );
  };

  return (
    <div className="page">
      {/* BANNER */}
      <div className="banner" style={{ cursor: 'pointer' }}>
        <img
          className="banner-img"
          src={bannerData[bannerIdx].img}
          alt="Banner"
        />
        <div className="banner-overlay" />
        <div className="banner-content">
          <div className="banner-tag">{bannerData[bannerIdx].tag}</div>
          <div className="banner-title" style={{ whiteSpace: 'pre-line' }}>
            {bannerData[bannerIdx].title}
          </div>
          <div className="banner-sub">{bannerData[bannerIdx].sub}</div>
          <button className="banner-btn">Ver menú →</button>
        </div>
        <div className="banner-dots">
          {bannerData.map((_, i) => (
            <div
              key={i}
              className={`banner-dot ${i === bannerIdx ? 'active' : ''}`}
              onClick={() => setBannerIdx(i)}
            />
          ))}
        </div>
      </div>

      {/* BADGES */}
      <div className="badge-row">
        <div className="info-badge">
          <Icon name="truck" size={13} />
          Envío $3.oo
        </div>
        <div className="info-badge">⏱️ 25-40 min</div>
        <div className="info-badge">
          <Icon name="star" size={13} color="#f5a623" />
          4.8 (2.4k reseñas)
        </div>
        <div className="info-badge">🔥 Abierto ahora</div>
      </div>

      {/* SEARCH */}
      <div className="search-wrap">
        <div className="search-box">
          <Icon name="search" size={18} color="var(--text3)" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar burgers, pizzas, combos..."
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: 'var(--text3)',
              }}
            >
              <Icon name="close" size={16} />
            </button>
          )}
        </div>
      </div>

      {/* PROMO */}
      {!search && (
        <div className="promo-strip">
          <div className="promo-icon">🏷️</div>
          <div className="promo-text">
            <div className="promo-title">¡Tu primer pedido con descuento!</div>
            <div className="promo-sub">Usá el código en el carrito</div>
          </div>
          <div className="promo-code">BIENVENIDO</div>
        </div>
      )}

      {/* CATEGORIES */}
      {!search && (
        <div className="cats-scroll">
          {CATEGORIES.map((c) => (
            <div
              key={c}
              className={`cat-pill ${category === c ? 'active' : ''}`}
              onClick={() => setCategory(c)}
            >
              <div className="cat-icon">{CATEGORY_ICONS[c]}</div>
              <div className="cat-label">{c}</div>
            </div>
          ))}
        </div>
      )}

      {/* FEATURED / MÁS VENDIDOS */}
      {!search && category === 'Todos' && featured.length > 0 && (
        <>
          <div className="sec-head">
            <div className="sec-title">🔥 Más Vendidos</div>
          </div>
          <div className="h-scroll">
            {featured.map((p) => (
              <div
                key={p.id}
                className="feat-card"
                onClick={() => handleAdd(p)}
              >
                <img className="feat-img" src={p.imagen} alt={p.nombre} />
                <div className="feat-info">
                  <div className="feat-name">{p.nombre}</div>
                  <div className="feat-bottom">
                    <div className="feat-price">{fmt(p.precio)}</div>
                    <div
                      className="prod-add"
                      style={{ width: 28, height: 28, borderRadius: 8 }}
                    >
                      <Icon name="plus" size={14} color="white" />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* PRODUCTS */}
      <div className="sec-head">
        <div className="sec-title">
          {search
            ? `Resultados (${products.length})`
            : category === 'Todos'
            ? 'Todo el Menú'
            : category}
        </div>
        {!search && <div className="sec-more">{products.length} items</div>}
      </div>

      {products.length === 0 ? (
        <div className="empty-state">
          <div className="e-icon">🔍</div>
          <h3>Sin resultados</h3>
          <p>No encontramos productos para "{search}"</p>
        </div>
      ) : (
        <div className="products-grid">
          {products.map((p, idx) => (
            <div
              key={p.id}
              className="prod-card"
              style={{ animationDelay: `${idx * 0.05}s` }}
            >
              <div className="prod-img-wrap">
                <img
                  className="prod-img"
                  src={p.imagen}
                  alt={p.nombre}
                  loading="lazy"
                />
                {p.destacado && <div className="prod-badge gold">⭐ Top</div>}
                {!p.disponible && (
                  <div className="prod-unavail">
                    <span>No disponible</span>
                  </div>
                )}
              </div>
              <div className="prod-info">
                <div className="prod-name">{p.nombre}</div>
                <div className="prod-desc">{p.descripcion}</div>
                <div className="prod-footer">
                  <div className="prod-price">{fmt(p.precio)}</div>
                  <button
                    className={`prod-add ${addedIds.has(p.id) ? 'added' : ''}`}
                    onClick={() => p.disponible && handleAdd(p)}
                    disabled={!p.disponible}
                  >
                    {addedIds.has(p.id) ? (
                      <Icon name="check" size={15} color="white" />
                    ) : (
                      <Icon name="plus" size={15} color="white" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MINI CART BAR */}
      {cartCount > 0 && (
        <div
          style={{
            position: 'fixed',
            bottom: 'calc(var(--bottom-h) + 12px)',
            left: '50%',
            transform: 'translateX(-50%)',
            width: 'calc(100% - 32px)',
            maxWidth: 416,
            zIndex: 50,
          }}
        >
          <button
            className="btn-primary"
            onClick={() => setCartOpen(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '14px 20px',
            }}
          >
            <span
              style={{
                background: 'rgba(255,255,255,0.25)',
                borderRadius: 8,
                width: 28,
                height: 28,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 13,
                fontWeight: 800,
              }}
            >
              {cartCount}
            </span>
            <span>Ver carrito</span>
            <span>{fmt(total)}</span>
          </button>
        </div>
      )}
    </div>
  );
}

// ─── CART DRAWER ──────────────────────────────────────────────────────────────
function CartDrawer({
  cart,
  updateQty,
  subtotal,
  discount,
  discountAmt,
  total,
  coupon,
  setCoupon,
  couponApplied,
  applyCoupon,
  onClose,
  onCheckout,
}) {
  return (
    <>
      <div className="cart-overlay" onClick={onClose} />
      <div className="cart-sheet">
        <div className="cart-handle" />
        <div className="cart-head">
          <div className="cart-title">Mi Carrito 🛒</div>
          <button className="nav-btn" onClick={onClose}>
            <Icon name="close" size={20} />
          </button>
        </div>

        <div className="cart-body">
          {cart.length === 0 ? (
            <div className="cart-empty">
              <div className="e-icon">🛒</div>
              <p>Tu carrito está vacío</p>
              <small>Agregá productos del menú</small>
            </div>
          ) : (
            cart.map((item) => (
              <div key={item.id} className="cart-item">
                <img className="ci-img" src={item.imagen} alt={item.nombre} />
                <div className="ci-info">
                  <div className="ci-name">{item.nombre}</div>
                  <div className="ci-price">{fmt(item.precio)}</div>
                </div>
                <div className="ci-qty">
                  <button
                    className="qty-btn"
                    onClick={() => updateQty(item.id, -1)}
                  >
                    <Icon name="minus" size={14} />
                  </button>
                  <div className="qty-num">{item.qty}</div>
                  <button
                    className="qty-btn"
                    onClick={() => updateQty(item.id, 1)}
                  >
                    <Icon name="plus" size={14} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="cart-footer">
            <div className="coupon-row">
              <input
                className="coupon-input"
                placeholder="Código de descuento"
                value={coupon}
                onChange={(e) => setCoupon(e.target.value.toUpperCase())}
                disabled={!!couponApplied}
              />
              <button
                className="coupon-btn"
                onClick={applyCoupon}
                disabled={!!couponApplied}
              >
                {couponApplied ? '✓ Aplicado' : 'Aplicar'}
              </button>
            </div>
            <div className="cart-summary">
              <div className="cart-row">
                <span>Subtotal</span>
                <span>{fmt(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="cart-row" style={{ color: 'var(--success)' }}>
                  <span>Descuento ({discount}%)</span>
                  <span>-{fmt(discountAmt)}</span>
                </div>
              )}
              <div className="cart-row">
                <span>Envío</span>
                <span>{fmt(DELIVERY_FEE)}</span>
              </div>
              <div className="cart-row total">
                <span>Total</span>
                <span style={{ color: 'var(--accent)' }}>{fmt(total)}</span>
              </div>
            </div>
            <button className="btn-primary" onClick={onCheckout}>
              Confirmar Pedido →
            </button>
          </div>
        )}
      </div>
    </>
  );
}

// ─── CHECKOUT PAGE ────────────────────────────────────────────────────────────
function CheckoutPage({
  cart,
  subtotal,
  discount,
  discountAmt,
  total,
  couponApplied,
  onBack,
  onSubmit,
}) {
  const [form, setForm] = useState({
    nombre: '',
    telefono: '',
    direccion: '',
    referencias: '',
    metodoPago: 'Contra entrega',
  });
  const [loading, setLoading] = useState(false);

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));
  const valid = form.nombre && form.telefono && form.direccion;

  const handleSubmit = async () => {
    if (!valid) return;
    setLoading(true);
    await new Promise((r) => setTimeout(r, 800));
    onSubmit(form);
    setLoading(false);
  };

  return (
    <div className="page" style={{ paddingBottom: 24 }}>
      <div className="page-header">
        <button className="nav-btn" onClick={onBack}>
          <Icon name="back" size={20} />
        </button>
        <h1>Checkout</h1>
      </div>

      <div className="checkout-page">
        {/* DATOS */}
        <div className="checkout-section">
          <div className="cs-head">
            <div className="cs-num">1</div>
            <div className="cs-title">Tus Datos</div>
          </div>
          <div className="cs-body">
            <div className="field-group">
              <div className="field">
                <label>Nombre completo</label>
                <input
                  placeholder="Ej: Juan García"
                  value={form.nombre}
                  onChange={(e) => set('nombre', e.target.value)}
                />
              </div>
              <div className="field">
                <label>Teléfono / WhatsApp</label>
                <input
                  placeholder="+54 9 11 1234-5678"
                  value={form.telefono}
                  onChange={(e) => set('telefono', e.target.value)}
                  type="tel"
                />
              </div>
            </div>
          </div>
        </div>

        {/* ENTREGA */}
        <div className="checkout-section">
          <div className="cs-head">
            <div className="cs-num">2</div>
            <div className="cs-title">Entrega</div>
          </div>
          <div className="cs-body">
            <div className="field-group">
              <div className="field">
                <label>Dirección</label>
                <input
                  placeholder="Calle y número"
                  value={form.direccion}
                  onChange={(e) => set('direccion', e.target.value)}
                />
              </div>
              <div className="field">
                <label>Referencias (opcional)</label>
                <textarea
                  placeholder="Piso, depto, portón, referencias..."
                  value={form.referencias}
                  onChange={(e) => set('referencias', e.target.value)}
                  style={{ height: 70 }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* PAGO */}
        <div className="checkout-section">
          <div className="cs-head">
            <div className="cs-num">3</div>
            <div className="cs-title">Método de Pago</div>
          </div>
          <div className="cs-body">
            <div className="payment-option selected">
              <div className="pay-icon">💵</div>
              <div className="pay-info">
                <div className="pay-name">Pago contra entrega</div>
                <div className="pay-sub">
                  Efectivo o transferencia al recibir
                </div>
              </div>
              <div className="pay-check">
                <Icon name="check" size={12} color="white" />
              </div>
            </div>
          </div>
        </div>

        {/* RESUMEN */}
        <div className="sec-title" style={{ padding: '4px 0 12px' }}>
          Resumen del pedido
        </div>
        <div className="checkout-summary">
          {cart.map((i) => (
            <div key={i.id} className="co-item">
              <div>
                <div className="co-item-name">{i.nombre}</div>
                <div className="co-item-qty">x{i.qty}</div>
              </div>
              <div className="co-item-price">{fmt(i.precio * i.qty)}</div>
            </div>
          ))}
          <div className="co-item">
            <div className="co-item-name" style={{ color: 'var(--text2)' }}>
              Subtotal
            </div>
            <div className="co-item-price" style={{ color: 'var(--text2)' }}>
              {fmt(subtotal)}
            </div>
          </div>
          {discount > 0 && (
            <div className="co-item">
              <div className="co-item-name" style={{ color: 'var(--success)' }}>
                Descuento ({couponApplied})
              </div>
              <div
                className="co-item-price"
                style={{ color: 'var(--success)' }}
              >
                -{fmt(discountAmt)}
              </div>
            </div>
          )}
          <div className="co-item">
            <div className="co-item-name" style={{ color: 'var(--text2)' }}>
              Envío
            </div>
            <div className="co-item-price" style={{ color: 'var(--text2)' }}>
              {fmt(DELIVERY_FEE)}
            </div>
          </div>
        </div>

        <div className="checkout-total">
          <div className="ct-label">Total a pagar</div>
          <div className="ct-amount">{fmt(total)}</div>
        </div>

        <button
          className="btn-primary"
          onClick={handleSubmit}
          disabled={!valid || loading}
          style={{ marginBottom: 12, fontSize: 17 }}
        >
          {loading ? 'Procesando...' : '📱 Enviar por WhatsApp'}
        </button>
        <p style={{ textAlign: 'center', fontSize: 12, color: 'var(--text3)' }}>
          Al confirmar, te redirigimos a WhatsApp para finalizar el pedido
        </p>
      </div>
    </div>
  );
}

// ─── SUCCESS PAGE ─────────────────────────────────────────────────────────────
function SuccessPage({ order, onHome }) {
  const steps = [
    { name: 'Pedido recibido', time: 'Ahora mismo', status: 'done' },
    { name: 'Confirmando pedido', time: '1-2 minutos', status: 'active' },
    { name: 'Preparando tu comida', time: '15-20 min', status: 'pending' },
    { name: 'En camino', time: '25-35 min', status: 'pending' },
    { name: 'Entregado 🎉', time: '40 min aprox.', status: 'pending' },
  ];

  return (
    <div className="page">
      <div className="success-page">
        <div className="success-icon">
          <Icon name="check" size={44} color="var(--success)" />
        </div>
        <div className="success-title">¡Pedido enviado!</div>
        <div className="success-sub">
          Tu pedido fue enviado por WhatsApp. En breve te confirmaremos.
        </div>
        <div className="order-id">#{order.id}</div>

        <div className="tracking-steps" style={{ textAlign: 'left' }}>
          {steps.map((s, i) => (
            <div key={i}>
              <div className="t-step">
                <div className={`t-dot ${s.status}`}>
                  {s.status === 'done' ? (
                    <Icon name="check" size={16} />
                  ) : s.status === 'active' ? (
                    <span
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: '50%',
                        background: 'var(--accent)',
                        display: 'block',
                        animation: 'pulse 1.5s infinite',
                      }}
                    />
                  ) : (
                    <span
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        background: 'var(--border2)',
                        display: 'block',
                      }}
                    />
                  )}
                </div>
                <div className="t-info">
                  <div
                    className="t-name"
                    style={{
                      color:
                        s.status === 'pending' ? 'var(--text3)' : 'var(--text)',
                    }}
                  >
                    {s.name}
                  </div>
                  <div className="t-time">{s.time}</div>
                </div>
              </div>
              {i < steps.length - 1 && <div className="t-line" />}
            </div>
          ))}
        </div>

        <div
          style={{
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
            marginTop: 8,
          }}
        >
          <button
            className="btn-success"
            onClick={() =>
              window.open(`https://wa.me/${WHATSAPP_NUMBER}`, '_blank')
            }
          >
            📱 Ver en WhatsApp
          </button>
          <button className="btn-secondary" onClick={onHome}>
            Volver al menú
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── ORDERS PAGE ──────────────────────────────────────────────────────────────
function OrdersPage({ orders }) {
  const statusClass = {
    Pendiente: 'pendiente',
    Confirmado: 'confirmado',
    Preparando: 'preparando',
    'En camino': 'en-camino',
    Entregado: 'entregado',
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>Mis Pedidos</h1>
      </div>
      <div className="orders-page">
        {orders.length === 0 ? (
          <div className="empty-state">
            <div className="e-icon">📋</div>
            <h3>Sin pedidos aún</h3>
            <p>
              Cuando hagas un pedido, aparecerá aquí con su seguimiento en
              tiempo real
            </p>
          </div>
        ) : (
          orders.map((o) => (
            <div key={o.id} className="order-card">
              <div className="oc-head">
                <div>
                  <div className="oc-id">#{o.id}</div>
                  <div className="oc-date">
                    {new Date(o.fecha).toLocaleString('es-AR')}
                  </div>
                </div>
                <div
                  className={`status-badge status-${
                    statusClass[o.estado] || 'pendiente'
                  }`}
                >
                  {o.estado}
                </div>
              </div>
              <div className="oc-items">
                {o.cart.map((i) => `${i.nombre} x${i.qty}`).join(' · ')}
              </div>
              <div className="oc-footer">
                <span style={{ fontSize: 13, color: 'var(--text2)' }}>
                  📍 {o.direccion}
                </span>
                <div className="oc-total">{fmt(o.total)}</div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// ─── ADMIN PAGE ───────────────────────────────────────────────────────────────
function AdminPage({
  auth,
  setAuth,
  products,
  setProducts,
  orders,
  setOrders,
  showToast,
}) {
  const [pass, setPass] = useState('');
  const [tab, setTab] = useState('products');
  const [editProd, setEditProd] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const login = () => {
    if (pass === ADMIN_PASSWORD) {
      setAuth(true);
      showToast('Bienvenido, Admin 👋');
    } else showToast('Contraseña incorrecta', 'error');
  };

  if (!auth)
    return (
      <div className="page">
        <div className="admin-login">
          <div className="admin-logo">🔐</div>
          <div className="admin-title">Panel Admin</div>
          <div className="admin-sub">Acceso exclusivo para administradores</div>
          <div className="login-form">
            <div className="field">
              <label>Contraseña</label>
              <input
                type="password"
                placeholder="••••••••"
                value={pass}
                onChange={(e) => setPass(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && login()}
              />
            </div>
            <button className="btn-primary" onClick={login}>
              Ingresar
            </button>
            <p
              style={{
                textAlign: 'center',
                fontSize: 12,
                color: 'var(--text3)',
              }}
            >
              Demo: admin123
            </p>
          </div>
        </div>
      </div>
    );

  const statusOrder = [
    'Pendiente',
    'Confirmado',
    'Preparando',
    'En camino',
    'Entregado',
  ];
  const nextStatus = (current) => {
    const i = statusOrder.indexOf(current);
    return i < statusOrder.length - 1 ? statusOrder[i + 1] : current;
  };

  const updateOrderStatus = (id, newStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === id ? { ...o, estado: newStatus } : o))
    );
    showToast(`Estado actualizado: ${newStatus}`);
  };

  const deleteProduct = (id) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    showToast('Producto eliminado');
  };

  const toggleAvail = (id) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, disponible: !p.disponible } : p))
    );
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>Panel Admin</h1>
      </div>
      <div className="admin-page">
        {/* STATS */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-val">{products.length}</div>
            <div className="stat-label">Productos</div>
          </div>
          <div className="stat-card">
            <div className="stat-val">{orders.length}</div>
            <div className="stat-label">Pedidos</div>
          </div>
          <div className="stat-card">
            <div className="stat-val">
              {fmt(orders.reduce((s, o) => s + (o.total || 0), 0))}
            </div>
            <div className="stat-label">Ventas totales</div>
          </div>
          <div className="stat-card">
            <div className="stat-val">
              {orders.filter((o) => o.estado === 'Pendiente').length}
            </div>
            <div className="stat-label">Pendientes</div>
          </div>
        </div>

        <div className="admin-tabs">
          {['products', 'orders'].map((t) => (
            <button
              key={t}
              className={`admin-tab ${tab === t ? 'active' : ''}`}
              onClick={() => setTab(t)}
            >
              {t === 'products' ? '🍔 Productos' : '📋 Pedidos'}
            </button>
          ))}
        </div>

        {tab === 'products' && (
          <>
            <button
              className="btn-primary"
              style={{ marginBottom: 12 }}
              onClick={() => {
                setEditProd(null);
                setShowForm(true);
              }}
            >
              + Agregar Producto
            </button>
            {products.map((p) => (
              <div key={p.id} className="admin-card">
                <div className="admin-prod-row">
                  <img
                    className="admin-prod-img"
                    src={p.imagen}
                    alt={p.nombre}
                  />
                  <div className="admin-prod-info">
                    <div className="admin-prod-name">{p.nombre}</div>
                    <div className="admin-prod-cat">{p.categoria}</div>
                    <div className="admin-prod-price">{fmt(p.precio)}</div>
                  </div>
                  <button
                    className={`toggle-avail ${p.disponible ? '' : 'off'}`}
                    onClick={() => toggleAvail(p.id)}
                  >
                    {p.disponible ? 'Activo' : 'Inactivo'}
                  </button>
                </div>
                <div className="admin-actions">
                  <button
                    className="btn-icon edit"
                    onClick={() => {
                      setEditProd(p);
                      setShowForm(true);
                    }}
                  >
                    <Icon name="edit" size={16} />
                  </button>
                  <button
                    className="btn-icon del"
                    onClick={() => deleteProduct(p.id)}
                  >
                    <Icon name="trash" size={16} />
                  </button>
                </div>
              </div>
            ))}
          </>
        )}

        {tab === 'orders' && (
          <>
            {orders.length === 0 ? (
              <div className="empty-state">
                <div className="e-icon">📋</div>
                <h3>Sin pedidos</h3>
                <p>Los pedidos aparecerán aquí</p>
              </div>
            ) : (
              orders.map((o) => (
                <div key={o.id} className="admin-card">
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      marginBottom: 8,
                    }}
                  >
                    <div>
                      <div
                        style={{
                          fontFamily: 'var(--font-head)',
                          fontWeight: 700,
                          fontSize: 13,
                        }}
                      >
                        #{o.id}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text2)' }}>
                        {o.nombre} · {o.telefono}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text2)' }}>
                        {o.direccion}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div
                        className={`status-badge status-${o.estado
                          ?.toLowerCase()
                          .replace(' ', '-')}`}
                      >
                        {o.estado}
                      </div>
                      <div
                        style={{
                          fontSize: 15,
                          fontWeight: 800,
                          color: 'var(--accent)',
                          marginTop: 6,
                          fontFamily: 'var(--font-head)',
                        }}
                      >
                        {fmt(o.total)}
                      </div>
                    </div>
                  </div>
                  <div
                    style={{
                      fontSize: 12,
                      color: 'var(--text2)',
                      marginBottom: 10,
                    }}
                  >
                    {o.cart?.map((i) => `${i.nombre} x${i.qty}`).join(' · ')}
                  </div>
                  {o.estado !== 'Entregado' && (
                    <button
                      className="btn-success"
                      style={{ width: '100%', padding: '10px', fontSize: 13 }}
                      onClick={() =>
                        updateOrderStatus(o.id, nextStatus(o.estado))
                      }
                    >
                      → {nextStatus(o.estado)}
                    </button>
                  )}
                </div>
              ))
            )}
          </>
        )}
      </div>

      {showForm && (
        <ProductForm
          product={editProd}
          onSave={(data) => {
            if (editProd)
              setProducts((prev) =>
                prev.map((p) => (p.id === editProd.id ? { ...p, ...data } : p))
              );
            else
              setProducts((prev) => [
                ...prev,
                { ...data, id: Date.now(), destacado: false, disponible: true },
              ]);
            setShowForm(false);
            showToast(
              editProd ? 'Producto actualizado ✓' : 'Producto agregado ✓'
            );
          }}
          onClose={() => setShowForm(false)}
        />
      )}
    </div>
  );
}

// ─── PRODUCT FORM MODAL ───────────────────────────────────────────────────────
function ProductForm({ product, onSave, onClose }) {
  const [form, setForm] = useState({
    nombre: product?.nombre || '',
    descripcion: product?.descripcion || '',
    precio: product?.precio || '',
    categoria: product?.categoria || 'Hamburguesas',
    imagen: product?.imagen || '',
    destacado: product?.destacado || false,
  });
  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));
  const valid = form.nombre && form.precio && form.categoria;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="modal-handle" />
        <div className="modal-title">
          {product ? 'Editar Producto' : 'Nuevo Producto'}
        </div>
        <div className="field-group">
          <div className="field">
            <label>Nombre</label>
            <input
              value={form.nombre}
              onChange={(e) => set('nombre', e.target.value)}
              placeholder="Ej: Classic Smash Burger"
            />
          </div>
          <div className="field">
            <label>Descripción</label>
            <textarea
              value={form.descripcion}
              onChange={(e) => set('descripcion', e.target.value)}
              placeholder="Descripción del producto..."
            />
          </div>
          <div className="field">
            <label>Precio ($)</label>
            <input
              type="number"
              value={form.precio}
              onChange={(e) => set('precio', Number(e.target.value))}
              placeholder="8500"
            />
          </div>
          <div className="field">
            <label>Categoría</label>
            <select
              value={form.categoria}
              onChange={(e) => set('categoria', e.target.value)}
            >
              {CATEGORIES.filter((c) => c !== 'Todos').map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>URL de Imagen</label>
            <input
              value={form.imagen}
              onChange={(e) => set('imagen', e.target.value)}
              placeholder="https://..."
            />
          </div>
          {form.imagen && (
            <img
              src={form.imagen}
              alt="preview"
              style={{
                width: '100%',
                height: 140,
                objectFit: 'cover',
                borderRadius: 12,
              }}
            />
          )}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <input
              type="checkbox"
              id="dest"
              checked={form.destacado}
              onChange={(e) => set('destacado', e.target.checked)}
              style={{ width: 18, height: 18 }}
            />
            <label htmlFor="dest" style={{ fontSize: 14, cursor: 'pointer' }}>
              ⭐ Marcar como destacado
            </label>
          </div>
          <button
            className="btn-primary"
            onClick={() => valid && onSave(form)}
            disabled={!valid}
          >
            {product ? 'Guardar cambios' : 'Agregar producto'}
          </button>
          <button className="btn-secondary" onClick={onClose}>
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
}

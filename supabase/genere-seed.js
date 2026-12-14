// Régénère supabase/seed.sql à partir des séances de base de js/data.js
// Usage : node supabase/genere-seed.js
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const code = fs.readFileSync(path.join(__dirname, '..', 'js', 'data.js'), 'utf8');
const ctx = {};
vm.createContext(ctx);
vm.runInContext(code + '\nthis.__BANK = BANK;', ctx);

const q = s => "'" + String(s).replace(/'/g, "''") + "'";
const base = Date.UTC(2026, 0, 1);
const lignes = ctx.__BANK.map((s, i) => {
  const contenu = { format: s.format, duree: s.duree, wu: s.wu, mat: s.mat, desc: s.desc, eq: s.eq || [], variantes: s.variantes };
  const json = JSON.stringify(contenu);
  if (json.includes('$j$')) throw new Error('JSON incompatible');
  const date = new Date(base - i * 60000).toISOString();
  return `(${q(s.id)}, null, ${q(s.titre)}, ${q(s.cat)}, $j$${json}$j$::jsonb, ${q(date)})`;
});

const sql = `-- Séances de base (générées par supabase/genere-seed.js). Relançable sans risque.
insert into public.seances (id, auteur_id, titre, categorie, contenu, created_at) values
${lignes.join(',\n')}
on conflict (id) do update set titre = excluded.titre, categorie = excluded.categorie, contenu = excluded.contenu;
`;
fs.writeFileSync(path.join(__dirname, 'seed.sql'), sql);
console.log(`${lignes.length} séances écrites dans supabase/seed.sql`);

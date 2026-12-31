// Núcleo: criptografia, armazenamento (GitHub + cópia local) e utilitários.
(function () {
  const enc = new TextEncoder(), dec = new TextDecoder();
  // Em partes: o Safari não aceita converter mais de 64 KB de uma vez.
  const b64 = (buf) => { const u = new Uint8Array(buf); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s); };
  const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  const ITER = 310000;

  async function derivar(senha, salt) {
    const base = await crypto.subtle.importKey('raw', enc.encode(senha), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: ITER, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  async function cifrar(obj, senha) {
    const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
    const key = await derivar(senha, salt);
    const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify(obj)));
    return { v: 1, kdf: 'PBKDF2-SHA256', iter: ITER, salt: b64(salt), iv: b64(iv), ct: b64(ct) };
  }
  async function decifrar(pacote, senha) {
    const key = await derivar(senha, unb64(pacote.salt));
    const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(pacote.iv) }, key, unb64(pacote.ct));
    return JSON.parse(dec.decode(pt));
  }
  // ---------- Acessos de visualização ----------
  // Os dados de visualização são cifrados com uma chave aleatória (dek). Cada pessoa tem um "slot":
  // a dek cifrada com a senha dela. Quem tem a senha de visualização abre só esse arquivo, nunca os dados completos.
  const novaChave = () => b64(crypto.getRandomValues(new Uint8Array(32)));
  async function chaveDek(dekB64, usos) { return crypto.subtle.importKey('raw', unb64(dekB64), 'AES-GCM', false, usos); }
  async function criarSlot(senha, dekB64) {
    const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
    const key = await derivar(senha, salt);
    return { salt: b64(salt), iv: b64(iv), ct: b64(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, unb64(dekB64))) };
  }
  async function abrirSlot(slot, senha) {
    const key = await derivar(senha, unb64(slot.salt));
    return b64(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(slot.iv) }, key, unb64(slot.ct)));
  }
  async function cifrarDek(obj, dekB64) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    return { iv: b64(iv), ct: b64(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await chaveDek(dekB64, ['encrypt']), enc.encode(JSON.stringify(obj)))) };
  }
  async function decifrarDek(pac, dekB64) {
    return JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(pac.iv) }, await chaveDek(dekB64, ['decrypt']), unb64(pac.ct))));
  }

  // ---------- GitHub ----------
  function repoPadrao() {
    const h = location.hostname, p = location.pathname.split('/').filter(Boolean);
    if (h.endsWith('.github.io')) return { owner: h.split('.')[0], repo: p[0] || h };
    return { owner: '', repo: '' };
  }
  // Junta duas versões dos dados (deste aparelho e do GitHub) a partir da versão em comum:
  // o que só um lado mudou é mantido; listas com id são juntadas item a item; se os dois mudaram a mesma coisa, vale a deste aparelho.
  const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const comId = (x) => Array.isArray(x) && x.every((i) => i && typeof i === 'object' && 'id' in i);
  const objeto = (x) => x && typeof x === 'object' && !Array.isArray(x);
  function mesclar(base, loc, rem) {
    if (igual(loc, base)) return rem;
    if (igual(rem, base) || igual(loc, rem)) return loc;
    if (comId(loc) && comId(rem) && (base == null || comId(base))) {
      const B = new Map((base || []).map((i) => [i.id, i])), L = new Map(loc.map((i) => [i.id, i])), R = new Map(rem.map((i) => [i.id, i])), out = [];
      for (const id of new Set([...rem.map((i) => i.id), ...loc.map((i) => i.id)])) {
        const b = B.get(id), l = L.get(id), r = R.get(id);
        if (l && r) out.push(mesclar(b, l, r));
        else if (l) { if (!b || !igual(l, b)) out.push(l); } // apagado no GitHub: some, a não ser que tenha sido editado aqui
        else if (r) { if (!b || !igual(r, b)) out.push(r); } // apagado aqui: some, a não ser que tenha sido editado no GitHub
      }
      return out;
    }
    if (objeto(loc) && objeto(rem) && (base == null || objeto(base))) {
      const out = {};
      for (const k of new Set([...Object.keys(rem), ...Object.keys(loc)])) { const v = mesclar(base?.[k], loc[k], rem[k]); if (v !== undefined) out[k] = v; }
      return out;
    }
    return loc;
  }
  const CAMINHO = 'data/db.enc.json';
  const CAMINHO_VISAO = 'data/visao.enc.json';
  async function gh(cfg, metodo, corpo, caminho = CAMINHO) {
    const url = `https://api.github.com/repos/${cfg.owner}/${cfg.repo}/contents/${caminho}`;
    const r = await fetch(url + (metodo === 'GET' ? `?ref=${cfg.branch || 'main'}&t=${Date.now()}` : ''), {
      method: metodo,
      headers: { Accept: 'application/vnd.github+json', ...(cfg.token ? { Authorization: `Bearer ${cfg.token}` } : {}) },
      body: corpo ? JSON.stringify(corpo) : undefined,
    });
    if (!r.ok) {
      const t = await r.text();
      const motivo = r.status === 401 ? 'o token do GitHub expirou ou foi apagado. Crie um token novo e cole em Configurações › GitHub'
        : r.status === 403 ? 'o token não tem permissão para gravar (Contents: read and write) ou o GitHub limitou o acesso por alguns minutos'
        : r.status === 404 ? 'o token não enxerga o repositório portal-ipjc (confira se ele dá acesso a este repositório)'
        : r.status === 409 || r.status === 422 ? 'o arquivo no GitHub mudou ao mesmo tempo (tente salvar de novo)'
        : `GitHub respondeu ${r.status}: ${t.slice(0, 120)}`;
      const e = new Error(motivo); e.status = r.status; throw e;
    }
    return r.json();
  }
  const paraB64 = (s) => btoa(unescape(encodeURIComponent(s)));
  const deB64 = (s) => decodeURIComponent(escape(atob(s.replace(/\n/g, ''))));

  // ---------- Armazenamento ----------
  const LS_CFG = 'ipjc.cfg', LS_COPIA = 'ipjc.copia', LS_ANTIGAS = 'ipjc.copias.antigas';
  // Guarda cópias locais que deixaram de valer (ex.: senha trocada), para poder recuperar algo que não chegou ao GitHub.
  function guardarCopiaAntiga(copia) {
    if (!copia) return;
    localStorage.setItem(LS_COPIA + '.anterior', copia);
    let l = []; try { l = JSON.parse(localStorage.getItem(LS_ANTIGAS) || '[]'); } catch {}
    if (!l.some((x) => x.copia === copia)) l.push({ quando: new Date().toISOString(), copia });
    try { localStorage.setItem(LS_ANTIGAS, JSON.stringify(l.slice(-6))); } catch { localStorage.setItem(LS_ANTIGAS, JSON.stringify(l.slice(-2))); }
  }
  window.guardarCopiaAntiga = guardarCopiaAntiga;
  const Store = {
    senha: null, cfg: null, sha: null, db: null, pendente: false,

    async lerRemoto() {
      // Com token: lê pela API (sempre a versão mais nova). Sem token: lê o arquivo publicado.
      if (this.cfg && this.cfg.owner && this.cfg.repo) {
        try {
          const j = await gh(this.cfg, 'GET');
          return { pacote: JSON.parse(deB64(j.content)), sha: j.sha };
        } catch (e) { if (e.status !== 404) console.warn(e); if (e.status === 404) return null; }
      }
      // Aberto pelo site (GitHub Pages): lê o arquivo publicado.
      if (location.protocol !== 'file:') {
        try {
          const r = await fetch(`${CAMINHO}?t=${Date.now()}`);
          if (r.ok) return { pacote: await r.json(), sha: null };
        } catch (e) { console.warn(e); }
      }
      // Aberto direto do computador (duplo clique no index.html): o navegador bloqueia
      // a leitura do .json, então usa a cópia carregada por data/db-inicial.js.
      if (window.DB_INICIAL) return { pacote: window.DB_INICIAL, sha: null };
      return null;
    },

    async entrar(senha) {
      // 1) config local (token etc.), cifrada com a mesma senha
      const cfgSalva = localStorage.getItem(LS_CFG);
      let cfgAbriu = false;
      if (cfgSalva) {
        try { this.cfg = await decifrar(JSON.parse(cfgSalva), senha); cfgAbriu = true; } catch {}
      }
      if (!cfgAbriu) this.cfg = { ...repoPadrao(), branch: 'main', token: '' };

      // 2) dados: remoto e cópia local; usa o mais recente
      const remoto = await this.lerRemoto();
      let dbRemoto = null, dbLocal = null;
      if (remoto) {
        try { dbRemoto = await decifrar(remoto.pacote, senha); this.sha = remoto.sha; } catch {}
      }
      const copia = localStorage.getItem(LS_COPIA);
      if (copia) { try { const c = JSON.parse(copia); dbLocal = await decifrar(c.pacote, senha); this.pendente = !!c.pendente; } catch {} }

      this.senhaDivergente = false; this.leitor = null; this.cfgMigrar = false; this.copiaAntiga = null;
      if (!dbRemoto && !dbLocal) {
        // Não é a senha principal: pode ser uma senha de visualização.
        const v = await this.abrirVisao(senha);
        if (v) { Migrar(v.db); this.leitor = v.nome; this.db = v.db; this.senha = null; this.cfg = { token: '' }; return this.db; }
        throw new Error('Senha incorreta.');
      }
      if (cfgSalva && !cfgAbriu && dbRemoto) {
        // A senha abre os dados do GitHub, mas este aparelho guardou o token com outra senha (a senha foi trocada).
        // Pede a senha anterior para manter o token; sem ela, o token precisa ser colado de novo.
        const ant = prompt('A senha do portal foi trocada. Este aparelho guardou o token do GitHub com a senha anterior.\n\nDigite a senha ANTERIOR para manter o token (ou deixe em branco e cole o token de novo em Configurações):');
        let manteve = false;
        if (ant) { try { this.cfg = await decifrar(JSON.parse(cfgSalva), ant); manteve = true; this.cfgMigrar = true; } catch { alert('A senha anterior não confere. Cole o token de novo em Configurações.'); } }
        if (ant && copia) { try { this.copiaAntiga = await decifrar(JSON.parse(copia).pacote, ant); } catch {} }
        if (!manteve) { localStorage.setItem(LS_CFG + '.anterior', cfgSalva); this.cfg = { ...repoPadrao(), branch: 'main', token: '' }; }
        guardarCopiaAntiga(copia);
        localStorage.removeItem(LS_COPIA);
        dbLocal = null; this.pendente = false;
      }
      if (remoto && !dbRemoto) {
        // A cópia deste aparelho abre, mas a do GitHub não: a senha foi trocada em outro lugar. Nunca reenviar dados com a senha antiga.
        if (copia && this.pendente) guardarCopiaAntiga(copia);
        throw new Error('Esta é a senha antiga. A senha do portal foi trocada: entre com a senha nova.');
      } else if (dbLocal && this.pendente && (!dbRemoto || (dbLocal.updatedAt || '') > (dbRemoto.updatedAt || ''))) this.db = dbLocal;
      else { this.db = dbRemoto || dbLocal; this.pendente = false; }
      if (!this.db) throw new Error('Nenhum dado encontrado. Confira se o arquivo data/db.enc.json existe no repositório.');
      this.senha = senha;
      Migrar(this.db);
      if (dbRemoto) { Migrar(dbRemoto); this.base = JSON.stringify(dbRemoto); } else this.base = null;
      return this.db;
    },

    async abrirVisao(senha) {
      let pac = null; const c = { ...repoPadrao(), branch: 'main', token: '' };
      if (c.owner) { try { pac = JSON.parse(deB64((await gh(c, 'GET', null, CAMINHO_VISAO)).content)); } catch {} }
      if (!pac && location.protocol !== 'file:') { try { const r = await fetch(`${CAMINHO_VISAO}?t=${Date.now()}`); if (r.ok) pac = await r.json(); } catch {} }
      if (!pac || !pac.slots) return null;
      for (let i = 0; i < pac.slots.length; i++) {
        try { const dek = await abrirSlot(pac.slots[i], senha); const db = await decifrarDek(pac, dek); return { nome: db.nomes?.[i] || 'Visualização', db }; } catch {}
      }
      return null;
    },
    // Publica o arquivo de visualização (só o que a pessoa pode ver), cifrado com a chave dos acessos.
    async publicarVisao(dados, acessos) {
      if (!this.cfg?.token || !this.cfg.owner) return false;
      const pac = { v: 1, tipo: 'visao', slots: acessos.usuarios.map((u) => ({ ...u.slot })), ...(await cifrarDek(dados, acessos.dek)) };
      let atual = null;
      try { atual = await gh(this.cfg, 'GET', null, CAMINHO_VISAO); } catch (e) { if (e.status !== 404) throw e; }
      await gh(this.cfg, 'PUT', { message: 'Atualiza a visualização', content: paraB64(JSON.stringify(pac)), branch: this.cfg.branch || 'main', ...(atual ? { sha: atual.sha } : {}) }, CAMINHO_VISAO);
      return true;
    },

    // Cópias antigas deste aparelho (inclui a do formato anterior), para recuperar o que não chegou ao GitHub.
    copiasAntigas() {
      let l = []; try { l = JSON.parse(localStorage.getItem(LS_ANTIGAS) || '[]'); } catch {}
      const ant = localStorage.getItem(LS_COPIA + '.anterior');
      if (ant && !l.some((x) => x.copia === ant)) l.unshift({ quando: '', copia: ant });
      return l;
    },
    async abrirCopia(copia, senha) { return decifrar(JSON.parse(copia).pacote, senha); },

    async salvarConfig() { localStorage.setItem(LS_CFG, JSON.stringify(await cifrar(this.cfg, this.senha))); },

    async salvar(msg = 'Atualiza dados do portal') {
      this.db.updatedAt = new Date().toISOString();
      let mesclou = false, pacote = await cifrar(this.db, this.senha);
      localStorage.setItem(LS_COPIA, JSON.stringify({ pacote, pendente: true }));
      this.pendente = true;
      if (!this.cfg.token || !this.cfg.owner) { UI.status('Salvo neste aparelho. Configure o GitHub para sincronizar.', 'aviso'); return false; }
      UI.status('Salvando no GitHub…');
      try {
        let atual = null;
        try { atual = await gh(this.cfg, 'GET'); } catch (e) { if (e.status !== 404) throw e; }
        if (atual && this.sha && atual.sha !== this.sha) {
          // Se o arquivo do GitHub não abre com a senha deste aparelho, a senha foi trocada em outro lugar: nunca sobrescrever.
          let abre = true; try { await decifrar(JSON.parse(deB64(atual.content)), this.senha); } catch { abre = false; }
          if (!abre) { UI.status('A senha do portal foi trocada em outro aparelho. Bloqueie o portal e entre com a senha nova.', 'erro'); alert('A senha do portal foi trocada em outro aparelho.\n\nNada foi sobrescrito. Clique em "Bloquear portal" e entre com a senha nova.'); return false; }
          if (this.base) {
            const dbR = await decifrar(JSON.parse(deB64(atual.content)), this.senha); Migrar(dbR);
            const junto = mesclar(JSON.parse(this.base), JSON.parse(JSON.stringify(this.db)), dbR);
            for (const k of Object.keys(this.db)) if (!(k in junto)) delete this.db[k];
            Object.assign(this.db, junto);
            this.db.updatedAt = new Date().toISOString();
            pacote = await cifrar(this.db, this.senha);
            localStorage.setItem(LS_COPIA, JSON.stringify({ pacote, pendente: true }));
            mesclou = true;
          } else if (!confirm('O arquivo no GitHub mudou desde que você abriu o portal (talvez por outro aparelho). Salvar mesmo assim e substituir?')) { UI.status('Não sincronizado: conflito.', 'erro'); return false; }
        }
        const r = await gh(this.cfg, 'PUT', { message: msg, content: paraB64(JSON.stringify(pacote)), branch: this.cfg.branch || 'main', ...(atual ? { sha: atual.sha } : {}) });
        this.sha = r.content.sha; this.base = JSON.stringify(this.db);
        localStorage.setItem(LS_COPIA, JSON.stringify({ pacote, pendente: false }));
        this.pendente = false; this.senhaDivergente = false;
        UI.status(mesclou ? 'Salvo no GitHub ✓ (juntado com alterações feitas em outro lugar)' : 'Salvo no GitHub ✓', 'ok');
        if (mesclou) document.dispatchEvent(new Event('dados-mesclados'));
        return true;
      } catch (e) {
        console.error(e);
        UI.status('Salvo neste aparelho, mas não no GitHub: ' + e.message, 'erro');
        return false;
      }
    },

    async trocarSenha(nova) {
      // Só vale se chegar ao GitHub; senão volta para a senha anterior, para os aparelhos não ficarem desencontrados.
      const antiga = this.senha;
      this.senha = nova;
      const ok = await this.salvar('Troca a senha do portal');
      if (!ok) { this.senha = antiga; await this.salvar(); return false; }
      await this.salvarConfig();
      this.senhaDivergente = false;
      return true;
    },

    sair() { this.senha = null; this.db = null; location.reload(); },
  };

  // Garante que todos os campos existam (para dados antigos ou novos aparelhos).
  function Migrar(db) {
    db.version = db.version || 1;
    db.eventos = db.eventos || [];
    db.posts = db.posts || [];
    db.demandas = db.demandas || [];
    db.metricas = db.metricas || [];
    db.meses = db.meses || {};
    db.datasCustom = db.datasCustom || [];
    db.datasOcultas = db.datasOcultas || [];
    db.datasNotas = db.datasNotas || {};
    db.temas = db.temas || [];
    db.rotinas = db.rotinas || [];
    db.linksUteis = db.linksUteis || [];
    db.config = Object.assign({
      redes: ['Instagram', 'Facebook', 'YouTube', 'Spotify'],
      prazoMinimoDias: 10,
      ministerios: [],
      linhas: [],
      formatos: [],
    }, db.config || {});
  }

  // ---------- Utilitários ----------
  const U = {
    id: () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
    esc: (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])),
    hoje: () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; },
    addDias: (iso, n) => { const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); },
    difDias: (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5),
    fmt: (iso, op = {}) => { if (!iso) return ''; const d = new Date(iso.slice(0, 10) + 'T12:00:00'); return d.toLocaleDateString('pt-BR', op.longo ? { weekday: 'long', day: '2-digit', month: 'long' } : { day: '2-digit', month: '2-digit', ...(op.ano ? { year: 'numeric' } : {}) }); },
    diaSemana: (iso) => ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'][new Date(iso + 'T12:00:00').getDay()],
    MESES: ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'],
    nomeMes: (ym) => { const [a, m] = ym.split('-'); return `${U.MESES[+m - 1]} de ${a}`; },
    nomeMesCap: (ym) => { const t = U.nomeMes(ym); return t[0].toUpperCase() + t.slice(1); },
    mesAnterior: (ym) => { let [a, m] = ym.split('-').map(Number); m--; if (!m) { m = 12; a--; } return `${a}-${String(m).padStart(2, '0')}`; },
    mesSeguinte: (ym) => { let [a, m] = ym.split('-').map(Number); m++; if (m > 12) { m = 1; a++; } return `${a}-${String(m).padStart(2, '0')}`; },
    num: (n) => (n === '' || n == null || isNaN(n)) ? '—' : Number(n).toLocaleString('pt-BR'),
    pct: (a, b) => (!b || a == null || b == null || a === '' || b === '') ? null : ((a - b) / b) * 100,
    temEmoji: (s) => /\p{Extended_Pictographic}/u.test(s || ''),
    copiar: async (t) => { try { await navigator.clipboard.writeText(t); UI.toast('Copiado!'); } catch { prompt('Copie o texto:', t); } },
    baixar: (nome, conteudo, tipo = 'application/json') => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([conteudo], { type: tipo })); a.download = nome; a.click(); },
    // CSV simples com aspas, ; ou ,
    csv: (txt) => {
      txt = txt.replace(/^﻿/, '');
      // Exportações do Meta às vezes começam com "sep=," indicando o separador.
      let sep = null;
      const ms = txt.match(/^"?sep=(.)"?\r?\n/i);
      if (ms) { sep = ms[1]; txt = txt.slice(ms[0].length); }
      if (!sep) {
        const amostra = txt.split('\n').slice(0, 5).join('\n');
        const conta = (c) => (amostra.match(new RegExp(c === '\t' ? '\\t' : c, 'g')) || []).length;
        sep = [',', ';', '\t'].sort((a, b) => conta(b) - conta(a))[0];
      }
      const linhas = []; let campo = '', linha = [], q = false;
      for (let i = 0; i < txt.length; i++) {
        const c = txt[i];
        if (q) { if (c === '"' && txt[i + 1] === '"') { campo += '"'; i++; } else if (c === '"') q = false; else campo += c; }
        else if (c === '"') q = true;
        else if (c === sep) { linha.push(campo); campo = ''; }
        else if (c === '\n' || c === '\r') { if (c === '\r' && txt[i + 1] === '\n') i++; linha.push(campo); linhas.push(linha); linha = []; campo = ''; }
        else campo += c;
      }
      if (campo || linha.length) { linha.push(campo); linhas.push(linha); }
      return linhas.filter((l) => l.some((c) => c.trim()));
    },
  };

  window.Cripto = { cifrar, decifrar, novaChave, criarSlot };
  window.Store = Store;
  window.U = U;
  window.Migrar = Migrar;
})();

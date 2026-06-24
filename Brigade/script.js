/* ── FIREBASE ── */
const firebaseConfig = {
    apiKey: "AIzaSyCNnvnLAAfp-iQiQ6PgDfV5UxJnJuR4VPI",
    authDomain: "teste-a783c.firebaseapp.com",
    databaseURL: "https://teste-a783c-default-rtdb.firebaseio.com",
    projectId: "teste-a783c",
    storageBucket: "teste-a783c.firebasestorage.app",
    messagingSenderId: "439142706849",
    appId: "1:439142706849:web:1b141e7b29be79222e8ae0"
};
firebase.initializeApp(firebaseConfig);
const db = firebase.database();

/* ── PRELOADER ── */
(function () {
    const fill = document.getElementById('plFill');
    const core = document.getElementById('plCore');

    function applyLogo(url) {
        if (!url) return;

        // Preloader core
        core.innerHTML = `<img src="${url}" style="width:100%;height:100%;object-fit:contain;padding:10px;border-radius:50%;">`;

        // Left panel desktop
        const lpImg = document.getElementById('lpLogoImg');
        const lpIco = document.getElementById('lpIco');
        if (lpImg) { lpImg.src = url; lpImg.style.display = 'block'; }
        if (lpIco) lpIco.style.display = 'none';

        // Mobile header — usa os elementos fixos no HTML, não substitui innerHTML
        const mhIco = document.getElementById('mhIco');
        const mhLogoImg = document.getElementById('mhLogoImg');
        if (mhIco) mhIco.style.display = 'none';
        if (mhLogoImg) { mhLogoImg.src = url; mhLogoImg.style.display = 'block'; }
    }

    db.ref('settings/logo').once('value')
        .then(s => { const d = s.val(); if (d && d.url) applyLogo(d.url); })
        .catch(() => { })
        .finally(start);

    function start() {
        let pct = 0;
        const iv = setInterval(() => {
            pct += 2;
            fill.style.width = Math.min(pct, 100) + '%';
            if (pct >= 100) {
                clearInterval(iv);
                setTimeout(() => {
                    document.getElementById('preloader').classList.add('fade');
                    setTimeout(() => {
                        document.getElementById('preloader').style.display = 'none';
                        document.getElementById('app').style.display = 'block';
                        updateProgress(0, 'active');
                    }, 550);
                }, 150);
            }
        }, 22);
    }
})();

/* ── TODAY / VENC ── */
function todayStr() {
    const t = new Date();
    return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
}
document.getElementById('dataInicio').value = todayStr();
updateVenc();
document.getElementById('dataInicio').addEventListener('change', updateVenc);

function updateVenc() {
    const v = document.getElementById('dataInicio').value;
    const chip = document.getElementById('vencChip');
    if (!v) { chip.classList.remove('show'); return; }
    const d = new Date(v + 'T00:00:00');
    d.setFullYear(d.getFullYear() + 1);
    document.getElementById('vencDate').textContent = d.toLocaleDateString('pt-BR');
    chip.classList.add('show');
}

/* ── MASKS ── */
function maskCNPJ(v) {
    v = v.replace(/\D/g, '').slice(0, 14);
    if (v.length > 12) return v.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5');
    if (v.length > 8) return v.replace(/^(\d{2})(\d{3})(\d{3})(\d+)$/, '$1.$2.$3/$4');
    if (v.length > 5) return v.replace(/^(\d{2})(\d{3})(\d+)$/, '$1.$2.$3');
    if (v.length > 2) return v.replace(/^(\d{2})(\d+)$/, '$1.$2');
    return v;
}
function maskCPF(v) {
    v = v.replace(/\D/g, '').slice(0, 11);
    if (v.length > 9) return v.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, '$1.$2.$3-$4');
    if (v.length > 6) return v.replace(/^(\d{3})(\d{3})(\d+)$/, '$1.$2.$3');
    if (v.length > 3) return v.replace(/^(\d{3})(\d+)$/, '$1.$2');
    return v;
}
function maskTel(v) {
    v = v.replace(/\D/g, '').slice(0, 11);
    if (v.length > 10) return v.replace(/^(\d{2})(\d{5})(\d{4})$/, '($1) $2-$3');
    if (v.length > 6) return v.replace(/^(\d{2})(\d{4,5})(\d*)$/, '($1) $2-$3');
    if (v.length > 2) return v.replace(/^(\d{2})(\d+)$/, '($1) $2');
    return v;
}

document.getElementById('cnpjInput').addEventListener('input', function () { this.value = maskCNPJ(this.value); clearCompany(); });
document.getElementById('cpf').addEventListener('input', function () { this.value = maskCPF(this.value); clearErr('cpf'); });
document.getElementById('telefone').addEventListener('input', function () { this.value = maskTel(this.value); clearErr('telefone'); });
document.getElementById('cnpjInput').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); searchCompany(); } });
['nome', 'rg', 'email'].forEach(id => document.getElementById(id).addEventListener('input', () => clearErr(id)));

function clearErr(id) {
    const el = document.getElementById(id);
    const er = document.getElementById('err-' + id);
    if (el) el.classList.remove('err', 'ok');
    if (er) er.classList.remove('show');
}
function setFieldError(id, msg) {
    const el = document.getElementById(id);
    const er = document.getElementById('err-' + id);
    if (!el) return;
    if (msg) {
        el.classList.add('err'); el.classList.remove('ok');
        if (er) { er.innerHTML = `<i class="fas fa-exclamation-circle"></i> ${msg}`; er.classList.add('show'); }
    } else {
        el.classList.remove('err'); el.classList.add('ok');
        if (er) er.classList.remove('show');
    }
}

/* ── VALIDATIONS ── */
function isValidCPF(cpf) {
    cpf = String(cpf).replace(/\D/g, '');
    if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false;
    let s = 0; for (let i = 0; i < 9; i++) s += parseInt(cpf[i]) * (10 - i);
    let d1 = 11 - (s % 11); if (d1 >= 10) d1 = 0; if (d1 !== parseInt(cpf[9])) return false;
    s = 0; for (let i = 0; i < 10; i++) s += parseInt(cpf[i]) * (11 - i);
    let d2 = 11 - (s % 11); if (d2 >= 10) d2 = 0; return d2 === parseInt(cpf[10]);
}
function isValidEmail(v) { return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(String(v).trim()); }
function isValidNome(v) { const re = /^[A-Za-zÀ-ÖØ-öø-ÿ'.-]{2,}$/; const p = String(v).trim().split(/\s+/).filter(Boolean); return p.length >= 2 && p.every(x => re.test(x)); }
function isValidRG(v) { return String(v).replace(/[^0-9Xx]/g, '').length >= 5; }
function isValidTel(v) { const d = String(v).replace(/\D/g, ''); return d.length === 0 || d.length === 10 || d.length === 11; }

async function isDuplicateCPF(cpfClean) {
    if (!companyKey || !cpfClean) return false;
    try {
        const snap = await db.ref(`brigada/${companyKey}/brigadistas`).once('value');
        return Object.values(snap.val() || {}).some(b => b.cpf && b.cpf.replace(/\D/g, '') === cpfClean);
    } catch (e) { return false; }
}

/* Blur validations */
document.getElementById('nome').addEventListener('blur', function () { if (this.value.trim()) setFieldError('nome', isValidNome(this.value) ? null : 'Informe nome e sobrenome'); });
document.getElementById('cpf').addEventListener('blur', async function () {
    const v = this.value; if (!v.trim()) return;
    if (!isValidCPF(v)) { setFieldError('cpf', 'CPF inválido'); return; }
    if (companyKey && await isDuplicateCPF(v.replace(/\D/g, ''))) { setFieldError('cpf', 'Este CPF já está cadastrado nesta empresa'); return; }
    setFieldError('cpf', null);
});
document.getElementById('rg').addEventListener('blur', function () { if (this.value.trim()) setFieldError('rg', isValidRG(this.value) ? null : 'RG inválido'); });
document.getElementById('email').addEventListener('blur', function () { if (this.value.trim()) setFieldError('email', isValidEmail(this.value) ? null : 'E-mail inválido'); });
document.getElementById('telefone').addEventListener('blur', function () { if (this.value.trim()) setFieldError('telefone', isValidTel(this.value) ? null : 'Telefone incompleto'); });

/* ── COMPANY SEARCH ── */
let companyKey = null, companyData = null;

function clearCompany() {
    companyKey = null; companyData = null;
    document.getElementById('coFound').className = 'co-status';
    document.getElementById('coErr').className = 'co-status';
    document.getElementById('next0').disabled = true;
}

document.getElementById('cnpjBtn').addEventListener('click', searchCompany);

async function searchCompany() {
    const raw = document.getElementById('cnpjInput').value.replace(/\D/g, '');
    if (raw.length < 14) { showToast('Digite um CNPJ completo (14 dígitos).', 'error'); return; }
    const btn = document.getElementById('cnpjBtn');
    btn.disabled = true;
    document.getElementById('cnpjIco').className = 'fas fa-spinner fa-spin';
    clearCompany();
    try {
        const snap = await db.ref('companies').once('value');
        const companies = snap.val() || {};
        let found = null, fk = null;
        for (const [k, c] of Object.entries(companies)) { if (c.cnpj && c.cnpj.replace(/\D/g, '') === raw) { found = c; fk = k; break; } }
        if (!found) {
            const ps = await db.ref('predios').once('value');
            for (const [k, p] of Object.entries(ps.val() || {})) { if (p.cnpj && p.cnpj.replace(/\D/g, '') === raw) { found = p; fk = k; break; } }
        }
        if (found) {
            companyKey = fk; companyData = found;
            document.getElementById('coName').textContent = found.razao_social || '—';
            document.getElementById('coCnpj').textContent = document.getElementById('cnpjInput').value;
            document.getElementById('coFound').className = 'co-status found';
            document.getElementById('next0').disabled = false;
        } else {
            document.getElementById('coErr').className = 'co-status error';
        }
    } catch (e) { showToast('Erro ao buscar. Tente novamente.', 'error'); }
    finally { btn.disabled = false; document.getElementById('cnpjIco').className = 'fas fa-search'; }
}

/* ── PROGRESS / STEPS ── */
let currentStep = 0;

function updateProgress(step, state) {
    const dot = document.getElementById('ptDot' + step);
    const label = document.getElementById('ptLabel' + step);
    if (!dot || !label) return;
    dot.className = 'pt-dot' + (state === 'done' ? ' done' : state === 'active' ? ' active' : '');
    label.className = 'pt-label' + (state === 'done' ? ' done' : state === 'active' ? ' active' : '');
    if (state === 'done') dot.innerHTML = '<i class="fas fa-check" style="font-size:10px;"></i>';
    else dot.textContent = step + 1;
}

function openStep(idx) {
    const body = document.getElementById('sbody' + idx);
    const block = document.getElementById('step' + idx);
    const sum = document.getElementById('ssum' + idx);
    if (!body) return;
    body.classList.remove('collapsed');
    body.style.maxHeight = body.scrollHeight + 'px';
    body.style.opacity = '1';
    block.style.opacity = '1';
    block.style.pointerEvents = '';
    sum.style.display = 'none';
    document.getElementById('sedit' + idx).style.display = 'none';
}

function collapseStep(idx, summary) {
    const body = document.getElementById('sbody' + idx);
    const sum = document.getElementById('ssum' + idx);
    const snum = document.getElementById('snum' + idx);
    if (!body) return;
    body.style.maxHeight = '0';
    body.style.opacity = '0';
    body.classList.add('collapsed');
    sum.innerHTML = summary;
    sum.style.display = 'block';
    snum.className = 'step-num done-num';
    snum.innerHTML = '<i class="fas fa-check" style="font-size:10px;"></i>';
    document.getElementById('sedit' + idx).style.display = 'inline-flex';
}

function editStep(idx) {
    if (currentStep > idx) {
        collapseStepSilent(currentStep);
        currentStep = idx;
        openStep(idx);
        updateProgress(idx, 'active');
    }
}

function collapseStepSilent(idx) {
    const body = document.getElementById('sbody' + idx);
    if (!body) return;
    body.style.maxHeight = '0';
    body.style.opacity = '0';
    body.classList.add('collapsed');
}

async function nextStep(idx) {
    if (idx === 0) {
        if (!companyKey) { showToast('Busque e confirme o CNPJ da empresa.', 'error'); return; }
        collapseStep(0, `
      <div class="sum-row"><i class="fas fa-building"></i><div>
        <strong>${esc(companyData.razao_social || '—')}</strong><br>
        <span style="font-size:11px;color:var(--muted2);">${esc(document.getElementById('cnpjInput').value)}</span>
      </div></div>
    `);
        updateProgress(0, 'done');
        currentStep = 1;
        openStep(1);
        updateProgress(1, 'active');
        setTimeout(() => { document.getElementById('nome').focus(); }, 350);
        return;
    }

    if (idx === 1) {
        let ok = true;
        if (!isValidNome(document.getElementById('nome').value)) { setFieldError('nome', 'Informe nome e sobrenome'); ok = false; } else setFieldError('nome', null);
        const cpfV = document.getElementById('cpf').value;
        if (!isValidCPF(cpfV)) { setFieldError('cpf', 'CPF inválido'); ok = false; }
        else {
            if (companyKey && await isDuplicateCPF(cpfV.replace(/\D/g, ''))) { setFieldError('cpf', 'Este CPF já está cadastrado nesta empresa'); ok = false; }
            else setFieldError('cpf', null);
        }
        if (!isValidRG(document.getElementById('rg').value)) { setFieldError('rg', 'RG inválido'); ok = false; } else setFieldError('rg', null);
        if (!isValidEmail(document.getElementById('email').value)) { setFieldError('email', 'E-mail inválido'); ok = false; } else setFieldError('email', null);
        if (!isValidTel(document.getElementById('telefone').value)) { setFieldError('telefone', 'Telefone incompleto'); ok = false; } else setFieldError('telefone', null);
        if (!ok) { showToast('Corrija os campos destacados.', 'error'); return; }

        const nome = document.getElementById('nome').value.trim();
        const cpf = document.getElementById('cpf').value.trim();
        const email = document.getElementById('email').value.trim();
        collapseStep(1, `
      <div style="display:flex;flex-direction:column;gap:4px;">
        <div class="sum-row"><i class="fas fa-user"></i><div><strong>${esc(nome)}</strong></div></div>
        <div class="sum-row"><i class="fas fa-id-card"></i><div><span style="color:var(--muted2);font-size:12px;">${esc(cpf)}</span></div></div>
        <div class="sum-row"><i class="fas fa-envelope"></i><div><span style="color:var(--muted2);font-size:12px;">${esc(email)}</span></div></div>
      </div>
    `);
        updateProgress(1, 'done');
        currentStep = 2;
        openStep(2);
        updateProgress(2, 'active');
        document.getElementById('mobFooter').style.display = 'block';
        return;
    }
}

/* ── SUBMIT ── */
async function submitForm() {
    const dataInicio = document.getElementById('dataInicio').value;
    if (!dataInicio) { document.getElementById('dataInicio').classList.add('err'); showToast('Informe a data de início.', 'error'); return; }

    const inicio = new Date(dataInicio + 'T00:00:00');
    const venc = new Date(inicio); venc.setFullYear(venc.getFullYear() + 1);

    setLoading(true);

    const record = {
        nome: document.getElementById('nome').value.trim(),
        cpf: document.getElementById('cpf').value.trim(),
        rg: document.getElementById('rg').value.trim(),
        telefone: document.getElementById('telefone').value.trim() || null,
        email: document.getElementById('email').value.trim(),
        funcao: 'Brigadista',
        dataInicio: inicio.toISOString(),
        dataVencimento: venc.toISOString(),
        dataCadastro: new Date().toISOString(),
        origem: 'autocadastro',
    };

    try {
        await db.ref(`brigada/${companyKey}/brigadistas/${Date.now()}`).set(record);

        document.getElementById('succCard').innerHTML = `
      <div class="succ-row"><i class="fas fa-building"></i><div><div class="sr-label">Empresa</div><div class="sr-val">${esc(companyData.razao_social || '—')}</div></div></div>
      <div class="succ-row"><i class="fas fa-user-shield"></i><div><div class="sr-label">Função</div><div class="sr-val">Brigadista</div></div></div>
      <div class="succ-row"><i class="fas fa-calendar-check"></i><div><div class="sr-label">Início</div><div class="sr-val">${inicio.toLocaleDateString('pt-BR')}</div></div></div>
      <div class="succ-row"><i class="fas fa-calendar-times" style="color:#fca5a5;"></i><div><div class="sr-label">Vencimento</div><div class="sr-val" style="color:#fca5a5;">${venc.toLocaleDateString('pt-BR')}</div></div></div>
    `;

        // FIX: mostra successView como fixed overlay, sem scroll
        document.getElementById('successView').style.display = 'flex';
        document.getElementById('mobFooter').style.display = 'none';

    } catch (e) { showToast('Erro ao salvar. Tente novamente.', 'error'); }
    finally { setLoading(false); }
}

function setLoading(on) {
    ['submitBtnDesktop', 'submitBtnMobile'].forEach(id => { const b = document.getElementById(id); if (b) b.disabled = on; });
    ['spinDesktop', 'spinMobile'].forEach(id => { const s = document.getElementById(id); if (s) s.style.display = on ? 'block' : 'none'; });
    ['icoDesktop', 'icoMobile'].forEach(id => { const ic = document.getElementById(id); if (ic) ic.style.display = on ? 'none' : 'inline-block'; });
}

/* ── RESET ── */
function resetAll() {
    companyKey = null; companyData = null;
    ['cnpjInput', 'nome', 'cpf', 'rg', 'telefone', 'email'].forEach(id => {
        const e = document.getElementById(id); if (e) { e.value = ''; e.classList.remove('err', 'ok'); }
    });
    document.getElementById('dataInicio').value = todayStr();
    document.getElementById('dataInicio').classList.remove('err');
    clearCompany(); updateVenc();
    document.querySelectorAll('.field-err').forEach(e => e.classList.remove('show'));

    [0, 1, 2].forEach(idx => {
        const body = document.getElementById('sbody' + idx);
        const sum = document.getElementById('ssum' + idx);
        const snum = document.getElementById('snum' + idx);
        const sedit = document.getElementById('sedit' + idx);
        const block = document.getElementById('step' + idx);
        if (sum) { sum.style.display = 'none'; }
        if (snum) { snum.className = 'step-num'; snum.textContent = idx + 1; }
        if (sedit) { sedit.style.display = 'none'; }
        if (body) {
            if (idx === 0) {
                body.classList.remove('collapsed');
                body.style.maxHeight = '';
                body.style.opacity = '1';
            } else {
                body.classList.add('collapsed');
                body.style.maxHeight = '0';
                body.style.opacity = '0';
            }
        }
        if (block) {
            if (idx === 0) { block.style.opacity = '1'; block.style.pointerEvents = ''; }
            else { block.style.opacity = '0.35'; block.style.pointerEvents = 'none'; }
        }
        updateProgress(idx, 'idle');
    });

    document.getElementById('next0').disabled = true;
    currentStep = 0;
    updateProgress(0, 'active');

    document.getElementById('successView').style.display = 'none';
    document.getElementById('mobFooter').style.display = 'none';
}

/* ── TOAST ── */
let _tTimer;
function showToast(msg, type = 'error') {
    const t = document.getElementById('toast');
    t.className = `show ${type}`;
    document.getElementById('tIco').className = type === 'success' ? 'fas fa-check-circle' : 'fas fa-exclamation-circle';
    document.getElementById('tMsg').textContent = msg;
    clearTimeout(_tTimer);
    _tTimer = setTimeout(() => t.classList.remove('show'), 3800);
}

function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
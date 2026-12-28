import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

const $ = (id) => document.getElementById(id);
const els = {
  form: $('task-form'),
  input: $('task-input'),
  addBtn: $('add-btn'),
  list: $('task-list'),
  empty: $('empty'),
  counter: $('counter'),
  error: $('error'),
};

function showError(msg) {
  els.error.textContent = msg || '';
  els.error.hidden = !msg;
}

if (!url || !key) {
  showError('Configuração do Supabase ausente (VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY).');
  els.counter.textContent = '';
  throw new Error('Variáveis de ambiente do Supabase ausentes');
}

const supabase = createClient(url, key);

// Sem tela de login: cada navegador recebe um usuário anônimo do Supabase.
// A RLS garante que cada usuário só enxergue e altere as próprias tarefas.
async function ensureSession() {
  const { data } = await supabase.auth.getSession();
  if (data.session) return;
  const { error } = await supabase.auth.signInAnonymously();
  if (error) throw error;
}

let tasks = [];

function render() {
  els.list.replaceChildren();
  for (const t of tasks) {
    const li = document.createElement('li');
    if (t.completed) li.classList.add('done');

    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = t.completed;
    cb.setAttribute('aria-label', `Concluir: ${t.title}`);
    cb.addEventListener('change', () => toggle(t, cb.checked));

    const span = document.createElement('span');
    span.className = 'task-title';
    span.textContent = t.title;

    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'delete-btn';
    del.textContent = 'Excluir';
    del.setAttribute('aria-label', `Excluir: ${t.title}`);
    del.addEventListener('click', () => remove(t));

    li.append(cb, span, del);
    els.list.append(li);
  }
  const pending = tasks.filter((t) => !t.completed).length;
  els.empty.hidden = tasks.length > 0;
  els.counter.textContent =
    pending === 0 ? 'Nenhuma tarefa pendente' : pending === 1 ? '1 tarefa pendente' : `${pending} tarefas pendentes`;
}

async function load() {
  const { data, error } = await supabase
    .from('tasks')
    .select('id,title,completed,created_at')
    .order('created_at', { ascending: false });
  if (error) throw error;
  tasks = data;
  render();
}

async function run(action) {
  showError('');
  try {
    await action();
    await load(); // atualiza a tela após cada operação
  } catch (e) {
    showError('Algo deu errado: ' + (e.message || e));
  }
}

els.form.addEventListener('submit', (ev) => {
  ev.preventDefault();
  const title = els.input.value.trim();
  if (!title) return;
  els.addBtn.disabled = true;
  run(async () => {
    const { error } = await supabase.from('tasks').insert({ title });
    if (error) throw error;
    els.input.value = '';
  }).finally(() => {
    els.addBtn.disabled = false;
    els.input.focus();
  });
});

const toggle = (t, completed) =>
  run(async () => {
    const { error } = await supabase.from('tasks').update({ completed }).eq('id', t.id);
    if (error) throw error;
  });

const remove = (t) =>
  run(async () => {
    const { error } = await supabase.from('tasks').delete().eq('id', t.id);
    if (error) throw error;
  });

(async () => {
  try {
    await ensureSession();
    await load();
  } catch (e) {
    els.counter.textContent = '';
    showError('Não foi possível conectar ao banco: ' + (e.message || e));
  }
})();

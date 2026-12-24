import { BLOCK_TYPES } from "@block-editor/blocks";

const pages = [
  { icon: "🏠", title: "Início", active: true },
  { icon: "📚", title: "Wiki do projeto" },
  { icon: "🗂️", title: "Projetos" },
  { icon: "✅", title: "Tarefas" },
  { icon: "👥", title: "Clientes" },
];

const roadmap = [
  "Fase 0 — Fundação: auth, workspaces, sidebar em árvore",
  "Fase 1 — Editor de blocos com menu / e arrastar",
  "Fase 2 — Databases: tabela, board, relation, rollup, formula",
  "Fase 3 — Colaboração: comentários, presença, permissões",
  "Fase 4 — Busca, import/export Markdown, demo pública",
];

export default function HomePage() {
  return (
    <div className="flex min-h-screen">
      <aside className="w-64 shrink-0 border-r border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="mb-4 text-lg font-semibold">🧱 Block Editor</h2>
        <nav className="space-y-1">
          {pages.map((page) => (
            <a
              key={page.title}
              href="#"
              className={`block rounded-md px-2 py-1 text-sm ${
                page.active
                  ? "bg-zinc-200 font-medium dark:bg-zinc-800"
                  : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
              }`}
            >
              {page.icon} {page.title}
            </a>
          ))}
        </nav>
        <p className="mt-6 mb-1 px-2 text-xs font-semibold tracking-wide text-zinc-500 uppercase">
          Workspace
        </p>
        <nav className="space-y-1">
          <a
            href="#"
            className="block rounded-md px-2 py-1 text-sm text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
          >
            ⚙️ Configurações
          </a>
          <a
            href="#"
            className="block rounded-md px-2 py-1 text-sm text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
          >
            🗑️ Lixeira
          </a>
        </nav>
      </aside>

      <main className="flex-1 p-10">
        <article className="mx-auto max-w-3xl">
          <h1 className="text-4xl font-bold">🏠 Início</h1>
          <p className="mt-2 text-zinc-600 dark:text-zinc-400">
            Workspace colaborativo em que páginas, databases e views nascem
            do mesmo modelo: tudo é um bloco.
          </p>

          <div className="mt-6 rounded-lg bg-amber-50 p-4 text-sm dark:bg-amber-950">
            💡 Este é o esqueleto do projeto. A análise que originou a
            arquitetura está em <code>docs/analise-notion.md</code>, as
            decisões em <code>docs/arquitetura.md</code> e o modelo de dados
            em <code>docs/modelo-de-dados.md</code>. O modelo inicial já
            define {BLOCK_TYPES.length} tipos de bloco.
          </div>

          <h2 className="mt-8 text-2xl font-semibold">Roadmap</h2>
          <ul className="mt-3 space-y-2">
            {roadmap.map((item) => (
              <li key={item} className="flex items-center gap-2 text-sm">
                <input type="checkbox" disabled />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </article>
      </main>
    </div>
  );
}

# 📦 Next.js Template

Um template robusto e moderno de [Next.js](https://nextjs.org) configurado com as melhores práticas, estrutura profissional e ferramentas de desenvolvimento produtivas.

---

## ✨ Características

- ⚡ **Next.js 16** - Framework React moderno com App Router
- 🎨 **Tailwind CSS 4** - Utility-first CSS framework
- 📘 **TypeScript** - Type safety e melhor experiência de desenvolvimento
- ✅ **ESLint** - Análise estática de código
- 🎯 **Estrutura escalável** - Pastas organizadas para componentes, hooks, contextos e utilities
- 🔄 **Hot Reload** - Atualização automática durante desenvolvimento
- 📱 **Responsivo** - Design mobile-first pronto para usar

---

## 📋 Pré-requisitos

Antes de começar, certifique-se de ter instalado:

- **Node.js** >= 20.9 ([Download](https://nodejs.org/))
- **pnpm** como gerenciador de pacotes

Verifique a instalação:

```bash
node --version
pnpm --version
```

---

## 🚀 Instalação

1. **Clone ou faça download do repositório**

```bash
git clone https://github.com/GShellDev/nextjs-codespaces-template.git
cd nextjs-codespaces-template
```

2. **Instale as dependências**

```bash
pnpm install
# Para outros gerenciadores, pode ser necessário atualizar e versionar
# uma lockfile compatível antes de compartilhar o template.
```

---

## 🐳 Desenvolvimento com Devcontainer e Codespaces

Este projeto suporta [Dev Containers](https://containers.dev/) e [GitHub Codespaces](https://github.com/features/codespaces), oferecendo um ambiente de desenvolvimento consistente sem necessidade de instalação local.

### VSCode Dev Container

O projeto inclui configuração `.devcontainer` para usar com VSCode:

**Requisitos:**

- [VSCode](https://code.visualstudio.com/)
- [Docker Desktop](https://www.docker.com/products/docker-desktop)
- Extensão [Dev Containers](https://marketplace.visualstudio.com/items?itemName=ms-vscode-remote.remote-containers)

**Instruções:**

1. Abra a pasta do projeto no VSCode
2. Pressione `F1` e execute o comando: `Dev Containers: Reopen in Container`
3. VSCode vai construir e iniciar o container automaticamente
4. Assim que pronto, execute: `pnpm dev`

> **💡 Benefício:** Ambiente completamente isolado com todas as dependências pré-instaladas
> **⚠️ Configure o Git:** O Devcontainer é um ambiente isolado e não herda suas configurações locais (nome, email, etc.). Saiba como configurar o git [aqui](###⚙️_Configuração_do_Git).

### GitHub Codespaces

Execute o projeto diretamente no navegador usando GitHub Codespaces:

**Instruções:**

1. No repositório GitHub, clique no botão verde `Code`
2. Vá para a aba `Codespaces`
3. Clique em `Create codespace on main`
4. Espere o Codespace ser inicializado
5. No terminal integrado, execute: `pnpm dev`
6. Clique no botão de `Ports` e abra a porta `3000` para visualizar a aplicação

**Configuração automática:**

- Todo o ambiente é criado automaticamente baseado no `.devcontainer`
- Não necessita instalação local de ferramentas
- Disponível diretamente no navegador

> **✨ Benefício:** Desenvolvimento completamente na nuvem, sem necessidade de máquina poderosa

---

### ⚙️ Configuração do Git

Por ser um ambiente isolado, o Devcontainer não herda suas configurações locais de Git.

Configure seu nome e email antes de realizar commits:

```bash
git config --global user.name "Seu Nome"
git config --global user.email "seu@email.com"
```

---

## 🎯 Começando

### Modo Desenvolvimento

Inicie o servidor de desenvolvimento:

```bash
pnpm dev
```

Abra [http://localhost:3000](http://localhost:3000) no seu navegador para ver o resultado.

> **Dica:** O projeto aceita hot reload automático. Edite `src/app/page.tsx` e veja as mudanças em tempo real.

### Modo Produção

Para compilar e testar em ambiente de produção:

```bash
pnpm build
pnpm start
```

---

## 📁 Estrutura de Projeto

```
src/
├── api/              # Rotas API (Route Handlers)
├── app/              # App Router do Next.js
│   ├── layout.tsx    # Layout raiz
│   ├── page.tsx      # Página inicial
│   └── globals.css   # Estilos globais
├── components/       # Componentes React reutilizáveis
├── contexts/         # Context API para estado global
├── hooks/            # Custom React hooks
└── libs/
    └── cn.ts         # Utilitários (ex: merge de classes Tailwind)
```

---

## ⚙️ Scripts Disponíveis

| Comando         | Descrição                                        |
| --------------- | ------------------------------------------------ |
| `pnpm dev`       | Inicia servidor de desenvolvimento na porta 3000 |
| `pnpm build`     | Compila para produção                            |
| `pnpm start`     | Inicia servidor de produção                      |
| `pnpm lint`      | Executa análise de código com ESLint               |
| `pnpm typecheck` | Executa a verificação de tipos do TypeScript       |
| `pnpm check`     | Executa lint e verificação de tipos               |

---

## 🛠️ Tecnologias Utilizadas

| Tecnologia                                   | Versão | Propósito       |
| -------------------------------------------- | ------ | --------------- |
| [Next.js](https://nextjs.org)                | 16.2.3 | Framework React |
| [React](https://react.dev)                   | 19.2.3 | Biblioteca UI   |
| [TypeScript](https://www.typescriptlang.org) | 5.x    | Type safety     |
| [Tailwind CSS](https://tailwindcss.com)      | 4.x    | Styling         |
| [ESLint](https://eslint.org)                 | 9.x    | Linting         |

---

## 📝 Configuração

### TypeScript

O projeto está configurado com `tsconfig.json`. Ajuste conforme necessário:

```json
{
    "compilerOptions": {
        "target": "ES2020",
        "lib": ["ES2020", "DOM", "DOM.Iterable"],
        "strict": true,
        "jsx": "react-jsx"
    }
}
```

### Tailwind CSS

O Tailwind CSS está integrado pelo plugin `@tailwindcss/postcss` e pelas diretivas de `src/app/globals.css`. Customize o tema e as variáveis nesse arquivo.

### ESLint

As regras de linting estão em `eslint.config.mjs`. Atualize conforme suas necessidades de projeto.

---

## 📚 Recursos e Documentação

- 📖 [Documentação do Next.js](https://nextjs.org/docs) - Aprenda sobre features e API
- 🎓 [Curso Next.js](https://nextjs.org/learn) - Tutorial interativo
- 🎨 [Tailwind CSS Docs](https://tailwindcss.com/docs) - Guia essencial do Tailwind
- 📘 [TypeScript Handbook](https://www.typescriptlang.org/docs/) - Referência completa

---

## 🚢 Deployment

### Vercel (Recomendado)

A forma mais fácil de fazer deploy é usar a [Vercel Platform](https://vercel.com):

1. Push seu código para GitHub
2. Conecte seu repositório à Vercel
3. Deploy automático em cada push

[Documentação de Deploy Vercel](https://nextjs.org/docs/app/building-your-application/deploying)

### Outras Plataformas

- [Netlify](https://netlify.com)
- [Railway](https://railway.app)
- [AWS Amplify](https://aws.amazon.com/amplify/)
- [Docker](https://www.docker.com/) (criando seu próprio container)

---

## 🤝 Contribuindo

Contribuições são bem-vindas! Para contribuir:

1. Faça um **fork** do projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um **Pull Request**

Please ensure your code follows the project's ESLint rules and is properly typed with TypeScript.

---

## 📄 Licença

Este projeto está licenciado sob a MIT License - veja o arquivo [`LICENSE`](LICENSE) para detalhes.

---

## ❓ Suporte

Se encontrar problemas ou tiver dúvidas:

- Abra uma [Issue](https://github.com/GShellDev/nextjs-codespaces-template/issues)
- Consulte a [documentação do Next.js](https://nextjs.org/docs)
- Verifique as [perguntas frequentes](https://github.com/GShellDev/nextjs-codespaces-template/discussions)

---

## 📞 Contato

Desenvolvido com ❤️ por [GShellDev™](https://github.com/gshelldev)

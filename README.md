# Planejamento de Conteúdo · Social Media

Painel visual e interativo para planejamento de **Gravações** e **Publicações** de Social Media, construído a partir do protótipo `Painel-Social-Media.figcraft`.

## Funcionalidades

- **Duas abas principais**:
  - **Publicações** *(padrão)*: visualizações de `Dia`, `Semana`, `Mês`, `Ano` e **`Kanban`** com tags `Stories`, `Post`, `Post Duplo`, `Carrossel` e `Reels` e canal (`Instagram` / `Facebook`).
  - **Gravações**: visualizações de `Dia`, `Semana`, `Mês` e `Ano` com tags `Tráfego` e `Conteúdo`, além de campo opcional de Unidade/Local.
- **Kanban de Status com Drag & Drop**: `Proposto`, `Em Revisão`, `Aprovado`, `Agendado`, `Publicado` e `Reprogramado`.
- **Botão "Criar Novo" e edição rápida**: painel lateral para criar, editar, duplicar e excluir itens com **Cliente**, **Data/Horário**, **Tag**, **Tema**, **Copy** (com cópia rápida), **Link do Drive** e **Importação de imagens** (com compressão e lightbox).
- **Tags de clientes e filtros**: `Omega Super Troca`, `Omega Pneus`, `Supermercado Favorito` e `Te Levo`, além de toggle para exibir gravações no calendário de publicações.
- **Feriados e datas comemorativas**: calendário dinâmico para qualquer ano com datas nacionais (`BR`), de Brasília (`DF`) e de Goiás (`GO`).
- **Persistência na nuvem (Vercel)**: banco **Neon Postgres** para publicações e gravações + **Vercel Blob (privado)** para imagens importadas (com fallback automático para `localStorage` ao rodar localmente via Vite).
- **Limpeza mensal automática de mídia (Vercel Schedules)**: todo **dia 05 às 03:00 (Brasília)**, apaga apenas as imagens importadas no Blob dos cards de meses anteriores, preservando 100% dos cards (Tema, Copy, Status, Data e Link do Drive).

## Stack

- React 19 + TypeScript + Vite
- Tailwind CSS v4
- Lucide React
- Inter (`@fontsource-variable/inter`)
- Vercel Functions + Neon Serverless Postgres (`@neondatabase/serverless`) + Vercel Blob (`@vercel/blob`)

## Como rodar localmente

```bash
npm install
npm run dev
```

Build de produção:

```bash
npm run build
```

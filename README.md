Organize App

Um aplicativo moderno e rápido para organizar tarefas, provas, compromissos e contas recorrentes.
Criado com React, React Router, React Query e Base44 como backend automático.

📌 Funcionalidades

Cadastro de eventos como:

Tarefas

Provas

Reuniões

Compromissos

Contas recorrentes

Sistema de prioridades (baixa, média e alta)

Filtros inteligentes:

Eventos de hoje

Próximos eventos

Pendentes

Edição, remoção e atualização de status

Suporte a datas com início e fim

Notificações opcionais

Listagem otimizada usando React Query

Layout limpo com UI responsiva

🚀 Tecnologias utilizadas
Tecnologia	Função
React	Core da aplicação
React Router	Navegação entre páginas
React Query	Cache e sincronização com o backend
Base44 API	CRUD automático com backend
TailwindCSS	Estilo
Lucide Icons	Ícones
date-fns	Manipulação de datas
📂 Estrutura do projeto
src/
 ├── components/
 │    ├── EventForm.js
 │    ├── EventList.js
 │    └── Layout/
 ├── entities/
 │    └── Event.json (schema da entidade)
 ├── pages/
 │    ├── Dashboard.js
 │    └── Events.js
 ├── api/
 │    └── base44Client.js
 ├── utils/
 │    └── createPageUrl.js
 └── App.js

⚙️ Como rodar o projeto
1. Instale as dependências
npm install

2. Inicie o servidor de desenvolvimento
npm start


O projeto abrirá em:

http://localhost:3000

🗃️ Entidade Event (Base44)

A entidade principal do app segue o seguinte schema:

{
  "name": "Event",
  "type": "object",
  "required": ["title", "start_date", "type"],
  "properties": {
    "title": { "type": "string" },
    "description": { "type": "string" },
    "type": {
      "type": "string",
      "enum": ["tarefa", "prova", "reuniao", "compromisso", "conta"]
    },
    "start_date": { "type": "string", "format": "date-time" },
    "end_date": { "type": "string", "format": "date-time" },
    "status": {
      "type": "string",
      "enum": ["pendente", "concluido"],
      "default": "pendente"
    },
    "priority": {
      "type": "string",
      "enum": ["baixa", "media", "alta"],
      "default": "media"
    },
    "notifications_enabled": { "type": "boolean", "default": true },
    "is_continuous": { "type": "boolean", "default": false }
  }
}

🧭 Funcionalidade principal: Dashboard

O Dashboard exibe:

Tarefas pendentes

Tarefas de prioridade alta

Próxima prova

Filtros por abas

Botão rápido para criar evento

🎯 Objetivo do projeto

Criar uma forma prática de organizar rotinas, estudos, eventos e contas recorrentes de forma simples e intuitiva.

💡 Como contribuir

Faça um fork do projeto

Crie uma branch:

git checkout -b feature/minha-feature


Envie seu PR

📄 Licença

Este projeto está sob a licença MIT.

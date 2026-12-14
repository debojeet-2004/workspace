# Workspace

**Workspace brings project planning, issue tracking, team collaboration, and document-grounded AI into one place for development teams.**

Projects have their own issues, members, documents, and AI conversations. The assistant can answer project questions using relevant uploaded documentation, while background jobs prepare that documentation for search.

## What the product does

- **Organizes projects:** Create and manage projects, descriptions, slugs, and lifecycle statuses.
- **Tracks work:** Create and update issues with types, priorities, statuses, deadlines, reviewers, assignees, and comments.
- **Supports teams:** Manage project membership and roles (`project_manager`, `developer`, and `viewer`), with authorization enforced in the service layer.
- **Connects GitHub:** Install the Workspace GitHub App, associate an installation with an organization, and discover its accessible repositories. Repository and sync metadata are stored for the integration.
- **Grounds AI in project documents:** Upload PDFs to project storage, process them into searchable passages, and ask questions in project-scoped conversations.
- **Keeps conversations usable:** Browse, pin, and delete chat sessions; retain recent messages and summarize older conversation history.

## Architecture at a glance

The application uses Next.js App Router with React Server Components for route rendering and Client Components for interactive UI. Server Actions connect client interactions to the server-side service layer. Services validate input and authorize access before calling repositories; repositories use Drizzle ORM to read and write PostgreSQL.

```mermaid
flowchart LR
    Browser["Browser<br/>React UI"]
    Root["Root layout<br/>theme, tooltip, toast providers"]
    Route["App Router<br/>page and layout Server Components"]
    Client["Interactive Client Components<br/>forms, issue UI, chat"]
    Action["Server Actions<br/>and Route Handlers"]
    Auth["Session + authorization"]
    Service["Service layer<br/>validation + workflows"]
    Repo["Repository layer<br/>Drizzle queries"]
    DB[("PostgreSQL<br/>application data + pgvector")]
    S3[("Amazon S3<br/>uploaded PDFs")]
    Trigger["Trigger.dev<br/>document processing"]
    AI["Google AI<br/>classification, generation, embeddings"]
    GitHub["GitHub App API"]

    Browser --> Root --> Route
    Route --> Auth
    Route --> Client
    Client -->|"user interaction"| Action
    Action --> Auth --> Service --> Repo --> DB
    Service -->|"signed upload URL"| Browser
    Browser -->|"PDF upload"| S3
    Service -->|"verified upload triggers job"| Trigger
    Trigger --> S3
    Trigger --> AI
    Trigger --> DB
    Service --> AI
    Action -->|"installation callback"| Service
    Service --> GitHub
```

### React request and interaction pipeline

1. A request enters the **root layout**, which provides the app-wide theme, tooltips, and notifications.
2. The **App Router** selects the route. Server Components load initial data; the authenticated dashboard layout checks the session and redirects unauthenticated users to login.
3. Interactive areas—such as issue controls and the chat composer—run as **Client Components** with local React state.
4. A user interaction calls a **Server Action** (or, for integrations such as authentication and GitHub installation, a Route Handler).
5. The server validates and authorizes the request, then the **service layer** coordinates business logic and the **repository layer** performs database operations through Drizzle.
6. Results return to the client, which updates its state or navigates to the resulting route. Server-rendered pages can load the updated data on navigation or revalidation.

## How the RAG pipeline works

RAG (retrieval-augmented generation) prepares project documents ahead of time, retrieves the most relevant passages for a question, and supplies those passages to the language model as reference context.

### 1. Document ingestion and indexing

```mermaid
flowchart LR
    User["User selects a PDF"]
    Action["Upload Server Action"]
    Auth["Authorize project upload"]
    Sign["Create document record<br/>and presigned S3 URL"]
    Upload["Browser uploads PDF<br/>directly to S3"]
    Verify["Server verifies object<br/>exists in S3"]
    Job["Trigger.dev<br/>process-doc workflow"]
    Extract["extract-text<br/>download + validate PDF<br/>extract text with unpdf"]
    Chunk["chunk-text<br/>1,000 characters<br/>200-character overlap"]
    Embed["embed-chunks<br/>Google embeddings<br/>1,024 dimensions"]
    Store[("PostgreSQL<br/>document text + kb_chunks<br/>pgvector embeddings")]

    User --> Action --> Auth --> Sign
    Sign --> Upload --> Verify --> Job
    Job --> Extract --> Chunk --> Embed --> Store
    Extract -->|"extracted text + page count"| Store
```

The upload itself goes from the browser to S3 using a presigned URL. Once the server verifies the uploaded object, it starts the Trigger.dev workflow. The workflow extracts PDF text, stores the extracted content, splits it into overlapping chunks, generates document embeddings in batches, and saves the vectors in PostgreSQL. Document processing status records each stage and any failure.

### 2. Question-time retrieval and answer

```mermaid
flowchart TD
    Question["User sends a message"]
    Save["Authorize chat + save user message"]
    Classify["Gemini Decision 1<br/>classifies message intent"]
    Out{"Intent?"}
    Reject["Return fixed out-of-scope reply"]
    Casual["Skip document retrieval"]
    Confidence{"PROJECT_RELATED<br/>probability >= 0.75?"}
    Skip["Skip RAG; answer without<br/>retrieved documentation"]
    Ready{"Processed project<br/>document chunks available?"}
    QueryEmbed["Create query embedding<br/>Google retrieval-query task"]
    Search["Cosine-similarity search<br/>within this org and project"]
    Filter["Keep similarity >= 0.60<br/>up to 5 chunks"]
    Found{"Relevant chunks?"}
    Note["Pass a documentation note<br/>explaining no usable context"]
    Prompt["Build prompt with available<br/>documentation, chat summary,<br/>and recent messages"]
    Generate["Gemini Flash Lite<br/>generates grounded response"]
    Persist["Save assistant reply<br/>and release chat turn lock"]

    Question --> Save --> Classify --> Out
    Out -->|"OUT_OF_SCOPE"| Reject --> Persist
    Out -->|"CASUAL"| Casual --> Prompt
    Out -->|"PROJECT_RELATED"| Confidence
    Confidence -->|"No"| Skip --> Prompt
    Confidence -->|"Yes"| Ready
    Ready -->|"Yes"| QueryEmbed --> Search --> Filter --> Found
    Ready -->|"No"| Note
    Found -->|"Yes"| Prompt
    Found -->|"No"| Note --> Prompt
    Prompt --> Generate --> Persist
```

Retrieval is restricted to processed, non-deleted documents belonging to the active organization and project. The assistant receives source labels with retrieved passages, along with a conversation summary and recent chat history. If documents are still processing, absent, or not relevant, the assistant is told that usable documentation was not found rather than being given invented context. Out-of-scope messages receive a fixed response without calling the answer-generation model.

> **Current scope:** The document upload and retrieval path described above indexes PDFs. The database and chunking schema include a GitHub source type, and the GitHub App integration discovers repository metadata; that is separate from the active PDF RAG workflow.

## Main application areas

| Area           | Responsibilities                                                                      |
| -------------- | ------------------------------------------------------------------------------------- |
| Authentication | Google sign-in and session management through Better Auth                             |
| Dashboard      | Workspace navigation and project overview                                             |
| Projects       | Project creation, details, status, and project-level navigation                       |
| Issues         | Board and list views, filtering, pagination, assignment, and issue details            |
| Members        | Project membership and role management                                                |
| Documents      | PDF upload, storage, processing status, and deletion                                  |
| AI assistant   | Project conversations, history, pinning, summarization, and document-grounded answers |
| GitHub         | GitHub App installation, organization linking, and repository discovery               |
| Settings       | Workspace settings area                                                               |

## Technology map

- **Web application:** Next.js App Router, React, and TypeScript
- **UI:** Tailwind CSS, shadcn-style UI components, and `next-themes`
- **Authentication:** Better Auth with Google sign-in and organization support
- **Data:** PostgreSQL, Drizzle ORM, and pgvector
- **File storage:** Amazon S3 with presigned uploads
- **Background processing:** Trigger.dev
- **AI:** Google Gemini for classification and chat generation; Google embedding model for document and query vectors
- **GitHub integration:** GitHub App and Octokit

## Repository map

```text
src/
  app/          App Router pages, layouts, Server Actions, and API routes
  components/   Shared UI and landing-page components
  database/     Drizzle connection, schema, migrations, and repositories
  lib/          Authentication, AI models, embeddings, and integrations
  services/     Validation, authorization, and application workflows
  triggers/     Background document extraction, chunking, and embedding tasks
```

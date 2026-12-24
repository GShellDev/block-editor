import {
  bigint,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

/**
 * Schema inicial (Fase 0/1). Ver docs/arquitetura.md para as decisões:
 * tabela única de blocos, valores de database em EAV/JSONB, relation
 * como junção e views guardando apenas configuração.
 */

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  image: text("image"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const workspaces = pgTable("workspaces", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  icon: text("icon"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const workspaceMembers = pgTable(
  "workspace_members",
  {
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspaces.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    role: text("role", { enum: ["admin", "member", "guest"] }).notNull().default("member"),
  },
  (t) => [primaryKey({ columns: [t.workspaceId, t.userId] })],
);

/** O registro universal: página, parágrafo, to-do, linha de database... */
export const blocks = pgTable(
  "blocks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspaces.id, { onDelete: "cascade" }),
    parentId: uuid("parent_id"),
    type: text("type").notNull(),
    properties: jsonb("properties").notNull().default({}),
    /** Fractional index para ordem entre irmãos. */
    position: text("position").notNull(),
    version: integer("version").notNull().default(1),
    createdBy: uuid("created_by").references(() => users.id),
    lastEditedBy: uuid("last_edited_by").references(() => users.id),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (t) => [
    index("blocks_workspace_parent_idx").on(t.workspaceId, t.parentId, t.position),
    index("blocks_properties_gin_idx").using("gin", t.properties),
  ],
);

/** Um database é um bloco; cada data source tem seu próprio schema. */
export const dataSources = pgTable("data_sources", {
  id: uuid("id").primaryKey().defaultRandom(),
  databaseBlockId: uuid("database_block_id")
    .notNull()
    .references(() => blocks.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Definição de propriedade: IDs estáveis, nunca o nome como chave. */
export const properties = pgTable(
  "properties",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    dataSourceId: uuid("data_source_id")
      .notNull()
      .references(() => dataSources.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    type: text("type").notNull(), // title, text, number, select, status, date, person, relation, rollup, formula...
    config: jsonb("config").notNull().default({}),
    position: text("position").notNull(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (t) => [index("properties_data_source_idx").on(t.dataSourceId, t.position)],
);

/** Cada registro é uma página (bloco) pertencente a uma data source. */
export const records = pgTable(
  "records",
  {
    pageBlockId: uuid("page_block_id")
      .primaryKey()
      .references(() => blocks.id, { onDelete: "cascade" }),
    dataSourceId: uuid("data_source_id")
      .notNull()
      .references(() => dataSources.id, { onDelete: "cascade" }),
  },
  (t) => [index("records_data_source_idx").on(t.dataSourceId)],
);

export const propertyValues = pgTable(
  "property_values",
  {
    recordPageId: uuid("record_page_id")
      .notNull()
      .references(() => records.pageBlockId, { onDelete: "cascade" }),
    propertyId: uuid("property_id")
      .notNull()
      .references(() => properties.id, { onDelete: "cascade" }),
    value: jsonb("value"),
  },
  (t) => [
    primaryKey({ columns: [t.recordPageId, t.propertyId] }),
    index("property_values_value_gin_idx").using("gin", t.value),
  ],
);

export const relations = pgTable(
  "relations",
  {
    propertyId: uuid("property_id")
      .notNull()
      .references(() => properties.id, { onDelete: "cascade" }),
    fromRecordPageId: uuid("from_record_page_id")
      .notNull()
      .references(() => records.pageBlockId, { onDelete: "cascade" }),
    toRecordPageId: uuid("to_record_page_id")
      .notNull()
      .references(() => records.pageBlockId, { onDelete: "cascade" }),
  },
  (t) => [
    primaryKey({ columns: [t.propertyId, t.fromRecordPageId, t.toRecordPageId] }),
    index("relations_to_idx").on(t.toRecordPageId),
  ],
);

/** View = só configuração (filtro como AST JSON, ordenação, agrupamento). */
export const views = pgTable("views", {
  id: uuid("id").primaryKey().defaultRandom(),
  dataSourceId: uuid("data_source_id")
    .notNull()
    .references(() => dataSources.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  type: text("type", { enum: ["table", "board", "calendar", "gallery", "list"] })
    .notNull()
    .default("table"),
  config: jsonb("config").notNull().default({}),
  position: text("position").notNull(),
});

export const pagePermissions = pgTable(
  "page_permissions",
  {
    blockId: uuid("block_id")
      .notNull()
      .references(() => blocks.id, { onDelete: "cascade" }),
    /** user | group | public_link */
    subjectType: text("subject_type").notNull(),
    subjectId: text("subject_id").notNull(),
    level: text("level", { enum: ["view", "comment", "edit", "full"] }).notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }),
  },
  (t) => [primaryKey({ columns: [t.blockId, t.subjectType, t.subjectId] })],
);

export const comments = pgTable(
  "comments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    blockId: uuid("block_id")
      .notNull()
      .references(() => blocks.id, { onDelete: "cascade" }),
    authorId: uuid("author_id")
      .notNull()
      .references(() => users.id),
    body: jsonb("body").notNull(),
    resolvedAt: timestamp("resolved_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("comments_block_idx").on(t.blockId, t.createdAt)],
);

/** Histórico de versões de um bloco (restauração). */
export const blockVersions = pgTable(
  "block_versions",
  {
    blockId: uuid("block_id")
      .notNull()
      .references(() => blocks.id, { onDelete: "cascade" }),
    version: integer("version").notNull(),
    properties: jsonb("properties").notNull(),
    editedBy: uuid("edited_by").references(() => users.id),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.blockId, t.version] })],
);

export const files = pgTable("files", {
  id: uuid("id").primaryKey().defaultRandom(),
  workspaceId: uuid("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  storageKey: text("storage_key").notNull(),
  name: text("name").notNull(),
  mimeType: text("mime_type").notNull(),
  sizeBytes: bigint("size_bytes", { mode: "number" }).notNull(),
  uploadedBy: uuid("uploaded_by").references(() => users.id),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const activityLog = pgTable(
  "activity_log",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspaces.id, { onDelete: "cascade" }),
    actorId: uuid("actor_id").references(() => users.id),
    action: text("action").notNull(),
    blockId: uuid("block_id"),
    metadata: jsonb("metadata").notNull().default({}),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("activity_log_workspace_idx").on(t.workspaceId, t.createdAt)],
);

/**
 * Índice de busca (Postgres FTS em português). A coluna `tsv` é um
 * tsvector gerado a partir de title/body — criada na migration SQL;
 * aqui fica como texto para o Drizzle não tentar gerenciá-la.
 */
export const searchIndex = pgTable("search_index", {
  blockId: uuid("block_id")
    .primaryKey()
    .references(() => blocks.id, { onDelete: "cascade" }),
  workspaceId: uuid("workspace_id").notNull(),
  title: text("title").notNull().default(""),
  body: text("body").notNull().default(""),
});

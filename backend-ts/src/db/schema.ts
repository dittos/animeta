import {
  bigint,
  boolean,
  customType,
  doublePrecision,
  index,
  integer,
  jsonb,
  numeric,
  pgTable,
  serial,
  smallint,
  text,
  timestamp,
  uniqueIndex,
  varchar,
} from "drizzle-orm/pg-core";
import type { WorkMetadata } from "../schemas/work_metadata";

// Matches node-postgres/TypeORM behavior for timestamp without time zone:
// interpret and serialize wall-clock components in the process local timezone.
const localTimestamp = customType<{ data: Date; driverData: string }>({
  dataType() {
    return "timestamp";
  },
  fromDriver(value: string) {
    return new Date(value.replace(" ", "T"));
  },
  toDriver(value: Date) {
    const pad = (n: number, len = 2) => n.toString().padStart(len, "0");
    return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())} `
      + `${pad(value.getHours())}:${pad(value.getMinutes())}:${pad(value.getSeconds())}.${pad(value.getMilliseconds(), 3)}`;
  },
});

export const users = pgTable(
  "auth_user",
  {
    id: serial("id").primaryKey(),
    username: varchar("username", { length: 30 }).notNull(),
    first_name: varchar("first_name", { length: 30 }).notNull(),
    last_name: varchar("last_name", { length: 30 }).notNull(),
    email: varchar("email", { length: 254 }).notNull(),
    password: varchar("password", { length: 128 }).notNull(),
    is_staff: boolean("is_staff").notNull(),
    is_active: boolean("is_active").notNull(),
    is_superuser: boolean("is_superuser").notNull(),
    last_login: localTimestamp("last_login"),
    date_joined: localTimestamp("date_joined").notNull(),
  },
  table => [uniqueIndex("username").on(table.username)],
);

export const companies = pgTable("company", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 50 }).notNull(),
  metadata: jsonb("metadata").$type<Record<string, unknown>>(),
  ann_id: integer("ann_id"),
});

export const companyAnnIds = pgTable(
  "company_ann_ids",
  {
    company_id: integer("company_id")
      .notNull()
      .references(() => companies.id),
    ann_ids: integer("ann_ids").notNull(),
  },
  table => [index("idx_company_ann_ids_1").on(table.ann_ids)],
);

export const persons = pgTable("person", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 50 }).notNull(),
  metadata: jsonb("metadata").$type<Record<string, unknown>>(),
  ann_id: integer("ann_id"),
});

export const works = pgTable(
  "work_work",
  {
    id: serial("id").primaryKey(),
    title: varchar("title", { length: 100 }).notNull(),
    raw_metadata: text("raw_metadata"),
    image_filename: varchar("image_filename", { length: 100 }),
    original_image_filename: varchar("original_image_filename", { length: 100 }),
    blacklisted: boolean("blacklisted").notNull(),
    metadata: jsonb("metadata").$type<WorkMetadata>(),
    image_center_y: doublePrecision("image_center_y").notNull(),
    first_period: varchar("first_period", { length: 6 }),
  },
  table => [uniqueIndex("work_work_title").on(table.title)],
);

export const recordCategories = pgTable(
  "record_category",
  {
    id: serial("id").primaryKey(),
    user_id: integer("user_id").notNull(),
    name: varchar("name", { length: 30 }).notNull(),
    position: bigint("position", { mode: "number" }).notNull(),
  },
  table => [index("record_category_user_id").on(table.user_id)],
);

export const records = pgTable(
  "record_record",
  {
    id: serial("id").primaryKey(),
    user_id: integer("user_id").notNull(),
    work_id: integer("work_id").notNull(),
    status: varchar("status", { length: 30 }),
    updated_at: timestamp("updated_at", { withTimezone: true }),
    category_id: integer("category_id"),
    status_type: smallint("status_type").notNull().default(1),
    title: varchar("title", { length: 100 }).notNull(),
    rating: numeric("rating", { precision: 4, scale: 1, mode: "number" }),
  },
  table => [
    uniqueIndex("record_unique").on(table.work_id, table.user_id),
    index("main_record_anime_id").on(table.work_id),
    index("main_record_owner_id").on(table.user_id),
    index("category_id_refs_id_839076b0").on(table.category_id),
  ],
);

export const recordHistory = pgTable(
  "record_history",
  {
    id: serial("id").primaryKey(),
    user_id: integer("user_id").notNull(),
    work_id: integer("work_id").notNull(),
    status: varchar("status", { length: 30 }),
    updated_at: timestamp("updated_at", { withTimezone: true }),
    comment: text("comment").notNull(),
    status_type: smallint("status_type").notNull().default(1),
    contains_spoiler: boolean("contains_spoiler").notNull(),
    record_id: integer("record_id")
      .notNull()
      .references(() => records.id),
    rating: numeric("rating", { precision: 4, scale: 1, mode: "number" }),
  },
  table => [
    index("record_history_12b92a91").on(table.record_id),
    index("record_recordhistory_anime_id").on(table.work_id),
    index("record_recordhistory_owner_id").on(table.user_id),
    index("record_recordhistory_updated_at").on(table.updated_at),
    index("record_recordhistory_work_id_updated_at").on(
      table.work_id,
      table.status,
      table.updated_at.desc(),
    ),
  ],
);

export const titleMappings = pgTable(
  "work_titlemapping",
  {
    id: serial("id").primaryKey(),
    work_id: integer("work_id")
      .notNull()
      .references(() => works.id),
    title: varchar("title", { length: 100 }).notNull(),
    key: varchar("key", { length: 100 }).notNull(),
  },
  table => [
    uniqueIndex("work_titlemapping_title_key").on(table.title),
    index("work_titlemapping_work_id").on(table.work_id),
  ],
);

export const twitterSettings = pgTable(
  "connect_twittersetting",
  {
    id: serial("id").primaryKey(),
    user_id: integer("user_id")
      .notNull()
      .references(() => users.id),
    key: varchar("key", { length: 255 }).notNull(),
    secret: varchar("secret", { length: 255 }).notNull(),
  },
  table => [index("connect_twittersetting_user_id").on(table.user_id)],
);

export const workIndex = pgTable(
  "search_workindex",
  {
    work_id: integer("work_id")
      .primaryKey()
      .references(() => works.id),
    title: varchar("title", { length: 100 }).notNull(),
    record_count: integer("record_count").notNull(),
    rank: integer("rank").notNull(),
    blacklisted: boolean("blacklisted").notNull(),
    verified: boolean("verified").notNull().default(true),
  },
  table => [index("search_workindex_rank").on(table.rank)],
);

export const workPeriodIndex = pgTable(
  "search_workperiodindex",
  {
    id: serial("id").primaryKey(),
    period: varchar("period", { length: 6 }).notNull(),
    work_id: integer("work_id")
      .notNull()
      .references(() => works.id),
    is_first_period: boolean("is_first_period").notNull(),
  },
  table => [
    index("search_workperiodindex_84c7ac35").on(table.work_id),
    index("search_workperiodindex_a0acfa46").on(table.period),
    index("search_workperiodindex_period_6cbc8746b29756ab_like").on(
      table.period.op("varchar_pattern_ops"),
    ),
  ],
);

export const workTitleIndex = pgTable(
  "search_worktitleindex",
  {
    id: serial("id").primaryKey(),
    key: varchar("key", { length: 255 }).notNull(),
    work_id: integer("work_id")
      .notNull()
      .references(() => workIndex.work_id),
  },
  table => [
    index("search_worktitleindex_key").on(table.key),
    index("search_worktitleindex_key_like").on(table.key.op("varchar_pattern_ops")),
    index("search_worktitleindex_work_id").on(table.work_id),
  ],
);

export const workCast = pgTable(
  "work_cast",
  {
    id: serial("id").primaryKey(),
    work_id: integer("work_id")
      .notNull()
      .references(() => works.id),
    role: varchar("role", { length: 50 }).notNull(),
    position: integer("position").notNull(),
    actor_id: integer("actor_id")
      .notNull()
      .references(() => persons.id),
    metadata: jsonb("metadata").$type<Record<string, unknown>>(),
  },
  table => [index("idx_work_cast_work_id_actor_id").on(table.work_id, table.actor_id)],
);

export const workCompany = pgTable(
  "work_company",
  {
    id: serial("id").primaryKey(),
    work_id: integer("work_id")
      .notNull()
      .references(() => works.id),
    position: integer("position").notNull(),
    company_id: integer("company_id")
      .notNull()
      .references(() => companies.id),
    metadata: jsonb("metadata").$type<Record<string, unknown>>(),
  },
);

export const workStaff = pgTable(
  "work_staff",
  {
    id: serial("id").primaryKey(),
    work_id: integer("work_id")
      .notNull()
      .references(() => works.id),
    task: varchar("task", { length: 50 }).notNull(),
    position: integer("position").notNull(),
    person_id: integer("person_id")
      .notNull()
      .references(() => persons.id),
    metadata: jsonb("metadata").$type<Record<string, unknown>>(),
  },
  table => [index("idx_work_staff_work_id_person_id").on(table.work_id, table.person_id)],
);

export const schema = {
  users,
  companies,
  companyAnnIds,
  twitterSettings,
  persons,
  recordCategories,
  recordHistory,
  records,
  workIndex,
  workPeriodIndex,
  workTitleIndex,
  workCast,
  workCompany,
  workStaff,
  titleMappings,
  works,
};

export type WorkRow = typeof works.$inferSelect;
export type CompanyRow = typeof companies.$inferSelect;
export type PersonRow = typeof persons.$inferSelect;
export type WorkIndexRow = typeof workIndex.$inferSelect;
export type TitleMappingRow = typeof titleMappings.$inferSelect;
export type UserRow = typeof users.$inferSelect;
export type CategoryRow = typeof recordCategories.$inferSelect;
export type RecordRow = typeof records.$inferSelect;
export type HistoryRow = typeof recordHistory.$inferSelect;
export type HistoryWithRecord = HistoryRow & { record: RecordRow };

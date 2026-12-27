CREATE TABLE "company" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(50) NOT NULL,
	"metadata" jsonb,
	"ann_id" integer
);
--> statement-breakpoint
CREATE TABLE "company_ann_ids" (
	"company_id" integer NOT NULL,
	"ann_ids" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "person" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(50) NOT NULL,
	"metadata" jsonb,
	"ann_id" integer
);
--> statement-breakpoint
CREATE TABLE "record_category" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"name" varchar(30) NOT NULL,
	"position" bigint NOT NULL
);
--> statement-breakpoint
CREATE TABLE "record_history" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"work_id" integer NOT NULL,
	"status" varchar(30),
	"updated_at" timestamp with time zone,
	"comment" text NOT NULL,
	"status_type" smallint DEFAULT 1 NOT NULL,
	"contains_spoiler" boolean NOT NULL,
	"record_id" integer NOT NULL,
	"rating" numeric(4, 1)
);
--> statement-breakpoint
CREATE TABLE "record_record" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"work_id" integer NOT NULL,
	"status" varchar(30),
	"updated_at" timestamp with time zone,
	"category_id" integer,
	"status_type" smallint DEFAULT 1 NOT NULL,
	"title" varchar(100) NOT NULL,
	"rating" numeric(4, 1)
);
--> statement-breakpoint
CREATE TABLE "work_titlemapping" (
	"id" serial PRIMARY KEY NOT NULL,
	"work_id" integer NOT NULL,
	"title" varchar(100) NOT NULL,
	"key" varchar(100) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "connect_twittersetting" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"key" varchar(255) NOT NULL,
	"secret" varchar(255) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "auth_user" (
	"id" serial PRIMARY KEY NOT NULL,
	"username" varchar(30) NOT NULL,
	"first_name" varchar(30) NOT NULL,
	"last_name" varchar(30) NOT NULL,
	"email" varchar(254) NOT NULL,
	"password" varchar(128) NOT NULL,
	"is_staff" boolean NOT NULL,
	"is_active" boolean NOT NULL,
	"is_superuser" boolean NOT NULL,
	"last_login" timestamp,
	"date_joined" timestamp NOT NULL
);
--> statement-breakpoint
CREATE TABLE "work_cast" (
	"id" serial PRIMARY KEY NOT NULL,
	"work_id" integer NOT NULL,
	"role" varchar(50) NOT NULL,
	"position" integer NOT NULL,
	"actor_id" integer NOT NULL,
	"metadata" jsonb
);
--> statement-breakpoint
CREATE TABLE "work_company" (
	"id" serial PRIMARY KEY NOT NULL,
	"work_id" integer NOT NULL,
	"position" integer NOT NULL,
	"company_id" integer NOT NULL,
	"metadata" jsonb
);
--> statement-breakpoint
CREATE TABLE "search_workindex" (
	"work_id" integer PRIMARY KEY NOT NULL,
	"title" varchar(100) NOT NULL,
	"record_count" integer NOT NULL,
	"rank" integer NOT NULL,
	"blacklisted" boolean NOT NULL,
	"verified" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
CREATE TABLE "search_workperiodindex" (
	"id" serial PRIMARY KEY NOT NULL,
	"period" varchar(6) NOT NULL,
	"work_id" integer NOT NULL,
	"is_first_period" boolean NOT NULL
);
--> statement-breakpoint
CREATE TABLE "work_staff" (
	"id" serial PRIMARY KEY NOT NULL,
	"work_id" integer NOT NULL,
	"task" varchar(50) NOT NULL,
	"position" integer NOT NULL,
	"person_id" integer NOT NULL,
	"metadata" jsonb
);
--> statement-breakpoint
CREATE TABLE "search_worktitleindex" (
	"id" serial PRIMARY KEY NOT NULL,
	"key" varchar(255) NOT NULL,
	"work_id" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "work_work" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" varchar(100) NOT NULL,
	"raw_metadata" text,
	"image_filename" varchar(100),
	"original_image_filename" varchar(100),
	"blacklisted" boolean NOT NULL,
	"metadata" jsonb,
	"image_center_y" double precision NOT NULL,
	"first_period" varchar(6)
);
--> statement-breakpoint
ALTER TABLE "company_ann_ids" ADD CONSTRAINT "company_ann_ids_company_id_company_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."company"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "record_history" ADD CONSTRAINT "record_history_record_id_record_record_id_fk" FOREIGN KEY ("record_id") REFERENCES "public"."record_record"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "work_titlemapping" ADD CONSTRAINT "work_titlemapping_work_id_work_work_id_fk" FOREIGN KEY ("work_id") REFERENCES "public"."work_work"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "connect_twittersetting" ADD CONSTRAINT "connect_twittersetting_user_id_auth_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "work_cast" ADD CONSTRAINT "work_cast_work_id_work_work_id_fk" FOREIGN KEY ("work_id") REFERENCES "public"."work_work"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "work_cast" ADD CONSTRAINT "work_cast_actor_id_person_id_fk" FOREIGN KEY ("actor_id") REFERENCES "public"."person"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "work_company" ADD CONSTRAINT "work_company_work_id_work_work_id_fk" FOREIGN KEY ("work_id") REFERENCES "public"."work_work"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "work_company" ADD CONSTRAINT "work_company_company_id_company_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."company"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "search_workindex" ADD CONSTRAINT "search_workindex_work_id_work_work_id_fk" FOREIGN KEY ("work_id") REFERENCES "public"."work_work"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "search_workperiodindex" ADD CONSTRAINT "search_workperiodindex_work_id_work_work_id_fk" FOREIGN KEY ("work_id") REFERENCES "public"."work_work"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "work_staff" ADD CONSTRAINT "work_staff_work_id_work_work_id_fk" FOREIGN KEY ("work_id") REFERENCES "public"."work_work"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "work_staff" ADD CONSTRAINT "work_staff_person_id_person_id_fk" FOREIGN KEY ("person_id") REFERENCES "public"."person"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "search_worktitleindex" ADD CONSTRAINT "search_worktitleindex_work_id_search_workindex_work_id_fk" FOREIGN KEY ("work_id") REFERENCES "public"."search_workindex"("work_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_company_ann_ids_1" ON "company_ann_ids" USING btree ("ann_ids");--> statement-breakpoint
CREATE INDEX "record_category_user_id" ON "record_category" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "record_history_12b92a91" ON "record_history" USING btree ("record_id");--> statement-breakpoint
CREATE INDEX "record_recordhistory_anime_id" ON "record_history" USING btree ("work_id");--> statement-breakpoint
CREATE INDEX "record_recordhistory_owner_id" ON "record_history" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "record_recordhistory_updated_at" ON "record_history" USING btree ("updated_at");--> statement-breakpoint
CREATE INDEX "record_recordhistory_work_id_updated_at" ON "record_history" USING btree ("work_id","status","updated_at" DESC NULLS LAST);--> statement-breakpoint
CREATE UNIQUE INDEX "record_unique" ON "record_record" USING btree ("work_id","user_id");--> statement-breakpoint
CREATE INDEX "main_record_anime_id" ON "record_record" USING btree ("work_id");--> statement-breakpoint
CREATE INDEX "main_record_owner_id" ON "record_record" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "category_id_refs_id_839076b0" ON "record_record" USING btree ("category_id");--> statement-breakpoint
CREATE UNIQUE INDEX "work_titlemapping_title_key" ON "work_titlemapping" USING btree ("title");--> statement-breakpoint
CREATE INDEX "work_titlemapping_work_id" ON "work_titlemapping" USING btree ("work_id");--> statement-breakpoint
CREATE INDEX "connect_twittersetting_user_id" ON "connect_twittersetting" USING btree ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "username" ON "auth_user" USING btree ("username");--> statement-breakpoint
CREATE INDEX "idx_work_cast_work_id_actor_id" ON "work_cast" USING btree ("work_id","actor_id");--> statement-breakpoint
CREATE INDEX "search_workindex_rank" ON "search_workindex" USING btree ("rank");--> statement-breakpoint
CREATE INDEX "search_workperiodindex_84c7ac35" ON "search_workperiodindex" USING btree ("work_id");--> statement-breakpoint
CREATE INDEX "search_workperiodindex_a0acfa46" ON "search_workperiodindex" USING btree ("period");--> statement-breakpoint
CREATE INDEX "search_workperiodindex_period_6cbc8746b29756ab_like" ON "search_workperiodindex" USING btree ("period" varchar_pattern_ops);--> statement-breakpoint
CREATE INDEX "idx_work_staff_work_id_person_id" ON "work_staff" USING btree ("work_id","person_id");--> statement-breakpoint
CREATE INDEX "search_worktitleindex_key" ON "search_worktitleindex" USING btree ("key");--> statement-breakpoint
CREATE INDEX "search_worktitleindex_key_like" ON "search_worktitleindex" USING btree ("key" varchar_pattern_ops);--> statement-breakpoint
CREATE INDEX "search_worktitleindex_work_id" ON "search_worktitleindex" USING btree ("work_id");--> statement-breakpoint
CREATE UNIQUE INDEX "work_work_title" ON "work_work" USING btree ("title");
CREATE TABLE `kg_articles` (
	`snapshot_id` text NOT NULL,
	`id` text NOT NULL,
	`payload` text NOT NULL,
	PRIMARY KEY(`snapshot_id`, `id`)
);
--> statement-breakpoint
CREATE TABLE `kg_entities` (
	`snapshot_id` text NOT NULL,
	`id` text NOT NULL,
	`kind` text NOT NULL,
	`name` text NOT NULL,
	`payload` text NOT NULL,
	PRIMARY KEY(`snapshot_id`, `id`)
);
--> statement-breakpoint
CREATE TABLE `kg_events` (
	`snapshot_id` text NOT NULL,
	`id` text NOT NULL,
	`event_date` text NOT NULL,
	`payload` text NOT NULL,
	PRIMARY KEY(`snapshot_id`, `id`)
);
--> statement-breakpoint
CREATE TABLE `kg_evidence` (
	`snapshot_id` text NOT NULL,
	`id` text NOT NULL,
	`article_id` text NOT NULL,
	`payload` text NOT NULL,
	PRIMARY KEY(`snapshot_id`, `id`)
);
--> statement-breakpoint
CREATE TABLE `kg_metadata` (
	`revision` integer PRIMARY KEY NOT NULL,
	`payload` text NOT NULL,
	`actor` text NOT NULL,
	`note` text NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `kg_relationships` (
	`snapshot_id` text NOT NULL,
	`id` text NOT NULL,
	`from_id` text NOT NULL,
	`to_id` text NOT NULL,
	`event_date` text,
	`kind` text NOT NULL,
	`payload` text NOT NULL,
	PRIMARY KEY(`snapshot_id`, `id`)
);
--> statement-breakpoint
CREATE TABLE `kg_snapshots` (
	`id` text PRIMARY KEY NOT NULL,
	`created_at` text NOT NULL,
	`article_count` integer NOT NULL,
	`relationship_count` integer NOT NULL
);

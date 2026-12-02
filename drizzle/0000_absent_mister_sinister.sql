CREATE TABLE `player_saves` (
	`owner` text PRIMARY KEY NOT NULL,
	`revision` integer NOT NULL,
	`payload` text NOT NULL,
	`mutation` text NOT NULL
);

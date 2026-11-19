import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const equipment = sqliteTable('equipment', {
  id: text('id').primaryKey(),
  modelKey: text('model_key').notNull().unique(),
  document: text('document').notNull(),
  position: integer('position').notNull(),
  revision: integer('revision').notNull().default(1),
});
export const catalogState = sqliteTable('catalog_state', {
  key: text('key').primaryKey(),
});

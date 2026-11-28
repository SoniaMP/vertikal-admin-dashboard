/**
 * Which list a saved column selection belongs to.
 *
 * A person keeps one selection per table, so the id is part of the key. The
 * members list is the only one that has a configurator today; the course
 * participants table can reuse the same rows without another migration.
 */
export const MEMBERSHIPS_TABLE_ID = "memberships";

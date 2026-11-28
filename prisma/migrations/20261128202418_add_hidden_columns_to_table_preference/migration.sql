-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_UserTablePreference" (
    "userId" TEXT NOT NULL,
    "tableId" TEXT NOT NULL,
    "columns" TEXT NOT NULL,
    "hiddenColumns" TEXT NOT NULL DEFAULT '',
    "updatedAt" DATETIME NOT NULL,

    PRIMARY KEY ("userId", "tableId"),
    CONSTRAINT "UserTablePreference_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_UserTablePreference" ("columns", "tableId", "updatedAt", "userId") SELECT "columns", "tableId", "updatedAt", "userId" FROM "UserTablePreference";
DROP TABLE "UserTablePreference";
ALTER TABLE "new_UserTablePreference" RENAME TO "UserTablePreference";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

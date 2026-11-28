-- CreateTable
CREATE TABLE "UserTablePreference" (
    "userId" TEXT NOT NULL,
    "tableId" TEXT NOT NULL,
    "columns" TEXT NOT NULL,
    "updatedAt" DATETIME NOT NULL,

    PRIMARY KEY ("userId", "tableId"),
    CONSTRAINT "UserTablePreference_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

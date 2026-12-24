-- CreateTable
CREATE TABLE "PlayerCareerArchive" (
    "playerId" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "data" TEXT NOT NULL,
    "savedAt" DATETIME NOT NULL
);

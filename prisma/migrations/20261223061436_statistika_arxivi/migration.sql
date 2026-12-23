-- CreateTable
CREATE TABLE "MatchArchive" (
    "fixtureId" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "kickoff" DATETIME NOT NULL,
    "season" INTEGER NOT NULL,
    "data" TEXT NOT NULL,
    "savedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "PlayerSeasonArchive" (
    "playerId" INTEGER NOT NULL,
    "season" INTEGER NOT NULL,
    "data" TEXT NOT NULL,
    "savedAt" DATETIME NOT NULL,

    PRIMARY KEY ("playerId", "season")
);

-- CreateIndex
CREATE INDEX "MatchArchive_season_kickoff_idx" ON "MatchArchive"("season", "kickoff");

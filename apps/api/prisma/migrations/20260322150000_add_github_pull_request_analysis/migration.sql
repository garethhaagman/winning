-- CreateTable
CREATE TABLE "GitHubPullRequestAnalysis" (
    "id" TEXT NOT NULL,
    "githubPullRequestId" TEXT NOT NULL,
    "repositoryId" TEXT NOT NULL,
    "sourceEventId" TEXT,
    "category" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "customerImpact" TEXT NOT NULL,
    "confidence" DOUBLE PRECISION NOT NULL,
    "evidence" JSONB NOT NULL,
    "modelProvider" TEXT NOT NULL,
    "modelName" TEXT NOT NULL,
    "analyzedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GitHubPullRequestAnalysis_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "GitHubPullRequestAnalysis_githubPullRequestId_key" ON "GitHubPullRequestAnalysis"("githubPullRequestId");

-- CreateIndex
CREATE INDEX "GitHubPullRequestAnalysis_repositoryId_analyzedAt_idx" ON "GitHubPullRequestAnalysis"("repositoryId", "analyzedAt");

-- AddForeignKey
ALTER TABLE "GitHubPullRequestAnalysis" ADD CONSTRAINT "GitHubPullRequestAnalysis_repositoryId_fkey" FOREIGN KEY ("repositoryId") REFERENCES "GitHubRepository"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- CreateTable
CREATE TABLE "GitHubInstallation" (
    "id" TEXT NOT NULL,
    "githubInstallationId" TEXT NOT NULL,
    "connectedByUserId" TEXT,
    "accountLogin" TEXT,
    "accountType" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GitHubInstallation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GitHubRepository" (
    "id" TEXT NOT NULL,
    "installationId" TEXT NOT NULL,
    "githubRepositoryId" TEXT NOT NULL,
    "owner" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "defaultBranch" TEXT NOT NULL,
    "lastMainProcessedSha" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GitHubRepository_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GitHubPushEvent" (
    "id" TEXT NOT NULL,
    "repositoryId" TEXT NOT NULL,
    "deliveryId" TEXT NOT NULL,
    "ref" TEXT NOT NULL,
    "beforeSha" TEXT NOT NULL,
    "afterSha" TEXT NOT NULL,
    "pushedAt" TIMESTAMP(3) NOT NULL,
    "processedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GitHubPushEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GitHubPullRequestEvent" (
    "id" TEXT NOT NULL,
    "repositoryId" TEXT NOT NULL,
    "deliveryId" TEXT NOT NULL,
    "githubPullRequestId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "number" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "isMerged" BOOLEAN NOT NULL DEFAULT false,
    "baseBranch" TEXT NOT NULL,
    "headBranch" TEXT NOT NULL,
    "authorLogin" TEXT,
    "createdAtGitHub" TIMESTAMP(3),
    "updatedAtGitHub" TIMESTAMP(3),
    "closedAtGitHub" TIMESTAMP(3),
    "mergedAtGitHub" TIMESTAMP(3),
    "processedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GitHubPullRequestEvent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "GitHubInstallation_githubInstallationId_key" ON "GitHubInstallation"("githubInstallationId");

-- CreateIndex
CREATE INDEX "GitHubInstallation_connectedByUserId_idx" ON "GitHubInstallation"("connectedByUserId");

-- CreateIndex
CREATE UNIQUE INDEX "GitHubRepository_githubRepositoryId_key" ON "GitHubRepository"("githubRepositoryId");

-- CreateIndex
CREATE UNIQUE INDEX "GitHubRepository_fullName_key" ON "GitHubRepository"("fullName");

-- CreateIndex
CREATE INDEX "GitHubRepository_installationId_idx" ON "GitHubRepository"("installationId");

-- CreateIndex
CREATE UNIQUE INDEX "GitHubPushEvent_deliveryId_key" ON "GitHubPushEvent"("deliveryId");

-- CreateIndex
CREATE INDEX "GitHubPushEvent_repositoryId_ref_pushedAt_idx" ON "GitHubPushEvent"("repositoryId", "ref", "pushedAt");

-- CreateIndex
CREATE UNIQUE INDEX "GitHubPullRequestEvent_deliveryId_key" ON "GitHubPullRequestEvent"("deliveryId");

-- CreateIndex
CREATE INDEX "GitHubPullRequestEvent_repositoryId_updatedAtGitHub_idx" ON "GitHubPullRequestEvent"("repositoryId", "updatedAtGitHub");

-- CreateIndex
CREATE INDEX "GitHubPullRequestEvent_repositoryId_number_idx" ON "GitHubPullRequestEvent"("repositoryId", "number");

-- AddForeignKey
ALTER TABLE "GitHubInstallation" ADD CONSTRAINT "GitHubInstallation_connectedByUserId_fkey" FOREIGN KEY ("connectedByUserId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GitHubRepository" ADD CONSTRAINT "GitHubRepository_installationId_fkey" FOREIGN KEY ("installationId") REFERENCES "GitHubInstallation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GitHubPushEvent" ADD CONSTRAINT "GitHubPushEvent_repositoryId_fkey" FOREIGN KEY ("repositoryId") REFERENCES "GitHubRepository"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GitHubPullRequestEvent" ADD CONSTRAINT "GitHubPullRequestEvent_repositoryId_fkey" FOREIGN KEY ("repositoryId") REFERENCES "GitHubRepository"("id") ON DELETE CASCADE ON UPDATE CASCADE;

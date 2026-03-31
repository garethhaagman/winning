-- CreateEnum
CREATE TYPE "GitHubPullRequestWebhookEventStatus" AS ENUM ('PENDING', 'PROCESSING', 'PROCESSED', 'FAILED');

-- CreateTable
CREATE TABLE "GitHubPullRequestWebhookEvent" (
    "id" TEXT NOT NULL,
    "deliveryId" TEXT NOT NULL,
    "repositoryId" TEXT NOT NULL,
    "githubRepositoryId" TEXT NOT NULL,
    "githubPullRequestId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "status" "GitHubPullRequestWebhookEventStatus" NOT NULL DEFAULT 'PENDING',
    "payload" JSONB NOT NULL,
    "attemptCount" INTEGER NOT NULL DEFAULT 0,
    "receivedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "processingStartedAt" TIMESTAMP(3),
    "processedAt" TIMESTAMP(3),
    "lastErrorCode" TEXT,
    "lastErrorMessage" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GitHubPullRequestWebhookEvent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "GitHubPullRequestWebhookEvent_deliveryId_key" ON "GitHubPullRequestWebhookEvent"("deliveryId");

-- CreateIndex
CREATE INDEX "GitHubPullRequestWebhookEvent_status_receivedAt_idx" ON "GitHubPullRequestWebhookEvent"("status", "receivedAt");

-- CreateIndex
CREATE INDEX "GitHubPullRequestWebhookEvent_repositoryId_receivedAt_idx" ON "GitHubPullRequestWebhookEvent"("repositoryId", "receivedAt");

-- CreateIndex
CREATE INDEX "GitHubPullRequestWebhookEvent_githubPullRequestId_receivedAt_idx" ON "GitHubPullRequestWebhookEvent"("githubPullRequestId", "receivedAt");

-- AddForeignKey
ALTER TABLE "GitHubPullRequestWebhookEvent" ADD CONSTRAINT "GitHubPullRequestWebhookEvent_repositoryId_fkey" FOREIGN KEY ("repositoryId") REFERENCES "GitHubRepository"("id") ON DELETE CASCADE ON UPDATE CASCADE;

import { createOpenAI } from '@ai-sdk/openai'
import { generateObject } from 'ai'
import { z } from 'zod'

import { env } from '../lib/env'
import { AppError } from '../lib/http'

const ChangeClassificationSchema = z.object({
  category: z.enum(['FEATURE', 'BUG_FIX', 'OTHER']),
  title: z.string(),
  summary: z.string(),
  customerImpact: z.string(),
  confidence: z.number().min(0).max(1),
  evidence: z.array(z.string()).max(5),
})

type PullRequestContext = {
  repositoryFullName: string
  number: number
  title: string
  body: string | null
  authorLogin: string | null
  baseBranch: string
  headBranch: string
  files: Array<{
    filename: string
    status: string
    additions: number
    deletions: number
    changes: number
  }>
  commitMessages: string[]
}

function requireCerebrasConfig() {
  if (!env.cerebrasApiKey) {
    throw new AppError(
      'cerebras_not_configured',
      'Cerebras API key is not configured',
      503
    )
  }
}

function buildClassificationPrompt(context: PullRequestContext) {
  const fileSummary = context.files
    .slice(0, 20)
    .map(
      (file) =>
        `${file.filename} (${file.status}, +${file.additions}/-${file.deletions})`
    )
    .join('\n')
  const commitSummary = context.commitMessages.slice(0, 10).join('\n')

  return `
You are classifying a GitHub pull request for a B2B software company.

Return a structured result with:
- category: FEATURE, BUG_FIX, or OTHER
- title: concise plain-English label for the change
- summary: clear English summary written for a salesperson
- customerImpact: what customers or buyers would care about
- confidence: number between 0 and 1
- evidence: up to 5 short factual bullets grounded in the PR context

Repository: ${context.repositoryFullName}
Pull request number: ${context.number}
Pull request title: ${context.title}
Author: ${context.authorLogin ?? 'Unknown'}
Base branch: ${context.baseBranch}
Head branch: ${context.headBranch}

Pull request body:
${context.body ?? '(none)'}

Changed files:
${fileSummary || '(none)'}

Commit messages:
${commitSummary || '(none)'}
`.trim()
}

export async function classifyPullRequest(context: PullRequestContext) {
  requireCerebrasConfig()

  const cerebras = createOpenAI({
    apiKey: env.cerebrasApiKey,
    baseURL: 'https://api.cerebras.ai/v1',
  })

  const { object } = await generateObject({
    model: cerebras(env.cerebrasModel),
    schema: ChangeClassificationSchema,
    prompt: buildClassificationPrompt(context),
  })

  return {
    ...object,
    modelProvider: 'cerebras',
    modelName: env.cerebrasModel,
  }
}

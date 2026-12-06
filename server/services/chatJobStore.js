import crypto from 'node:crypto';

/**
 * In-memory polling job store.
 * Lưu ý: Lưu trữ trên RAM phù hợp cho Express server chạy một instance (local/VPS).
 * Nếu triển khai multi-instance serverless (như Vercel), cần thay bằng Redis/KV.
 */
const jobs = new Map();

const JOB_TTL_MS = 10 * 60 * 1000; // 10 phút
const CLEANUP_INTERVAL_MS = 60 * 1000; // 1 phút
const MAX_JOBS = 200;

function cleanupExpiredJobs() {
  const now = Date.now();
  for (const [id, job] of jobs.entries()) {
    if (now - job.updatedAt > JOB_TTL_MS) {
      if (job.status === 'thinking' || job.status === 'answering') {
        job.abortController.abort();
      }
      jobs.delete(id);
    }
  }
}

const cleanupTimer = setInterval(cleanupExpiredJobs, CLEANUP_INTERVAL_MS);
cleanupTimer.unref();

export function createJob(ownerId = 'anonymous') {
  if (jobs.size >= MAX_JOBS) {
    cleanupExpiredJobs();
    while (jobs.size >= MAX_JOBS) {
      const oldestKey = jobs.keys().next().value;
      if (!oldestKey) break;
      const oldestJob = jobs.get(oldestKey);
      if (oldestJob && (oldestJob.status === 'thinking' || oldestJob.status === 'answering')) {
        oldestJob.abortController.abort();
      }
      jobs.delete(oldestKey);
    }
  }

  const now = Date.now();
  const job = {
    id: crypto.randomUUID(),
    ownerId,
    guardrailBlocked: false,
    status: 'thinking',
    thoughtEvents: [],
    contentChunks: [],
    error: null,
    abortController: new AbortController(),
    createdAt: now,
    updatedAt: now,
  };

  jobs.set(job.id, job);
  return job;
}

export function countActiveJobsByOwner(ownerId) {
  let count = 0;
  for (const job of jobs.values()) {
    if (
      job.ownerId === ownerId &&
      (job.status === 'thinking' || job.status === 'answering')
    ) {
      count += 1;
    }
  }
  return count;
}

export function getJob(jobId) {
  return jobs.get(jobId) || null;
}

export function appendThought(jobId, text) {
  const job = jobs.get(jobId);
  if (!job || !text || job.status === 'cancelled' || job.status === 'error' || job.status === 'done') {
    return;
  }
  job.thoughtEvents.push(text);
  job.updatedAt = Date.now();
}

export function appendContent(jobId, text) {
  const job = jobs.get(jobId);
  if (!job || !text || job.status === 'cancelled' || job.status === 'error' || job.status === 'done') {
    return;
  }
  job.status = 'answering';
  job.contentChunks.push(text);
  job.updatedAt = Date.now();
}

export function completeJob(jobId) {
  const job = jobs.get(jobId);
  if (!job || job.status === 'cancelled' || job.status === 'error') {
    return;
  }
  job.status = 'done';
  job.updatedAt = Date.now();
}

export function failJob(jobId, errorInfo) {
  const job = jobs.get(jobId);
  if (!job || job.status === 'cancelled') {
    return;
  }
  job.status = 'error';
  job.error = errorInfo;
  job.updatedAt = Date.now();
}

export function markJobGuardrailBlocked(jobId, refusalText) {
  const job = jobs.get(jobId);
  if (!job || job.status === 'cancelled') {
    return;
  }
  job.guardrailBlocked = true;
  if (refusalText) {
    job.contentChunks.push(refusalText);
  }
  job.status = 'done';
  job.updatedAt = Date.now();
}

export function cancelJob(jobId, ownerId) {
  const job = jobs.get(jobId);
  if (!job || (ownerId && job.ownerId !== ownerId)) {
    return false;
  }
  if (job.status !== 'done' && job.status !== 'error' && job.status !== 'cancelled') {
    job.status = 'cancelled';
    job.abortController.abort();
    job.updatedAt = Date.now();
  }
  return true;
}

export function getJobSnapshot(jobId, thoughtCursor = 0, contentCursor = 0, ownerId) {
  const job = jobs.get(jobId);
  if (!job || (ownerId && job.ownerId !== ownerId)) {
    return null;
  }

  const safeThoughtCursor = Math.min(Math.max(0, thoughtCursor), job.thoughtEvents.length);
  const safeContentCursor = Math.min(Math.max(0, contentCursor), job.contentChunks.length);

  return {
    jobId: job.id,
    status: job.status,
    guardrailBlocked: Boolean(job.guardrailBlocked),
    thoughtDeltas: job.thoughtEvents.slice(safeThoughtCursor),
    nextThoughtCursor: job.thoughtEvents.length,
    contentDeltas: job.contentChunks.slice(safeContentCursor),
    nextContentCursor: job.contentChunks.length,
    error: job.error,
  };
}

import { Router, Response, NextFunction } from 'express';
import { z } from 'zod';
import { authMiddleware, type AuthRequest } from '../middleware/auth.js';
import { executeWorkflow } from '../services/executor.js';
import { wss } from '../index.js';

const router = Router();

// All routes require authentication
router.use(authMiddleware);

const executeSchema = z.object({
  workflowData: z.object({
    nodes: z.array(z.any()),
    edges: z.array(z.any()),
  }),
});

// Store for active jobs
const activeJobs = new Map<string, {
  status: 'running' | 'completed' | 'failed';
  results?: Record<string, unknown>;
  error?: string;
  startTime: Date;
  endTime?: Date;
}>();

// Execute workflow
router.post('/', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { workflowData } = executeSchema.parse(req.body);
    const jobId = `job-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    // Initialize job
    activeJobs.set(jobId, {
      status: 'running',
      startTime: new Date(),
    });

    // Send initial response
    res.json({
      success: true,
      data: {
        jobId,
        status: 'running',
      },
    });

    // Execute workflow in background
    executeWorkflow(workflowData, req.userId!, {
      onNodeComplete: (nodeId, result) => {
        // Broadcast to WebSocket clients
        const message = JSON.stringify({
          type: result.status === 'completed' ? 'node_complete' : 'node_error',
          jobId,
          nodeId,
          data: result.output,
          error: result.error,
          timestamp: new Date().toISOString(),
        });

        wss.clients.forEach((client) => {
          if (client.readyState === 1) {
            client.send(message);
          }
        });
      },
      onComplete: (results) => {
        const job = activeJobs.get(jobId);
        if (job) {
          job.status = 'completed';
          job.endTime = new Date();
          job.results = Object.fromEntries(results);
        }

        // Broadcast completion
        const message = JSON.stringify({
          type: 'execution_complete',
          jobId,
          timestamp: new Date().toISOString(),
        });

        wss.clients.forEach((client) => {
          if (client.readyState === 1) {
            client.send(message);
          }
        });
      },
      onError: (error) => {
        const job = activeJobs.get(jobId);
        if (job) {
          job.status = 'failed';
          job.endTime = new Date();
          job.error = error.message;
        }

        // Broadcast error
        const message = JSON.stringify({
          type: 'execution_error',
          jobId,
          error: error.message,
          timestamp: new Date().toISOString(),
        });

        wss.clients.forEach((client) => {
          if (client.readyState === 1) {
            client.send(message);
          }
        });
      },
    }).catch(console.error);
  } catch (error) {
    next(error);
  }
});

// Get job status
router.get('/:jobId', (req: AuthRequest, res: Response) => {
  const job = activeJobs.get(req.params.jobId);

  if (!job) {
    return res.status(404).json({
      success: false,
      error: 'Job not found',
    });
  }

  res.json({
    success: true,
    data: {
      jobId: req.params.jobId,
      status: job.status,
      results: job.results,
      error: job.error,
      startTime: job.startTime.toISOString(),
      endTime: job.endTime?.toISOString(),
    },
  });
});

export default router;

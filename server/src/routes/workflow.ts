import { Router, Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { authMiddleware, type AuthRequest } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';

const router = Router();

// All routes require authentication
router.use(authMiddleware);

const createWorkflowSchema = z.object({
  name: z.string().min(1),
  data: z.object({
    nodes: z.array(z.any()),
    edges: z.array(z.any()),
    viewport: z.object({
      x: z.number(),
      y: z.number(),
      zoom: z.number(),
    }).optional(),
  }),
});

const updateWorkflowSchema = z.object({
  name: z.string().min(1).optional(),
  data: z.object({
    nodes: z.array(z.any()),
    edges: z.array(z.any()),
    viewport: z.object({
      x: z.number(),
      y: z.number(),
      zoom: z.number(),
    }).optional(),
  }).optional(),
  thumbnail: z.string().optional(),
});

// List workflows
router.get('/', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const workflows = await prisma.workflow.findMany({
      where: { userId: req.userId },
      select: {
        id: true,
        name: true,
        thumbnail: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: { updatedAt: 'desc' },
    });

    res.json({
      success: true,
      data: workflows.map((w) => ({
        ...w,
        createdAt: w.createdAt.toISOString(),
        updatedAt: w.updatedAt.toISOString(),
      })),
    });
  } catch (error) {
    next(error);
  }
});

// Get workflow
router.get('/:id', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const workflow = await prisma.workflow.findFirst({
      where: {
        id: req.params.id,
        userId: req.userId,
      },
    });

    if (!workflow) {
      throw new AppError('Workflow not found', 404);
    }

    res.json({
      success: true,
      data: {
        id: workflow.id,
        name: workflow.name,
        data: JSON.parse(workflow.data),
        thumbnail: workflow.thumbnail,
        userId: workflow.userId,
        createdAt: workflow.createdAt.toISOString(),
        updatedAt: workflow.updatedAt.toISOString(),
      },
    });
  } catch (error) {
    next(error);
  }
});

// Create workflow
router.post('/', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { name, data } = createWorkflowSchema.parse(req.body);

    const workflow = await prisma.workflow.create({
      data: {
        name,
        data: JSON.stringify(data),
        userId: req.userId!,
      },
    });

    res.status(201).json({
      success: true,
      data: {
        id: workflow.id,
        name: workflow.name,
        data: JSON.parse(workflow.data),
        thumbnail: workflow.thumbnail,
        userId: workflow.userId,
        createdAt: workflow.createdAt.toISOString(),
        updatedAt: workflow.updatedAt.toISOString(),
      },
    });
  } catch (error) {
    next(error);
  }
});

// Update workflow
router.put('/:id', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { name, data, thumbnail } = updateWorkflowSchema.parse(req.body);

    // Check ownership
    const existing = await prisma.workflow.findFirst({
      where: {
        id: req.params.id,
        userId: req.userId,
      },
    });

    if (!existing) {
      throw new AppError('Workflow not found', 404);
    }

    const workflow = await prisma.workflow.update({
      where: { id: req.params.id },
      data: {
        ...(name && { name }),
        ...(data && { data: JSON.stringify(data) }),
        ...(thumbnail !== undefined && { thumbnail }),
      },
    });

    res.json({
      success: true,
      data: {
        id: workflow.id,
        name: workflow.name,
        data: JSON.parse(workflow.data),
        thumbnail: workflow.thumbnail,
        userId: workflow.userId,
        createdAt: workflow.createdAt.toISOString(),
        updatedAt: workflow.updatedAt.toISOString(),
      },
    });
  } catch (error) {
    next(error);
  }
});

// Delete workflow
router.delete('/:id', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    // Check ownership
    const existing = await prisma.workflow.findFirst({
      where: {
        id: req.params.id,
        userId: req.userId,
      },
    });

    if (!existing) {
      throw new AppError('Workflow not found', 404);
    }

    await prisma.workflow.delete({
      where: { id: req.params.id },
    });

    res.json({
      success: true,
      message: 'Workflow deleted',
    });
  } catch (error) {
    next(error);
  }
});

export default router;

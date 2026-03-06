import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

// GET /api/sectors — sector spending totals
router.get('/', async (_req, res) => {
    try {
        const sectors = await prisma.sector.findMany({
            include: {
                departments: {
                    include: {
                        projects: {
                            select: {
                                budgetedAmount: true,
                                releasedAmount: true,
                                spentAmount: true,
                            },
                        },
                    },
                },
            },
        });

        const result = sectors.map((sector) => {
            const projects = sector.departments.flatMap((d) => d.projects);
            const budgeted = projects.reduce((s, p) => s + p.budgetedAmount, 0);
            const released = projects.reduce((s, p) => s + p.releasedAmount, 0);
            const spent = projects.reduce((s, p) => s + p.spentAmount, 0);
            return {
                id: sector.id,
                name: sector.name,
                budgetedAmount: budgeted,
                releasedAmount: released,
                spentAmount: spent,
                projectCount: projects.length,
            };
        });

        res.json(result);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch sectors' });
    }
});

export default router;

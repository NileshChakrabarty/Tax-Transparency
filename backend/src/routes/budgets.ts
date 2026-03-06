import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

// GET /api/budget-summary
router.get('/', async (_req, res) => {
    try {
        const budgets = await prisma.budget.findMany({
            include: { sector: { select: { id: true, name: true } } },
            orderBy: [{ year: 'asc' }, { sector: { name: 'asc' } }],
        });

        // Also compute year totals
        const yearTotals: Record<number, number> = {};
        budgets.forEach((b) => {
            yearTotals[b.year] = (yearTotals[b.year] || 0) + b.allocatedAmount;
        });

        res.json({
            budgets,
            yearTotals: Object.entries(yearTotals).map(([year, total]) => ({
                year: Number(year),
                total,
            })),
        });
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch budget summary' });
    }
});

export default router;

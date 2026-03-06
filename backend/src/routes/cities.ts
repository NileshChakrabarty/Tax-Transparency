import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

// GET /api/cities?stateId=
router.get('/', async (req, res) => {
    try {
        const { stateId } = req.query;
        const where = stateId ? { stateId: Number(stateId) } : {};
        const cities = await prisma.city.findMany({
            where,
            include: { state: { select: { id: true, name: true } } },
            orderBy: { name: 'asc' },
        });
        res.json(cities);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch cities' });
    }
});

export default router;

import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

// GET /api/states?countryId=
router.get('/', async (req, res) => {
    try {
        const { countryId } = req.query;
        const where = countryId ? { countryId: Number(countryId) } : {};
        const states = await prisma.state.findMany({
            where,
            include: { country: { select: { id: true, name: true } } },
            orderBy: { name: 'asc' },
        });
        res.json(states);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch states' });
    }
});

export default router;

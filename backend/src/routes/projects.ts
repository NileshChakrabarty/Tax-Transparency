import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

// GET /api/projects?cityId=&sectorId=&status=&search=
router.get('/', async (req, res) => {
    try {
        const { cityId, sectorId, status, search } = req.query;

        const projects = await prisma.project.findMany({
            where: {
                ...(cityId ? { cityId: Number(cityId) } : {}),
                ...(status ? { status: String(status) } : {}),
                ...(search ? { name: { contains: String(search), mode: 'insensitive' } } : {}),
                ...(sectorId
                    ? { department: { sectorId: Number(sectorId) } }
                    : {}),
            },
            include: {
                city: { include: { state: { include: { country: true } } } },
                department: { include: { sector: true } },
            },
            orderBy: { name: 'asc' },
        });

        res.json(projects);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch projects' });
    }
});

// GET /api/projects/:id
router.get('/:id', async (req, res) => {
    try {
        const project = await prisma.project.findUnique({
            where: { id: Number(req.params.id) },
            include: {
                city: { include: { state: { include: { country: true } } } },
                department: { include: { sector: true } },
            },
        });

        if (!project) {
            return res.status(404).json({ error: 'Project not found' });
        }

        res.json(project);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch project' });
    }
});

export default router;

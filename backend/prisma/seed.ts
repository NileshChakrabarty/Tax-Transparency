import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Seeding database...');

    // ── Country ──────────────────────────────────────────────────
    const india = await prisma.country.upsert({
        where: { name: 'India' },
        update: {},
        create: { name: 'India' },
    });

    // ── States ───────────────────────────────────────────────────
    const westBengal = await prisma.state.upsert({
        where: { name_countryId: { name: 'West Bengal', countryId: india.id } },
        update: {},
        create: { name: 'West Bengal', countryId: india.id },
    });

    const maharashtra = await prisma.state.upsert({
        where: { name_countryId: { name: 'Maharashtra', countryId: india.id } },
        update: {},
        create: { name: 'Maharashtra', countryId: india.id },
    });

    const karnataka = await prisma.state.upsert({
        where: { name_countryId: { name: 'Karnataka', countryId: india.id } },
        update: {},
        create: { name: 'Karnataka', countryId: india.id },
    });

    const delhi = await prisma.state.upsert({
        where: { name_countryId: { name: 'Delhi', countryId: india.id } },
        update: {},
        create: { name: 'Delhi', countryId: india.id },
    });

    // ── Cities ───────────────────────────────────────────────────
    const kolkata = await prisma.city.upsert({
        where: { name_stateId: { name: 'Kolkata', stateId: westBengal.id } },
        update: {},
        create: { name: 'Kolkata', stateId: westBengal.id },
    });

    const howrah = await prisma.city.upsert({
        where: { name_stateId: { name: 'Howrah', stateId: westBengal.id } },
        update: {},
        create: { name: 'Howrah', stateId: westBengal.id },
    });

    const mumbai = await prisma.city.upsert({
        where: { name_stateId: { name: 'Mumbai', stateId: maharashtra.id } },
        update: {},
        create: { name: 'Mumbai', stateId: maharashtra.id },
    });

    const bengaluru = await prisma.city.upsert({
        where: { name_stateId: { name: 'Bengaluru', stateId: karnataka.id } },
        update: {},
        create: { name: 'Bengaluru', stateId: karnataka.id },
    });

    const newDelhi = await prisma.city.upsert({
        where: { name_stateId: { name: 'New Delhi', stateId: delhi.id } },
        update: {},
        create: { name: 'New Delhi', stateId: delhi.id },
    });

    // ── Sectors ──────────────────────────────────────────────────
    const sectorData = [
        'Health',
        'Education',
        'Infrastructure',
        'Defense',
        'Welfare',
        'Transport',
    ];

    const sectors: Record<string, { id: number; name: string }> = {};
    for (const name of sectorData) {
        const s = await prisma.sector.upsert({
            where: { name },
            update: {},
            create: { name },
        });
        sectors[name] = s;
    }

    // ── Departments ──────────────────────────────────────────────
    const deptData = [
        { name: 'Ministry of Health & Family Welfare', sector: 'Health' },
        { name: 'Ministry of Education', sector: 'Education' },
        { name: 'Ministry of Road Transport', sector: 'Infrastructure' },
        { name: 'Ministry of Defence', sector: 'Defense' },
        { name: 'Ministry of Social Justice', sector: 'Welfare' },
        { name: 'Department of Metro Rail', sector: 'Transport' },
        { name: 'Department of Urban Development', sector: 'Infrastructure' },
        { name: 'Department of School Education', sector: 'Education' },
    ];

    const depts: Record<string, { id: number }> = {};
    for (const d of deptData) {
        const dept = await prisma.department.upsert({
            where: { name_sectorId: { name: d.name, sectorId: sectors[d.sector].id } },
            update: {},
            create: { name: d.name, sectorId: sectors[d.sector].id },
        });
        depts[d.name] = dept;
    }

    // ── Projects ─────────────────────────────────────────────────
    const projectData = [
        // Kolkata
        {
            name: 'Kolkata Metro Expansion (Line 3)',
            cityId: kolkata.id,
            departmentId: depts['Department of Metro Rail'].id,
            budgetedAmount: 12500000000,
            releasedAmount: 9200000000,
            spentAmount: 7800000000,
            status: 'ongoing',
        },
        {
            name: 'Kolkata Smart Roads Phase 2',
            cityId: kolkata.id,
            departmentId: depts['Department of Urban Development'].id,
            budgetedAmount: 3800000000,
            releasedAmount: 3500000000,
            spentAmount: 3500000000,
            status: 'completed',
        },
        {
            name: 'Public Hospital Upgrade — SSKM',
            cityId: kolkata.id,
            departmentId: depts['Ministry of Health & Family Welfare'].id,
            budgetedAmount: 2200000000,
            releasedAmount: 1400000000,
            spentAmount: 1100000000,
            status: 'ongoing',
        },
        {
            name: 'School Infrastructure Improvement — South Kolkata',
            cityId: kolkata.id,
            departmentId: depts['Department of School Education'].id,
            budgetedAmount: 950000000,
            releasedAmount: 700000000,
            spentAmount: 550000000,
            status: 'delayed',
        },
        {
            name: 'Kolkata Waterways Restoration',
            cityId: kolkata.id,
            departmentId: depts['Department of Urban Development'].id,
            budgetedAmount: 1800000000,
            releasedAmount: 400000000,
            spentAmount: 120000000,
            status: 'planned',
        },
        // Howrah
        {
            name: 'Howrah Bridge Reinforcement',
            cityId: howrah.id,
            departmentId: depts['Ministry of Road Transport'].id,
            budgetedAmount: 5600000000,
            releasedAmount: 5600000000,
            spentAmount: 5400000000,
            status: 'completed',
        },
        {
            name: 'Howrah Primary School Expansion',
            cityId: howrah.id,
            departmentId: depts['Ministry of Education'].id,
            budgetedAmount: 780000000,
            releasedAmount: 500000000,
            spentAmount: 310000000,
            status: 'ongoing',
        },
        // Mumbai
        {
            name: 'Mumbai Coastal Road Project',
            cityId: mumbai.id,
            departmentId: depts['Ministry of Road Transport'].id,
            budgetedAmount: 14500000000,
            releasedAmount: 10000000000,
            spentAmount: 8900000000,
            status: 'ongoing',
        },
        {
            name: 'Mumbai Metro Line 7 Extension',
            cityId: mumbai.id,
            departmentId: depts['Department of Metro Rail'].id,
            budgetedAmount: 18200000000,
            releasedAmount: 14000000000,
            spentAmount: 11500000000,
            status: 'ongoing',
        },
        {
            name: 'Mumbai Public Health Centre Upgrades',
            cityId: mumbai.id,
            departmentId: depts['Ministry of Health & Family Welfare'].id,
            budgetedAmount: 3200000000,
            releasedAmount: 3200000000,
            spentAmount: 3100000000,
            status: 'completed',
        },
        // Bengaluru
        {
            name: 'Bengaluru Outer Ring Road Upgrade',
            cityId: bengaluru.id,
            departmentId: depts['Ministry of Road Transport'].id,
            budgetedAmount: 8700000000,
            releasedAmount: 6500000000,
            spentAmount: 5200000000,
            status: 'ongoing',
        },
        {
            name: 'Bengaluru School Digital Labs',
            cityId: bengaluru.id,
            departmentId: depts['Department of School Education'].id,
            budgetedAmount: 620000000,
            releasedAmount: 620000000,
            spentAmount: 590000000,
            status: 'completed',
        },
        // New Delhi
        {
            name: 'Delhi AIIMS New Wing Construction',
            cityId: newDelhi.id,
            departmentId: depts['Ministry of Health & Family Welfare'].id,
            budgetedAmount: 9500000000,
            releasedAmount: 7000000000,
            spentAmount: 4800000000,
            status: 'ongoing',
        },
        {
            name: 'Delhi Metro Phase 4 — Janakpuri Corridor',
            cityId: newDelhi.id,
            departmentId: depts['Department of Metro Rail'].id,
            budgetedAmount: 24000000000,
            releasedAmount: 18000000000,
            spentAmount: 12000000000,
            status: 'ongoing',
        },
        {
            name: 'PM Awas Yojana — Delhi Urban Housing',
            cityId: newDelhi.id,
            departmentId: depts['Ministry of Social Justice'].id,
            budgetedAmount: 6500000000,
            releasedAmount: 4000000000,
            spentAmount: 2800000000,
            status: 'delayed',
        },
    ];

    for (const p of projectData) {
        const existing = await prisma.project.findFirst({ where: { name: p.name } });
        if (!existing) {
            await prisma.project.create({ data: p });
        }
    }

    // ── Budgets (multi-year) ──────────────────────────────────────
    const budgetData = [
        // 2022
        { year: 2022, sector: 'Health', amount: 860000000000 },
        { year: 2022, sector: 'Education', amount: 1040000000000 },
        { year: 2022, sector: 'Infrastructure', amount: 2100000000000 },
        { year: 2022, sector: 'Defense', amount: 5250000000000 },
        { year: 2022, sector: 'Welfare', amount: 730000000000 },
        { year: 2022, sector: 'Transport', amount: 1350000000000 },
        // 2023
        { year: 2023, sector: 'Health', amount: 920000000000 },
        { year: 2023, sector: 'Education', amount: 1120000000000 },
        { year: 2023, sector: 'Infrastructure', amount: 2350000000000 },
        { year: 2023, sector: 'Defense', amount: 5490000000000 },
        { year: 2023, sector: 'Welfare', amount: 800000000000 },
        { year: 2023, sector: 'Transport', amount: 1500000000000 },
        // 2024
        { year: 2024, sector: 'Health', amount: 1020000000000 },
        { year: 2024, sector: 'Education', amount: 1250000000000 },
        { year: 2024, sector: 'Infrastructure', amount: 2680000000000 },
        { year: 2024, sector: 'Defense', amount: 6210000000000 },
        { year: 2024, sector: 'Welfare', amount: 890000000000 },
        { year: 2024, sector: 'Transport', amount: 1780000000000 },
        // 2025
        { year: 2025, sector: 'Health', amount: 1120000000000 },
        { year: 2025, sector: 'Education', amount: 1380000000000 },
        { year: 2025, sector: 'Infrastructure', amount: 2950000000000 },
        { year: 2025, sector: 'Defense', amount: 6720000000000 },
        { year: 2025, sector: 'Welfare', amount: 960000000000 },
        { year: 2025, sector: 'Transport', amount: 1920000000000 },
    ];

    for (const b of budgetData) {
        await prisma.budget.upsert({
            where: { year_sectorId: { year: b.year, sectorId: sectors[b.sector].id } },
            update: { allocatedAmount: b.amount },
            create: { year: b.year, sectorId: sectors[b.sector].id, allocatedAmount: b.amount },
        });
    }

    console.log('✅ Seeding complete!');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });

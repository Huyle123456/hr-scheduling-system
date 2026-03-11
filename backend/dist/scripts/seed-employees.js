"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const BASE_URL = 'http://localhost:3001';
const EMPLOYEE_NAMES = [
    'Alice Johnson',
    'Bob Martinez',
    'Carol White',
    'David Brown',
    'Emma Davis',
    'Frank Wilson',
    'Grace Lee',
    'Henry Taylor',
    'Isabella Anderson',
    'Jack Thomas',
    'Karen Jackson',
    'Liam Harris',
    'Mia Thompson',
    'Noah Garcia',
    'Olivia Martinez',
    'Peter Robinson',
    'Quinn Lewis',
    'Rachel Walker',
    'Samuel Hall',
    'Tina Allen',
    'Uma Young',
    'Victor Hernandez',
    'Wendy King',
    'Xander Wright',
    'Yara Scott',
    'Zane Green',
    'Amy Adams',
    'Brian Baker',
    'Clara Nelson',
    'Daniel Carter',
    'Eleanor Mitchell',
    'Felix Perez',
    'Gina Roberts',
    'Harold Turner',
    'Iris Phillips',
    'Jason Campbell',
    'Kelly Parker',
    'Leo Evans',
    'Monica Edwards',
    'Nathan Collins',
    'Ophelia Stewart',
    'Patrick Sanchez',
    'Queen Morris',
    'Richard Rogers',
    'Sophia Reed',
    'Tyler Cook',
    'Ursula Morgan',
    'Vincent Bell',
    'Willow Murphy',
    'Xavier Bailey',
];
async function seed() {
    console.log(`Seeding ${EMPLOYEE_NAMES.length} employees...`);
    let created = 0;
    let skipped = 0;
    for (const name of EMPLOYEE_NAMES) {
        try {
            const res = await fetch(`${BASE_URL}/employees`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name }),
            });
            if (res.status === 201) {
                created++;
            }
            else if (res.status === 409) {
                skipped++;
            }
            else {
                const body = await res.json();
                console.error(`Failed for ${name}:`, body);
            }
        }
        catch (err) {
            console.error(`Network error for ${name}:`, err);
        }
    }
    console.log(`Done. Created: ${created}, Skipped (already exists): ${skipped}`);
}
seed().catch(console.error);
//# sourceMappingURL=seed-employees.js.map
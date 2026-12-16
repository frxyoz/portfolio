import type { ProfileData } from '@/types';

export const profile: ProfileData = {
    // Names and skills from /resume.pdf; codes from the supplied transcript.
    // CS 4320 (Databases) was confirmed directly by Olric.
    education: {
        institution: 'Cornell University',
        degree: 'Bachelor of Science in Computer Science',
        // Current enrollment confirmed by Olric's supplied course selection screenshot.
        coursework: [
            { code: 'CS 4230', name: 'Applied HPC and Parallel Computing', current: true },
            { code: 'CS 4410', name: 'Operating Systems', current: true },
            { code: 'CS 4820', name: 'Introduction to Analysis of Algorithms', current: true },
            { code: 'CS 5150', name: 'Software Engineering', current: true },
            { code: 'ORIE 3320', name: 'Optimization for AI', current: true },
            { code: 'CS 2110', name: 'Data Structures and OOP' },
            { code: 'CS 1998', name: 'Backend Development' },
            { code: 'CS 4320', name: 'Databases' },
            { code: 'CS 3410', name: 'Computer System Organization' },
            { code: 'CS 2800', name: 'Mathematical Foundations of Computing' },
            { code: 'CS 3110', name: 'Functional Programming (OCaml)' },
            { code: 'MATH 2940', name: 'Linear Algebra' },
        ],
    },
    skills: [
        { category: 'Languages', items: ['TypeScript', 'Python', 'Java', 'JavaScript', 'SQL', 'OCaml', 'HTML/CSS'] },
        { category: 'Frameworks & APIs', items: ['Node.js', 'Express', 'FastAPI', 'Flask', 'SQLAlchemy', 'Prisma', 'RESTful APIs', 'GraphQL'] },
        { category: 'Databases', items: ['PostgreSQL', 'MySQL', 'Redis', 'MongoDB'] },
        { category: 'Infrastructure & tools', items: ['Git', 'Linux/Unix', 'Docker', 'AWS', 'GCP', 'Kubernetes', 'Celery', 'GitHub Actions', 'Firebase', 'Supabase', 'Postman'] },
    ],
    tagline: 'Hi! I\'m Olric, a Computer Science student at Cornell. I\'m interested in fullstack development, infrastructure engineering and machine learning. I am really passionate about creating software solutions that make a difference. Most of my time goes into side projects that push me into something I haven\'t used before, and I currently build web tools for non-profits at Hack4Impact.',
    timeline: [
        {
            period: 'Incoming 2027',
            title: 'Software Development Intern',
            org: 'Amazon Web Services',
            orgUrl: 'https://aws.amazon.com/',
            photos: [],
        },
        {
            period: '2026',
            title: 'Software Engineering Intern',
            org: 'SiteFit',
            orgUrl: 'https://www.linkedin.com/in/sitefit-ai-48b2183b9',
            photos: [
                { src: '/experience/sitefit-medical-office.webp', alt: 'SiteFit medical office site plan with parking and landscaping' },
                { src: '/experience/sitefit-zoning.webp', alt: 'SiteFit site plan with zoning requirements and compliance results' },
            ],
        },
        {
            period: '2025 — present',
            title: 'Software Developer',
            org: 'Hack4Impact',
            orgUrl: 'https://www.cornellh4i.org/',
        },
        {
            period: '2025 — present',
            title: 'B.S. Computer Science',
            org: 'Cornell University',
            orgUrl: 'https://www.cs.cornell.edu/',
            photos: [],
        },
        {
            period: '2024',
            title: 'Software Engineering Intern',
            org: 'Coding Mind',
            orgUrl: 'https://codingmind.com/',
        },
    ],
    socialLinks: [
        { label: 'GitHub', href: 'https://github.com/frxyoz' },
        { label: 'LinkedIn', href: 'https://linkedin.com/in/olriczeng' },
        { label: 'Email', href: 'mailto:olriczeng@gmail.com' },
    ],
    resumeUrl: '/resume.pdf',
};

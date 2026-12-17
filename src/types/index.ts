export interface StackItem {
    name: string;
    role: string;
}

export interface Project {
    id: string;
    name: string;
    subtitle: string;
    year: string;
    desc: string;
    award: string | null;
    githubUrl: string;
    stack: StackItem[];
    mockImage?: string;
    demoVideo?: string;
    /** A deployed build anyone can open. Kept separate from `githubUrl` because
     *  a running thing and its source are two different offers, and a project
     *  can have either without the other. */
    liveUrl?: string;
    /** When set, the card navigates to this route instead of linking to GitHub. */
    href?: string;
}

export interface TimelineEntry {
    /** Preview photos; omit for three placeholders, or use an empty array to hide the preview. */
    photos?: { src: string; alt: string; caption: string; aspectRatio?: number }[];
    photoLayout?: 'portrait';
    period: string;
    title: string;
    org: string;
    orgUrl?: string;
}

export interface SocialLink {
    label: string;
    href: string;
}

export interface ProfileData {
    education: {
        institution: string;
        degree: string;
        coursework: { code: string; name: string; current?: boolean }[];
    };
    skills: { category: string; items: string[] }[];
    /** The full paragraph, shown in the Background section. */
    tagline: string;
    timeline: TimelineEntry[];
    socialLinks: SocialLink[];
    resumeUrl: string;
}

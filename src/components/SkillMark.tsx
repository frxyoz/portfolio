import Image from "next/image";

const icons: Record<string, string> = {
  TypeScript: "typescript", Python: "python", Java: "java", JavaScript: "javascript", OCaml: "ocaml",
  "Node.js": "nodejs", Express: "express", FastAPI: "fastapi", Flask: "flask", SQLAlchemy: "sqlalchemy", Prisma: "prisma", GraphQL: "graphql",
  PostgreSQL: "postgresql", MySQL: "mysql", Redis: "redis", MongoDB: "mongodb",
  Git: "git", "Linux/Unix": "linux", Docker: "docker", AWS: "aws", GCP: "gcp", Kubernetes: "kubernetes", Celery: "celery", "GitHub Actions": "githubactions", Firebase: "firebase", Supabase: "supabase", Postman: "postman",
};

/** Logos identify tools; generic SQL and REST concepts use simple pictograms. */
export default function SkillMark({ skill }: { skill: string }) {
  if (skill === "HTML/CSS") {
    return <span className="skill-mark skill-mark-pair" aria-hidden="true"><Image src="/skills/html.svg" alt="" width={16} height={20} /><Image src="/skills/css.svg" alt="" width={16} height={20} /></span>;
  }
  if (icons[skill]) {
    return <span className="skill-mark" aria-hidden="true"><Image src={`/skills/${icons[skill]}.svg`} alt="" width={22} height={22} /></span>;
  }
  return (
    <span className="skill-mark" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        {skill === "SQL" ? <><ellipse cx="12" cy="5" rx="8" ry="3" /><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" /></> : <><path d="M4 7h15l-3-3m3 3-3 3M20 17H5l3-3m-3 3 3 3" /><circle cx="3" cy="7" r="1" /><circle cx="21" cy="17" r="1" /></>}
      </svg>
    </span>
  );
}

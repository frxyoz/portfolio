import { profile } from "@/data/profile";
import SkillMark from "./SkillMark";
import "./education-skills.css";

export default function EducationSkills() {
  const { education, skills } = profile;

  return (
    <section id="education" className="credentials-section content-section" aria-label="Education and technical skills">
      <article className="credentials-chapter" aria-labelledby="education-heading">
        <h2 id="education-heading">Education<span className="heading-period">.</span></h2>
        <div className="credentials-content">
          <div className="education-summary">
            <div>
              <h3>{education.institution}</h3>
              <p>{education.degree}</p>
            </div>
          </div>
          <h3 className="credentials-label">Coursework</h3>
          <ul className="coursework-list">
            {education.coursework.map(course => (
              <li key={course.code} className={course.current ? "course-current" : undefined}>
                <span className="course-code">{course.code}</span>
                <span>{course.name}</span>
                {course.current && <span className="course-status">Taking now</span>}
              </li>
            ))}
          </ul>
        </div>
      </article>
      <article className="credentials-chapter" aria-labelledby="skills-heading">
        <h2 id="skills-heading">Technical skills<span className="heading-period">.</span></h2>
        <div className="skills-ledger credentials-content">
          {skills.map(group => (
            <div className="skills-row" key={group.category}>
              <h3 className="credentials-label">{group.category}</h3>
              <ul className="skills-list">
                {group.items.map(skill => <li key={skill}><SkillMark skill={skill} /><span>{skill}</span></li>)}
              </ul>
            </div>
          ))}
        </div>
      </article>
    </section>
  );
}

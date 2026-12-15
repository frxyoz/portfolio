import { profile } from "@/data/profile";
import SkillMark from "./SkillMark";
import "./education-skills.css";

export default function EducationSkills() {
  const { education, skills } = profile;

  return (
    <section id="education" className="credentials-section content-section" aria-label="Education and technical skills">
      <article className="credentials-chapter" aria-labelledby="education-heading">
        <h2 id="education-heading">Education</h2>
        <div className="credentials-content">
          <div className="education-summary">
            <div>
              <h3>{education.institution}</h3>
              <p>{education.degree}</p>
            </div>
            <p className="education-graduation">Expected {education.expectedGraduation}</p>
          </div>
          <h3 className="credentials-label">Coursework</h3>
          <ul className="coursework-list">
            {education.coursework.map(course => (
              <li key={course.code}><span className="course-code">{course.code}</span><span>{course.name}</span></li>
            ))}
          </ul>
        </div>
      </article>
      <article className="credentials-chapter" aria-labelledby="skills-heading">
        <h2 id="skills-heading">Technical skills</h2>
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

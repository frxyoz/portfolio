import { profile } from "@/data/profile";
import "./education-skills.css";

export default function EducationSkills() {
  const { education, skills } = profile;

  return (
    <section id="education" className="credentials-section content-section" aria-label="Education and technical skills">
      <article className="credentials-panel" aria-labelledby="education-heading">
        <h2 id="education-heading">Education<span className="heading-period">.</span></h2>
        <div className="education-summary">
          <h3>{education.institution}</h3>
          <p>{education.degree}</p>
          <p className="education-graduation">Expected {education.expectedGraduation}</p>
        </div>
        <h3 className="credentials-label">Coursework</h3>
        <ul className="credential-tags coursework-tags">
          {education.coursework.map(course => <li key={course}>{course}</li>)}
        </ul>
      </article>
      <article className="credentials-panel" aria-labelledby="skills-heading">
        <h2 id="skills-heading">Skills<span className="heading-period">.</span></h2>
        <div className="skills-groups">
          {skills.map(group => (
            <div key={group.category}>
              <h3 className="credentials-label">{group.category}</h3>
              <ul className="credential-tags">
                {group.items.map(skill => <li key={skill}>{skill}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </article>
    </section>
  );
}

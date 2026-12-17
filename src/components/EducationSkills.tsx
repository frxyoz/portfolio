"use client";

import { m } from "framer-motion";
import { useReducedMotionSafe } from "@/hooks/useReducedMotionSafe";
import { profile } from "@/data/profile";
import SkillMark from "./SkillMark";
import "./education-skills.css";

export default function EducationSkills() {
  const { education, skills } = profile;
  const reduced = useReducedMotionSafe();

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
            {education.coursework.map((course, index) => (
              <li key={course.code} className={course.current ? "course-current" : undefined}>
                <m.span className="course-paper-surface" initial={false} whileInView={reduced ? {} : { y: [0, -9, 0], rotate: [0, index % 2 ? 2 : -2, 0] }} viewport={{ once: true, amount: .7 }} transition={{ duration: .85, delay: index * .045 }}>
                <span className="course-code">{course.code}</span>
                <span>{course.name}</span>
                {course.current && <span className="course-status">Taking now</span>}
                </m.span>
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
                {group.items.map((skill, index) => <li key={skill}>
                  <m.span className="skill-orbit" initial={false} whileInView={reduced ? {} : { rotate: [0, -18, 12, 0], y: [0, -9, 2, 0] }} viewport={{ once: true }} transition={{ duration: 1, delay: index * .035 }}><SkillMark skill={skill} /></m.span>
                  <span className="skill-name">{skill}</span>
                </li>)}
              </ul>
            </div>
          ))}
        </div>
      </article>
    </section>
  );
}

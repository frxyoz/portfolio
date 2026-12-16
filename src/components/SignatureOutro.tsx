"use client";

import { useEffect, useRef, useState } from "react";
import {
    m,
    useScroll,
    useTransform,
    useMotionValueEvent,
    type MotionValue,
} from "framer-motion";
import { useReducedMotionSafe } from "@/hooks/useReducedMotionSafe";
import { signaturePath, signatureStrokes } from "@/data/signature";
import { profile } from "@/data/profile";
import "./closing-motion.css";

function SignatureStroke({
    d,
    progress,
    index,
}: {
    d: string;
    progress: MotionValue<number>;
    index: number;
}) {
    const start = [0.08, 0.14, 0.19, 0.32][index] ?? 0.08;
    const end = [0.46, 0.49, 0.51, 0.54][index] ?? 0.54;
    const pathLength = useTransform(progress, [start, end], [0, 1]);
    const opacity = useTransform(progress, [start, start + 0.015], [0, 1]);
    return (
        <m.path
            d={d}
            fill="none"
            stroke="currentColor"
            strokeWidth={5}
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ pathLength, opacity }}
        />
    );
}

function SocialMark({ name }: { name: string }) {
    if (name === "GitHub")
        return (
            <svg viewBox="0 0 24 24" aria-hidden="true">
                <path
                    fill="currentColor"
                    d="M12 .8a11.2 11.2 0 0 0-3.54 21.83c.56.1.77-.24.77-.54v-2.1c-3.13.68-3.79-1.33-3.79-1.33-.51-1.3-1.25-1.64-1.25-1.64-1.02-.7.08-.69.08-.69 1.13.08 1.73 1.16 1.73 1.16 1 1.72 2.63 1.22 3.27.94.1-.73.39-1.22.71-1.5-2.5-.29-5.12-1.25-5.12-5.57 0-1.23.44-2.23 1.16-3.02-.12-.29-.5-1.43.11-2.98 0 0 .95-.3 3.08 1.15a10.72 10.72 0 0 1 5.6 0c2.14-1.45 3.08-1.15 3.08-1.15.61 1.55.23 2.69.12 2.98.72.79 1.15 1.79 1.15 3.02 0 4.33-2.62 5.28-5.13 5.56.4.35.76 1.03.76 2.08v3.19c0 .3.2.65.77.54A11.2 11.2 0 0 0 12 .8Z"
                />
            </svg>
        );
    if (name === "LinkedIn")
        return (
            <svg viewBox="0 0 24 24" aria-hidden="true">
                <path
                    fill="currentColor"
                    d="M20.5 2h-17A1.5 1.5 0 0 0 2 3.5v17A1.5 1.5 0 0 0 3.5 22h17a1.5 1.5 0 0 0 1.5-1.5v-17A1.5 1.5 0 0 0 20.5 2ZM8 19H5V9h3ZM6.5 7.7a1.7 1.7 0 1 1 0-3.4 1.7 1.7 0 0 1 0 3.4ZM19 19h-3v-5.3c0-1.3-.5-2.1-1.5-2.1-1.2 0-1.7.9-1.7 2.1V19h-3V9h2.9v1.4c.6-1 1.5-1.7 3-1.7 2.2 0 3.3 1.4 3.3 4.2Z"
                />
            </svg>
        );
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
            <path
                d="M2 4h20v16H2Z"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
            />
            <path
                d="m2 4 10 9L22 4M2 20l7-7m13 7-7-7"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinejoin="round"
            />
        </svg>
    );
}

export default function SignatureOutro() {
    const ref = useRef<HTMLElement>(null);
    const reduced = useReducedMotionSafe();
    const [outroVisible, setOutroVisible] = useState(false);
    const [stageInView, setStageInView] = useState(false);
    useEffect(() => {
        const stage = ref.current?.querySelector(".outro-stage");
        if (!stage) return;
        const observer = new IntersectionObserver(([entry]) => {
            setStageInView(entry.isIntersecting && entry.intersectionRatio >= 0.6);
        }, { threshold: [0, 0.6] });
        observer.observe(stage);
        return () => observer.disconnect();
    }, []);
    const { scrollYProgress } = useScroll({
        target: ref,
        offset: ["start start", "end end"],
    });
    const backgroundColor = useTransform(
        scrollYProgress,
        [0.08, 0.84],
        ["#faf3df", "#c9bfdc"],
    );
    const signatureOpacity = useTransform(
        scrollYProgress,
        [0, 0.06, 0.14, 0.62, 0.84],
        [0, 0, 1, 1, 0],
    );
    const signatureY = useTransform(scrollYProgress, [0, 0.17], [50, 0]);
    const fillOpacity = useTransform(scrollYProgress, [0.54, 0.6], [0, 1]);
    const signatureScale = useTransform(scrollYProgress, [0, 0.18, 0.63, 0.83], [0.92, 1, 1, 1.045]);
    const signatureRotate = useTransform(scrollYProgress, [0.02, 0.5], [-3, 0]);
    const sceneWash = useTransform(scrollYProgress, [0, 0.28, 0.73, 1], [0, 0.32, 0.5, 0]);
    const greetingMask = useTransform(scrollYProgress, [0.77, 0.94], ["inset(0 100% 0 0)", "inset(0 0% 0 0)"]);
    const outroOpacity = useTransform(scrollYProgress, [0.8, 0.96], [0, 1]);
    const outroY = useTransform(scrollYProgress, [0.8, 0.96], [18, 0]);
    useMotionValueEvent(scrollYProgress, "change", (value) =>
        setOutroVisible(value >= 0.8),
    );
    const visible = reduced || outroVisible;

    return (
        <section
            ref={ref}
            className={`outro-section${stageInView ? " outro-in-view" : ""}`}
            id="outro"
            tabIndex={0}
            aria-label="Closing signature and links"
        >
            <m.div
                className="outro-stage"
                style={{ backgroundColor: reduced ? "#c9bfdc" : backgroundColor }}
            >
                <m.div aria-hidden="true" className="outro-paper-light" style={{ opacity: reduced ? 0 : sceneWash }} />
                <m.svg
                    className="outro-signature"
                    viewBox="0 65 842 465"
                    role="img"
                    aria-label="Olric Zeng’s signature"
                    style={{
                        opacity: reduced ? 1 : signatureOpacity,
                        y: reduced ? 0 : signatureY,
                        scale: reduced ? 1 : signatureScale,
                        rotate: reduced ? 0 : signatureRotate,
                    }}
                >
                    {reduced ? (
                        <path d={signaturePath} fill="currentColor" />
                    ) : (
                        <>
                            {signatureStrokes.map((d, index) => (
                                <SignatureStroke
                                    key={index}
                                    d={d}
                                    index={index}
                                    progress={scrollYProgress}
                                />
                            ))}
                            <m.path
                                d={signaturePath}
                                fill="currentColor"
                                style={{ opacity: fillOpacity }}
                            />
                        </>
                    )}
                </m.svg>
                <m.footer
                    className="outro-content"
                    style={{
                        opacity: reduced ? 1 : outroOpacity,
                        y: reduced ? 0 : outroY,
                    }}
                    inert={!visible}
                    aria-hidden={!visible}
                >
                    <m.h2 style={{ clipPath: reduced ? "none" : greetingMask }}>contact me if you get lost :)</m.h2>
                    <nav className="outro-socials" aria-label="Social links">
                        {profile.socialLinks.map((link) => (
                            <a
                                key={link.label}
                                href={link.href}
                                aria-label={link.label}
                                target={link.href.startsWith("mailto:") ? undefined : "_blank"}
                                rel={link.href.startsWith("mailto:") ? undefined : "noreferrer"}
                            >
                                <span className="outro-social-ink"><SocialMark name={link.label} /></span>
                            </a>
                        ))}
                    </nav>
                    <p>Olric Zeng · {new Date().getFullYear()}</p>
                </m.footer>
            </m.div>
        </section>
    );
}

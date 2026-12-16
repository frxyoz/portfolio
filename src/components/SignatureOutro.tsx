"use client";

import { useEffect, useRef, useState } from "react";
import {
    m,
    useScroll,
    useSpring,
    useTransform,
    useMotionValueEvent,
    type MotionValue,
    type MotionStyle,
} from "framer-motion";
import { useReducedMotionSafe } from "@/hooks/useReducedMotionSafe";
import { signaturePath, signatureStrokes } from "@/data/signature";
import { profile } from "@/data/profile";
import "./closing-motion.css";
import { Star } from "./Star";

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

/** Scroll, rather than a timer, sends the paper constellation through the closing frame. */
function ClosingStar({ progress, index }: { progress: MotionValue<number>; index: number }) {
    const angle = index / 20 * Math.PI * 2;
    const farX = Math.cos(angle) * (index % 3 === 0 ? 58 : 43);
    const farY = Math.sin(angle) * 46;
    const x = useTransform(progress, [0, .18, .57, .86, 1], [`${farX * 1.6}vw`, `${farX}vw`, `${farX * .84}vw`, `${farX * 1.15}vw`, `${farX}vw`]);
    const y = useTransform(progress, [0, .2, .6, 1], [`${farY * 1.6}vh`, `${farY}vh`, `${farY * .8}vh`, `${farY}vh`]);
    const rotate = useTransform(progress, [0, 1], [index * 31, index * 31 + (index % 2 ? 240 : -240)]);
    const scale = useTransform(progress, [0, .13, .56, .8, 1], [0, .8, 1, .55, .7]);
    const opacity = useTransform(progress, [0, .12, .65, 1], [0, .7, .85, .45]);
    return <m.span className={`closing-star star-${["pink", "blue", "yellow", "green"][index % 4]}`} style={{ x, y, rotate, scale, opacity, "--closing-size": `${18 + index % 4 * 13}px` } as MotionStyle}><Star /></m.span>;
}

function ClosingSocial({ progress, index, children }: { progress: MotionValue<number>; index: number; children: React.ReactNode }) {
    const start = .79 + index * .035;
    const y = useTransform(progress, [start, start + .1], [36, 0]);
    const rotate = useTransform(progress, [start, start + .1], [index % 2 ? 18 : -18, 0]);
    const opacity = useTransform(progress, [start, start + .08], [0, 1]);
    return <m.span className="outro-social-arrival" style={{ y, rotate, opacity }}>{children}</m.span>;
}

function MagneticInk({ children }: { children: React.ReactNode }) {
    const x = useSpring(0, { stiffness: 180, damping: 11, mass: .7 });
    const y = useSpring(0, { stiffness: 180, damping: 11, mass: .7 });
    const rotate = useTransform(x, [-14, 14], [-16, 16]);
    return <m.span className="outro-magnetic-ink" style={{ x, y, rotate }}
        onPointerMove={(event) => {
            if (event.pointerType !== "mouse") return;
            const box = event.currentTarget.parentElement!.getBoundingClientRect();
            x.set(Math.max(-14, Math.min(14, (event.clientX - box.left - box.width / 2) * .5)));
            y.set(Math.max(-14, Math.min(14, (event.clientY - box.top - box.height / 2) * .5)));
        }} onPointerLeave={() => { x.set(0); y.set(0); }}>
        {children}
    </m.span>;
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
    const outroY = useTransform(scrollYProgress, [0.8, 0.96], [32, 0]);
    const trailLength = useTransform(scrollYProgress, [.05, .55], [0, 1]);
    const trailOpacity = useTransform(scrollYProgress, [0, .15, .5, .78], [0, .25, .3, 0]);
    const trailRotate = useTransform(scrollYProgress, [0, 1], [-30, 40]);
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
                {!reduced && <div className="closing-constellation" aria-hidden="true">
                    {Array.from({ length: 20 }, (_, index) => <ClosingStar key={index} index={index} progress={scrollYProgress} />)}
                    <m.svg className="closing-orbit-lines" viewBox="0 0 1000 700" style={{ opacity: trailOpacity, rotate: trailRotate }}>
                        {[0, 1, 2].map(index => <m.ellipse key={index} cx="500" cy="350" rx={350 + index * 40} ry={180 + index * 28} transform={`rotate(${index * 30 - 30} 500 350)`} style={{ pathLength: trailLength }} />)}
                    </m.svg>
                </div>}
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
                        {profile.socialLinks.map((link, index) => (
                            <a
                                key={link.label}
                                href={link.href}
                                aria-label={link.label}
                                target={link.href.startsWith("mailto:") ? undefined : "_blank"}
                                rel={link.href.startsWith("mailto:") ? undefined : "noreferrer"}
                            >
                                {reduced ? <span className="outro-social-ink"><SocialMark name={link.label} /></span> : <ClosingSocial progress={scrollYProgress} index={index}><MagneticInk><span className="outro-social-ink"><SocialMark name={link.label} /></span></MagneticInk></ClosingSocial>}
                            </a>
                        ))}
                    </nav>
                    <p>Olric Zeng · {new Date().getFullYear()}</p>
                </m.footer>
            </m.div>
        </section>
    );
}

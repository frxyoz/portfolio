'use client';

import Link from 'next/link';
import './minddo/case-study.css';
import { useState, useEffect } from 'react';
import { T, FONT, MONO, PLATE, MICRO_PLATE, CONTROL, H2, H3, P, C, Note, Table, Video } from './minddo/ui';
import Pictogram from './concourse/Pictogram';
import {
    SIGNAL, ENAMEL, STEEL, STEEL_SOFT,
    SIGN_WHITE, BOARD_INK,
    EASE_OUT, TYPE, TABULAR,
} from '@/design/tokens';
import Architecture from './minddo/Architecture';
import Lifecycle from './minddo/Lifecycle';
import Pipeline from './minddo/Pipeline';
import Scaling from './minddo/Scaling';
import DataModel from './minddo/DataModel';
import SsrfGuard from './minddo/SsrfGuard';
import AwsPlan from './minddo/AwsPlan';
import {
    minddo, awsLoad, clipMetrics, artifacts, security, residualRisks,
    reliability, sizing, cost, wins, limitations, takeaways, SECTIONS,
} from '@/data/minddo';

function useActiveSection() {
    const [active, setActive] = useState(SECTIONS[0].id);
    useEffect(() => {
        let frame = 0;
        let readingOffset = 160;
        let offsets: { id: string; top: number }[] = [];
        const pick = () => {
            frame = 0;
            let current = SECTIONS[0].id;
            for (const section of offsets) {
                if (section.top <= window.scrollY + readingOffset) current = section.id;
            }
            setActive(current);
        };
        const measure = () => {
            const firstSection = document.getElementById(SECTIONS[0].id);
            readingOffset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop || '0')
                + (firstSection ? parseFloat(getComputedStyle(firstSection).scrollMarginTop || '0') : 0) + 2;
            offsets = SECTIONS.flatMap(section => {
                const element = document.getElementById(section.id);
                return element ? [{ id: section.id, top: element.getBoundingClientRect().top + window.scrollY }] : [];
            });
            pick();
        };
        const scroll = () => { if (!frame) frame = requestAnimationFrame(pick); };
        const observer = new ResizeObserver(measure);
        observer.observe(document.body);
        measure();
        document.fonts.ready.then(measure);
        window.addEventListener('scroll', scroll, { passive: true });
        window.addEventListener('resize', measure);
        return () => {
            observer.disconnect();
            cancelAnimationFrame(frame);
            window.removeEventListener('scroll', scroll);
            window.removeEventListener('resize', measure);
        };
    }, []);
    return active;
}

function Contents({ active }: { active: string }) {
    return (
        <ol className="minddo-contents-list">
            {SECTIONS.map(section => (
                <li key={section.id}>
                    <a href={`#${section.id}`} aria-current={active === section.id ? 'location' : undefined}
                        onClick={event => event.currentTarget.closest('details')?.removeAttribute('open')}>
                        {section.label}
                    </a>
                </li>
            ))}
        </ol>
    );
}

/* The recording in the scaling section shows three of the load test's numbers
   happening on screen. They are read out of the board's own data rather than
   retyped, so the two places can never disagree. */
const clip = clipMetrics
    .map(label => awsLoad.find(m => m.label === label))
    .filter((m): m is (typeof awsLoad)[number] => !!m);

export default function MinddoShowcase() {
    const active = useActiveSection();

    return (
        <div className="minddo-study">
            <header className="minddo-header">
                <nav aria-label="Case study navigation">
                    <Link href="/" className="minddo-author">Olric Zeng</Link>
                    <span className="minddo-running-title">MindDo AI</span>
                    <Link href="/#projects">All projects</Link>
                    <Link href="/#contact">Contact</Link>
                </nav>
            </header>
            <section className="minddo-introduction" aria-labelledby="minddo-title">
                <h1 id="minddo-title">{minddo.name}</h1>
                <p className="minddo-subtitle">{minddo.subtitle}</p>
                <div className="minddo-overview">
                    <p className="minddo-opening">{minddo.lede}</p>
                    <dl className="minddo-record">
                        {([
                            ['Year', minddo.year],
                            ['Role', minddo.role],
                            ['Stack', minddo.stack],
                            ['Scale', minddo.scale],
                        ] as const).map(([label, value]) => (
                            <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
                        ))}
                    </dl>
                </div>
                <p className="minddo-deployment">{minddo.deployment}</p>
            </section>
            <details className="minddo-mobile-contents">
                <summary>Contents <span>{SECTIONS.find(section => section.id === active)?.label}</span></summary>
                <nav aria-label="Contents"><Contents active={active} /></nav>
            </details>
            <div className="minddo-grid">
                <aside className="minddo-toc">
                    <nav aria-label="Contents">
                        <p>In this case study</p>
                        <Contents active={active} />
                        <a className="minddo-back-top" href="#minddo-title">Back to top</a>
                    </nav>
                </aside>
                <main id="main" className="minddo-main">
                    {/* output */}
                    <section id="output" style={{ marginBottom: 56 }}>
                        <H2 id="output-h">What it produces</H2>
                        <P>Every submission ends up as eleven files in S3 and one row in Postgres. Here is what each file is and what makes it.</P>
                        <Video title="Screen recording" src={minddo.demoVideo} />
                        <Table
                            head={['Artifact', 'Produced by', 'Detail']}
                            widths={['26%', '18%', '56%']}
                            rows={artifacts.map(a => [
                                <code key={a.file} style={{ fontFamily: MONO, fontSize: TYPE.META }}>{a.file}</code>,
                                <span key="b" style={{ fontSize: TYPE.META, color: T.muted }}>{a.by}</span>,
                                a.detail,
                            ])}
                        />
                        <Note label="The AI layer">
                            All fourteen fields come back from a single Claude call, with the English and the Mandarin
                            generated together in the same response. Doing it that way means the second language only
                            costs me output tokens instead of an entire second round trip.
                        </Note>
                    </section>

                    {/* architecture */}
                    <section id="architecture" style={{ marginBottom: 56 }}>
                        <H2 id="architecture-h">System architecture</H2>
                        <P>
                            The API does almost nothing. It validates the payload, pushes a task onto the queue and
                            answers. The worker carries the cost: two Chromium launches and two x264 encodes per job.
                            The two get busy for unrelated reasons, so they ship as separate deployments. The API scales
                            on request rate, the worker on queue depth.
                        </P>
                        <Architecture />

                        <H3>API surface</H3>
                        <Table
                            head={['Route', 'Guard', 'Notes']}
                            widths={['30%', '26%', '44%']}
                            rows={[
                                [<code key="1" style={{ fontFamily: MONO, fontSize: TYPE.META }}>POST /generate</code>, 'rate limit 5/IP/hr', 'Returns 202 in about 5 ms with a submission_id'],
                                [<code key="2" style={{ fontFamily: MONO, fontSize: TYPE.META }}>POST /generate/sync</code>, 'rate limit 2/IP/hr', 'Runs the pipeline in process; debug path only, capped harder because concurrent calls starve the event loop the probes answer on'],
                                [<code key="3" style={{ fontFamily: MONO, fontSize: TYPE.META }}>GET /showcases/{'{id}'}/{'{file}'}</code>, 'id charset, filename allowlist, path containment', 'Local disk first, then S3'],
                                [<code key="4" style={{ fontFamily: MONO, fontSize: TYPE.META }}>DELETE /api/admin/showcases/{'{id}'}</code>, 'ADMIN_API_TOKEN', 'Soft delete, sets is_public=false'],
                                [<code key="5" style={{ fontFamily: MONO, fontSize: TYPE.META }}>GET /health/live</code>, 'none', 'Liveness: process only, touches no dependency'],
                                [<code key="6" style={{ fontFamily: MONO, fontSize: TYPE.META }}>GET /health</code>, 'none', 'Readiness: 503 when the Celery broker is unreachable'],
                                [<code key="7" style={{ fontFamily: MONO, fontSize: TYPE.META }}>GET /</code>, 'file allowlist', 'index.html, *.jsx, /assets, nothing else'],
                            ]}
                        />
                    </section>

                    {/* lifecycle */}
                    <section id="lifecycle" style={{ marginBottom: 56 }}>
                        <H2 id="lifecycle-h">Request lifecycle</H2>
                        <P>Two of the details in this diagram started out as bugs. The ack is held until the job actually finishes, and the asset read falls through to S3 when the file is not on local disk.</P>
                        <Lifecycle />
                    </section>

                    {/* pipeline */}
                    <section id="pipeline" style={{ marginBottom: 56 }}>
                        <H2 id="pipeline-h">The generation pipeline</H2>
                        <P>The seven steps run one after another, but they do not all genuinely depend on each other. Three of them share no data with any other step, and running them in dependency order instead would save about 25 s a job.</P>
                        <Pipeline />
                    </section>

                    {/* scaling */}
                    <section id="scaling" style={{ marginBottom: 56 }}>
                        <H2 id="scaling-h">Autoscaling control loop</H2>
                        <Scaling />

                        <H3>The loop, running</H3>
                        <P style={{ marginBottom: 10 }}>
                            The diagram above is the control law; this is the control law happening. Twenty jobs
                            submitted at once against k3s on a single t3.large: the queue fills, KEDA walks the
                            deployment from one worker to four, and the cluster drains itself back down once there
                            is nothing left to pull.
                        </P>
                        {/* Recording and figures side by side on a wide screen,
                            because each is the other's evidence: the numbers say
                            what happened, the clip shows it happening. */}
                        <div className="minddo-bleed minddo-clip">
                            <Video
                                title="20-job load test on AWS"
                                src={minddo.scalingVideo}
                                bleed={false}
                                style={{ margin: 0, minWidth: 0 }}
                            />
                            <aside className="minddo-recorded-results" aria-label="What the recording shows">
                                <h3>Measured on AWS</h3>
                                <dl>{clip.map(metric => <div key={metric.label}><dt>{metric.label}</dt><dd><strong>{metric.value}</strong><p>{metric.note}</p></dd></div>)}</dl>
                            </aside>
                        </div>

                        <H3>Sizing the ceiling, three times</H3>
                        <P>
                            Everything below came out of running this on a real node rather than a laptop. All four
                            rows are the same mistake: the scheduler admits pods based on what they
                            <em> request</em>, and the kernel kills them based on what they <em>use</em>. Six pods
                            fit under the first rule and got OOM killed under the second.
                        </P>
                        <Table
                            head={['What changed', 'From', 'To', 'Why']}
                            widths={['18%', '13%', '15%', '54%']}
                            rows={sizing.map(r => [
                                r.change,
                                <code key="f" style={{ fontFamily: MONO, fontSize: TYPE.META, color: T.muted }}>{r.from}</code>,
                                <code key="t" style={{ fontFamily: MONO, fontSize: TYPE.META, color: T.accent }}>{r.to}</code>,
                                r.why,
                            ])}
                        />
                    </section>

                    {/* data */}
                    <section id="data" style={{ marginBottom: 56 }}>
                        <H2 id="data-h">Data model and storage split</H2>
                        <P>
                            Anything large enough to be a file goes to S3, everything else lives in Postgres, and the
                            worker only uses its local disk as scratch space while a job is running. Who can read what
                            is decided by row-level security in the database rather than by checks in my route
                            handlers, so a mistake in the application cannot hand somebody else&apos;s data out.
                        </P>
                        <DataModel />
                    </section>

                    {/* security */}
                    <section id="security" style={{ marginBottom: 56 }}>
                        <H2 id="security-h">Security engineering</H2>
                        <P>
                            I went back through the codebase four separate times looking for holes, and found one on
                            every pass. The worst is traced in the diagram below, and it falls directly out of what the
                            product is for: somebody hands me a URL, I open it in a real browser, and then I publish
                            whatever came back.
                        </P>
                        <SsrfGuard />

                        <H3>Every finding</H3>
                        <div className="minddo-findings">
                            {security.map(finding => (
                                <article key={finding.title} className="minddo-finding">
                                    <div className="minddo-finding-title"><h4>{finding.title}</h4><code>{finding.commit}</code></div>
                                    <dl><div><dt>The hole</dt><dd>{finding.problem}</dd></div><div><dt>The fix</dt><dd>{finding.fix}</dd></div></dl>
                                </article>
                            ))}
                        </div>

                        <Note label="The pattern">
                            Both of the serious ones were controls I was certain I had already written. The admin
                            route did check something; it checked whether a service key was configured, not who was
                            calling. Reading my own code back slowly, line by line, was the only thing that caught
                            the gap between the check I remembered writing and the one that was there.
                        </Note>

                        <H3>What is still wrong with it</H3>
                        <Table
                            head={['Risk', 'Status']}
                            widths={['28%', '72%']}
                            rows={residualRisks.map(r => [r.risk, r.status])}
                        />
                    </section>

                    {/* reliability */}
                    <section id="reliability" style={{ marginBottom: 56 }}>
                        <H2 id="reliability-h">Reliability engineering</H2>
                        <P>None of these were added as a precaution. Each one went in after something specific broke in a way I had to go and debug.</P>
                        <Table
                            head={['Control', 'Value', 'Failure it prevents']}
                            widths={['24%', '20%', '56%']}
                            rows={reliability.map(r => [
                                <code key={r.control} style={{ fontFamily: MONO, fontSize: TYPE.META }}>{r.control}</code>,
                                <span key="v" style={{ fontFamily: MONO, fontSize: TYPE.META, color: T.accent }}>{r.value}</span>,
                                r.prevents,
                            ])}
                        />
                        <Note label="Hardest bug debugged">
                            KEDA started crash looping trying to bind :6443, which is the port the k3s API server
                            already owns. It took me an embarrassingly long time to connect that back to a
                            <C>hostNetwork: true</C> I had added earlier for something unrelated, which had dropped the
                            pod into the node&apos;s network namespace and handed it every port conflict the node had.
                            These days, if something breaks immediately after I fix something else, I go and look at
                            the fix first.
                        </Note>
                    </section>

                    {/* performance */}
                    <section id="performance" style={{ marginBottom: 56 }}>
                        <H2 id="performance-h">Performance and cost</H2>
                        <P>
                            Two sets of numbers here, and they disagree. The baseline comes off docker compose with
                            one job running alone: 102.7 s, mostly two Chromium cold starts, a demo recording that runs
                            in real time, one call to Claude, two TTS round trips and two x264 encodes. The second set
                            comes off the AWS cluster with twenty jobs landing at once.
                        </P>

                        <H3>Twenty jobs at once, k3s on one t3.large</H3>
                        <Table label="AWS load test results"
                            head={['Measurement', 'Result', 'Context']}
                            widths={['28%', '18%', '54%']}
                            rows={awsLoad.map(metric => [metric.label, metric.value, metric.note])}
                        />
                        <P>
                            The median job took two and a half times the baseline. Four pipelines, each holding a
                            Chromium and an x264 encode, do not fit in two cores. Scaling bought a queue that drains
                            four times faster, at the cost of every job getting slower. Some of that is the box I
                            picked: a t3.large is two burstable vCPUs, so four pipelines that each want a core for
                            Chromium and another for ffmpeg are contending for hardware that was never there. A
                            compute-optimised instance with more cores would move the median back down.
                        </P>

                        <Note label="Probe restarts during the run">
                            Probe timeouts restarted the API pods six or seven times during that run, and two workers
                            twice each: on a saturated node, neither <C>celery inspect ping</C> nor even
                            <C>/health/live</C> can answer inside its window. Every job still finished, because
                            <C>task_acks_late</C> puts an unacknowledged task back on the queue and the 660 s grace
                            period lets Celery finish what it is holding. Those probes are still tuned for an idle
                            node, so under load they restart healthy processes and the retry machinery covers for
                            them. Widening the windows is on the list.
                        </Note>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: 24 }}>
                            <div>
                                <H3>Cost per showcase</H3>
                                <Table
                                    head={['Component', 'Detail', 'Cost']}
                                    rows={cost.map(c => [
                                        c.component,
                                        <span key="d" style={{ fontSize: TYPE.META, color: T.muted }}>{c.detail}</span>,
                                        <code key="v" style={{ fontFamily: MONO, fontSize: TYPE.META, color: T.ink }}>{c.value}</code>,
                                    ])}
                                />
                                <P style={{ fontSize: TYPE.COPY }}>
                                    Claude is the entire per-showcase cost, so a cache hit takes it to zero. Video
                                    generation has no cache of its own yet, which is the obvious thing to do next.
                                    The whole twenty-job run cost about two cents, but that is a cache hit rate rather
                                    than an efficiency: the load generator submits the same URL twenty times, so one
                                    job paid Claude and nineteen did not. Twenty different projects would be nearer
                                    forty cents.
                                </P>
                            </div>
                            <div>
                                <H3>Speedups that would not change the output</H3>
                                <ol style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 9, margin: '14px 0 12px' }}>
                                    {wins.map((w, i) => (
                                        <li key={w} style={{ display: 'flex', gap: 13, fontFamily: FONT, fontSize: TYPE.COPY, color: T.body, lineHeight: 1.6 }}>
                                            <span style={{ ...MICRO_PLATE, color: T.accent, paddingTop: 5, ...TABULAR }}>{String(i + 1).padStart(2, '0')}</span>
                                            {w}
                                        </li>
                                    ))}
                                </ol>
                                <p style={{ fontFamily: FONT, fontSize: TYPE.BODY, color: T.ink, fontWeight: 700, ...TABULAR }}>Together those should get it under 45&nbsp;s.</p>
                            </div>
                        </div>

                    </section>

                    {/* limitations */}
                    <section id="limitations" style={{ marginBottom: 56 }}>
                        <H2 id="limitations-h">Known limitations</H2>
                        <P>These are the things I already know are wrong with it and have not got to yet.</P>
                        <Table
                            head={['Limitation', 'Consequence', 'Fix']}
                            widths={['26%', '38%', '36%']}
                            rows={limitations.map(l => [l.limitation, l.consequence, l.fix])}
                        />
                        <Note label="If I started over">
                            Three things I would do differently. I would keep state off the local disk from the
                            beginning, since it works fine under compose, falls apart under Kubernetes and cost me a
                            rewrite to undo. I would put an idempotency key in front of the queue before writing
                            anything else, because retries and deduplication both need one and I ended up wanting both.
                            And I would get auth working before making any of it public, rather than bolting it on
                            afterwards.
                        </Note>
                    </section>

                    {/* aws */}
                    <section id="aws" style={{ marginBottom: 56 }}>
                        <H2 id="aws-h">Running on AWS</H2>
                        <P>
                            This went up on 16 August 2026: k3s on a single t3.large, KEDA installed with Helm, real
                            S3 in place of MinIO, and no AWS keys anywhere in the cluster because boto3 picks up the
                            instance profile. The URL guard existed before any of it, which turned out to matter, since
                            the metadata endpoint it blocks was now a real endpoint holding real credentials. The
                            cluster came down once the load test was done, since an idle t3.large still bills by the
                            hour.
                        </P>
                        <P>
                            Three of the seven verification steps I run after a deploy are there because the
                            corresponding hole was once real: fetch <C>/.env</C> and expect a 404, submit the metadata
                            URL and expect a 422, call the admin delete unauthenticated and expect a 401.
                        </P>
                        <AwsPlan />

                        <Note label="The faster path, and what it costs">
                            The build script cross-compiles on my laptop and streams the image over ssh into the
                            node&apos;s containerd, which is the right shape when the node is a black box. I did not
                            use it. Emulating linux/amd64 on Apple Silicon puts <C>playwright install chromium</C> at
                            thirty to forty-five minutes, so I rsynced the tree up and built natively on the box
                            instead: 7 min 46 s, and nothing crossed the internet but source. The bill for that is
                            real. Docker now lives on the node, there is a second copy of the tree to keep in sync,
                            the image exists twice on the same 30 GB disk, and rsync ships whatever is on disk rather
                            than whatever is in git, so it delivered the gitignored <C>k8s/secret.yaml</C> and
                            <C>COPY . .</C> baked it into the image. A <C>.dockerignore</C> covers that now.
                        </Note>
                    </section>

                </main>
            </div>

            {/* Conclusions and onward links. */}
            <section className="minddo-takeaways" style={{ background: SIGN_WHITE, color: BOARD_INK }}>
                <div style={{
                    maxWidth: 1000, margin: '0 auto',
                    padding: 'clamp(40px, 6vw, 72px) clamp(18px, 4vw, 44px) clamp(44px, 6vw, 76px)',
                }}>
                    <h2 style={{
                        fontFamily: FONT, fontSize: 'clamp(1.9rem, 3.4vw, 2.5rem)', fontWeight: 800,
                        fontStretch: '104%', letterSpacing: '-0.025em', lineHeight: 1,
                        color: BOARD_INK, margin: 0,
                    }}>
                        What I got out of building it
                    </h2>


                    <div style={{
                        display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
                        gap: '28px 34px', marginTop: 34,
                    }}>
                        {takeaways.map(t => (
                            <div key={t.title}>
                                <div style={{ ...PLATE, color: ENAMEL, marginBottom: 11 }}>{t.title}</div>
                                <p style={{
                                    fontFamily: FONT, fontSize: TYPE.COPY, color: BOARD_INK,
                                    lineHeight: 1.65, maxWidth: '40ch', margin: 0,
                                }}>
                                    {t.body}
                                </p>
                            </div>
                        ))}
                    </div>

                    <div style={{
                        display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 44,
                        paddingTop: 34, borderTop: `1px solid ${STEEL_SOFT}66`,
                    }}>
                        {([
                            ['/#projects', 'All projects', 'arrow-left', true, false],
                            ['/#contact', 'Get in touch', 'arrow-right', false, true],
                        ] as const).map(([href, label, arrow, leading, primary]) => (
                            <Link
                                key={href}
                                href={href}
                                style={{
                                    display: 'inline-flex', alignItems: 'center', gap: 11,
                                    minHeight: 50, padding: '0 22px',
                                    ...CONTROL,
                                    background: primary ? SIGNAL : 'transparent',
                                    color: STEEL,
                                    border: `2px solid ${primary ? SIGNAL : STEEL_SOFT}`,
                                    transition: `background .18s ${EASE_OUT}, color .18s ${EASE_OUT}, border-color .18s ${EASE_OUT}`,
                                }}
                                onMouseEnter={e => {
                                    e.currentTarget.style.background = SIGN_WHITE;
                                    e.currentTarget.style.borderColor = SIGN_WHITE;
                                    e.currentTarget.style.color = STEEL;
                                }}
                                onMouseLeave={e => {
                                    e.currentTarget.style.background = primary ? SIGNAL : 'transparent';
                                    e.currentTarget.style.borderColor = primary ? SIGNAL : STEEL_SOFT;
                                    e.currentTarget.style.color = STEEL;
                                }}
                            >
                                {leading && <Pictogram name={arrow} size={13} />}
                                {label}
                                {!leading && <Pictogram name={arrow} size={13} />}
                            </Link>
                        ))}
                    </div>
                </div>
            </section>


        </div>
    );
}

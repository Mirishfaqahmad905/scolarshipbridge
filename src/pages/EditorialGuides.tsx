import React from 'react';
import { Link, useParams } from 'react-router-dom';

type Guide = { slug: string; title: string; excerpt: string; minutes: number; sections: { heading: string; paragraphs: string[] }[] };

// Original editorial guides written for ScholarBridge by Mir Ishfaq Ahmad.
// They explain general application practice and do not copy official calls.
export const GUIDES: Guide[] = [
  {
    slug: 'how-to-check-a-scholarship-is-real',
    title: 'How to Check Whether a Scholarship Is Real Before You Apply',
    excerpt: 'A practical verification routine students can use in ten minutes: find the primary source, read the domain, test the deadline, and spot agent scams.',
    minutes: 7,
    sections: [
      { heading: 'Start from the awarding institution, not from a post', paragraphs: [
        'Every genuine scholarship has an owner: a government ministry, a university, a foundation, or an international organisation. That owner publishes the call on a website it controls. A Facebook post, a forwarded WhatsApp message, or a blog summary is only a lead. Before you spend an evening filling in forms, search for the program name together with the name of the institution that supposedly funds it, and open the result that sits on that institution domain.',
        'Pay attention to the domain itself. Government and university addresses usually end in a recognisable pattern such as .gov, .edu, or a country academic suffix. A look-alike domain that adds words like free, apply-now, or official-portal to a famous program name is a warning sign, even when the page copies real logos. Logos are easy to steal; a domain history is not.',
      ]},
      { heading: 'Test the deadline and the eligibility rules', paragraphs: [
        'Real calls state a closing date, a time zone, the degree levels covered, and who may apply by nationality or residency. If a listing promises every degree level, every country, no language requirement, and no documents, it is describing a product that does not exist. Funders limit eligibility because their budgets are limited.',
        'Compare the deadline on the summary you found with the deadline on the official page. Scholarship cycles move every year, and copied listings often keep last year date. If the official page shows the call is closed, treat the opportunity as closed even if an aggregator still calls it open. Planning around a dead deadline costs you the chance to prepare for a live one.',
      ]},
      { heading: 'Follow the money carefully', paragraphs: [
        'A scholarship may be fully funded, partly funded, or tuition-only, and those phrases must match a benefits list. Look for what is actually paid: tuition, a monthly stipend, accommodation, travel, insurance, and research costs. If the benefits are described only with adjectives such as generous or huge, and never with items or amounts, you cannot budget from that page.',
        'Never pay an unofficial person who guarantees selection. Some universities charge a published application fee on their own portal, and some governments require paid document attestation, but those payments go to institutions with receipts. A personal bank account, a gift card, or a crypto wallet is not an application channel.',
      ]},
      { heading: 'A ten-minute verification routine', paragraphs: [
        'First, identify the funder and open its official call. Second, confirm the deadline, eligible nationalities, and degree level on that page. Third, open the application portal link from the official page rather than from a summary. Fourth, list the required documents and check whether you can obtain them honestly before the deadline. Fifth, save the official page address and the date you checked it, so you can re-check before submitting.',
        'At ScholarBridge we link listings to official portals and remove expired or aggregator-only entries from the public directory, but no directory can replace the primary source. Use our summaries to discover opportunities, then make your final decisions from the funder own words.',
      ]},
    ],
  },
  {
    slug: 'statement-of-purpose-structure-that-works',
    title: 'A Statement of Purpose Structure That Actually Works',
    excerpt: 'How to organise a scholarship statement around a clear goal, evidence from your past, fit with the program, and a credible plan after graduation.',
    minutes: 8,
    sections: [
      { heading: 'Begin with a destination, not a biography', paragraphs: [
        'Selection committees read hundreds of statements that begin with a childhood dream and reach the proposed degree only in the final paragraph. Reverse that order. In the first five lines, state the problem you want to work on, the degree you are applying for, and why that training is the next logical step. A reader should know your destination before learning your history.',
        'A useful opening is specific. Instead of saying you are passionate about technology, name the gap you have seen: for example, clinics in your district keeping paper records that cannot be searched during emergencies. Specific problems make the rest of the statement feel necessary rather than decorative.',
      ]},
      { heading: 'Use evidence, not adjectives', paragraphs: [
        'Committees cannot award marks for claims such as hardworking, brilliant, or leadership-oriented unless you show the work behind them. Replace each adjective with a short piece of evidence: a project you built, a class you taught, a dataset you cleaned, a competition result, or a responsibility you carried when something went wrong.',
        'Keep the evidence close to the proposed field. A final-year project, an internship task, or a volunteer role matters when you explain what you did, what you learned, and what question it left unanswered. That unanswered question becomes the bridge to the master or doctoral program you are applying to.',
      ]},
      { heading: 'Show fit with this program, in this place', paragraphs: [
        'Generic praise for a famous university persuades nobody, because it could be pasted into any application. Name the courses, laboratories, research groups, or methods that match your goal, and explain how you would use them. If a supervisor work connects to your project, mention the connection respectfully and briefly; do not claim a collaboration that has not been agreed.',
        'Fit also includes practical readiness. If the program is taught in a language you are still learning, say how you are preparing. If it requires programming, statistics, or laboratory skills, point to where you have already practised them. Honest preparation reads as maturity.',
      ]},
      { heading: 'End with a plan the funder can believe', paragraphs: [
        'Many scholarships exist to build capacity in the student home country or region. Close by explaining what you will do with the training in the first two years after graduation, and which institutions or communities that work would serve. Avoid promising to solve a national problem alone; describe a realistic first role and how it grows.',
        'Finally, edit for honesty. Remove any sentence you could not defend in an interview, any borrowed phrase that does not sound like you, and any achievement you cannot document. A shorter statement that is true will always beat a longer one that collapses under questioning.',
      ]},
    ],
  },
  {
    slug: 'fully-funded-vs-partial-scholarship-budget',
    title: 'Fully Funded vs Partial Scholarships: How to Budget the Real Cost',
    excerpt: 'Tuition is only one line in the budget. Learn how to compare stipends, housing, insurance, travel, and visa costs before accepting an offer.',
    minutes: 7,
    sections: [
      { heading: 'Read the benefits list line by line', paragraphs: [
        'Fully funded is a marketing phrase until you see the items underneath it. One award may cover tuition, housing, a monthly stipend, insurance, and return flights. Another may cover tuition and a small grant, leaving rent in an expensive city to you. Write every benefit into a table with the amount, how often it is paid, and any conditions attached.',
        'Pay special attention to timing. A stipend paid monthly in arrears still leaves you needing money for a housing deposit, first month rent, bedding, and local transport when you arrive. Ask when the first payment is made and whether an arrival allowance exists.',
      ]},
      { heading: 'Price the city, not just the university', paragraphs: [
        'Two offers with the same stipend can have completely different value in different cities. Estimate rent for the type of housing students actually use, monthly food and transport, phone and internet, and compulsory university charges that tuition does not include. Use the university own cost-of-living page first, then sanity-check it against student housing listings.',
        'Insurance deserves its own line. Some funders include comprehensive health cover; others require you to buy a policy that meets visa rules. A cheap policy that excludes the treatment you need is not a saving, and an unpaid medical bill can end a degree faster than a failed exam.',
      ]},
      { heading: 'Count one-time and family costs', paragraphs: [
        'Before departure you may pay for passport renewal, document attestation, translations, language tests, visa fees, medical examinations, and flights. If a spouse or children will join you, check whether the award covers dependants or whether you must prove additional funds for their visas. Many students discover this requirement after accepting an offer.',
        'Also check the rules on part-time work. Some visas allow limited hours, some scholarships forbid employment, and some programs are too intensive for a job to be realistic. Never build a budget that only works if you find work immediately in a new country.',
      ]},
      { heading: 'Compare offers with a single monthly number', paragraphs: [
        'Reduce each offer to two figures: the total you must find before departure, and the monthly gap between your stipend and realistic living costs. A partial scholarship in a low-cost city with family support may be safer than a famous award that leaves a monthly deficit you cannot cover.',
        'Keep a contingency of at least one month of living costs if you possibly can, and keep copies of the award terms that state what happens if tuition rises or the stipend is delayed. Choosing with a spreadsheet is less romantic than choosing by ranking, but it is how students finish degrees without debt or distress.',
      ]},
    ],
  },
];

const byline = 'By Mir Ishfaq Ahmad, Editor, ScholarBridge · December 26, 2026 · Original editorial guide';

export const EditorialGuidesPage: React.FC = () => (
  <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
    <h1 className="text-3xl font-black text-slate-900">Scholarship Application Guides</h1>
    <p className="text-slate-600">Original guides written for ScholarBridge to help students verify opportunities, write stronger statements, and budget honestly. Always confirm program rules on the official portal.</p>
    <div className="grid gap-5 md:grid-cols-3">
      {GUIDES.map((g) => (
        <article key={g.slug} className="rounded-3xl border border-slate-200 bg-white p-6 space-y-3 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wide text-emerald-700">{g.minutes} min read</p>
          <h2 className="text-lg font-bold text-slate-900"><Link className="hover:underline" to={`/editorial-guides/${g.slug}`}>{g.title}</Link></h2>
          <p className="text-sm leading-relaxed text-slate-600">{g.excerpt}</p>
          <Link className="text-sm font-bold text-emerald-700 hover:underline" to={`/editorial-guides/${g.slug}`}>Read guide</Link>
        </article>
      ))}
    </div>
  </main>
);

export const EditorialGuidePage: React.FC = () => {
  const { slug } = useParams();
  const guide = GUIDES.find((g) => g.slug === slug);
  if (!guide) return <main className="max-w-3xl mx-auto px-4 py-16"><h1 className="text-2xl font-black">Guide not found</h1><p className="mt-3"><Link className="underline" to="/editorial-guides">Browse all guides</Link></p></main>;
  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <nav className="text-xs text-slate-500 mb-4"><Link to="/">Home</Link> / <Link to="/editorial-guides">Guides</Link> / {guide.title}</nav>
      <article className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-10 space-y-5 shadow-sm">
        <h1 className="text-3xl font-black leading-tight text-slate-900">{guide.title}</h1>
        <p className="text-sm text-slate-500">{byline} · {guide.minutes} min read</p>
        <p className="text-base leading-relaxed text-slate-700">{guide.excerpt}</p>
        {guide.sections.map((s) => (
          <section key={s.heading} className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900 pt-2">{s.heading}</h2>
            {s.paragraphs.map((p, i) => <p key={i} className="leading-relaxed text-slate-700">{p}</p>)}
          </section>
        ))}
        <hr />
        <p className="text-sm text-slate-600">More original guides: {GUIDES.filter((g) => g.slug !== guide.slug).map((g) => <span key={g.slug}><Link className="underline" to={`/editorial-guides/${g.slug}`}>{g.title}</Link>{' · '}</span>)}</p>
      </article>
    </main>
  );
};

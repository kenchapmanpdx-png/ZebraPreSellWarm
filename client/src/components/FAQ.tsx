/* client/src/components/FAQ.tsx */
import { Link } from 'wouter';

import { Vine } from '@/pages/Keepsakes';
import { Plus } from 'lucide-react';

export default function FAQ() {
  const faqs = [
    {
      question: 'What makes ZebraThrive actually different?',
      answer:
        "Most supplements for our community either add collagen or hide doses inside proprietary blends. ZebraThrive discloses every ingredient's form and dose, lists every excipient we have confirmed, and leaves out the excipients our community most often avoids. Each ingredient page states the evidence level, including when the research is only from lab studies. For collagen, we include vitamin C, which supports normal collagen formation.",
    },
    {
      question: 'How should I start taking these if my system is reactive?',
      answer:
        "We know our community is highly sensitive, so we designed these for a gradual start. You don't have to start with all three capsules on day one; you can start with a single capsule to give your body a real chance to adjust. With our powder, you can even start with a tiny sprinkle. Take each serving with a light meal or snack and a full glass of fluid, take your first serving seated, and keep your usual salt and fluid plan: the powder's sodium (about 130 mg a day) does not replace it. Starting low and going slow lets you see how your body responds to each step.",
    },
    {
      question: 'Do you use branded ingredients or generic forms?',
      answer:
        'Mostly generic. Most of the formula uses generic forms, checked against written specifications by our cGMP manufacturer, because for most ingredients the right form and dose matter more than the brand name. We do use one branded ingredient: Quercefit (quercetin phytosome), because plain quercetin is poorly absorbed and this phytosome form has its own human absorption study. Everywhere else, we specify the chemical form (for example magnesium bisglycinate, methylcobalamin B12, sodium ascorbate), and each lot is released against a Certificate of Analysis.',
    },
    {
      question: 'How do I know these ingredients actually do anything?',
      answer:
        'Where human studies exist, we use them to set the dose. Where the evidence is mainly from lab research, we say so on the ingredient page. For each ingredient, we compare the blood levels reached in human studies with the levels used in lab research, and we say on the ingredient page when they do not match.',
    },
    {
      question: 'Is this a permanent fix for my connective tissue?',
      answer:
        "No. Nothing changes your genes, and this is not a treatment for any condition. Our goal is to support your body's normal collagen formation, with vitamin C as a cofactor. It's about a steadier daily foundation, not a miracle cure.",
    },
    {
      question: 'Can I take this with my POTS or MCAS medications?',
      answer:
        "We checked every ingredient against seven medications common in POTS and MCAS: metoprolol, propranolol, ivabradine, fludrocortisone, midodrine, hydroxyzine, and famotidine. For most pairs there is no human data at all, which means unknown, not safe. Where there is a signal, it is listed on that ingredient's page. The strongest signal: vitamin C lowered propranolol blood levels in a small study. Taurine, quercetin, grape seed and chlorogenic acid can each lower blood pressure slightly, so together they may add to the effects of beta-blockers, ivabradine, clonidine or guanfacine, or work against midodrine, fludrocortisone or droxidopa. If you take any of these, talk to your healthcare provider first, and in the first two weeks check your standing blood pressure (if your medication raises it) or your heart rate (if it lowers it). Famotidine also reduces zinc absorption from zinc carnosine. We generally recommend a 2-hour window between your medications and supplements. For thyroid medication, keep at least 4 hours between it and this formula. For famotidine and zinc, spacing may not be enough. We provide a full ingredient breakdown that you can take directly to your doctor to make sure it fits your specific plan.",
    },
    {
      question: 'Why is it split into a Morning, Evening, and Daily Powder system?',
      answer:
        'We split the formula across the day so each dose is easier to take. The AM capsules (3 per day) carry most of the B vitamins (benfotiamine, niacinamide, P5P, R5P, methylfolate, B12), vitamin D3 and K2, copper, and manganese. The PM capsules (3 per day) carry NR, L-theanine, pantothenic acid, biotin, selenium, boron, and molybdenum. Pine bark, grape seed, and zinc carnosine are split across both. The Daily Powder (about 6.8 g a day, in an AM and a PM scoop) carries the gram-scale ingredients: magnesium, vitamin C, taurine, PEA, Quercefit, and chlorogenic acid. You can start the powder with a small sprinkle and increase gradually.',
    },
    {
      question: 'Does this contain common triggers like gluten or dairy?',
      answer:
        'We formulate without gelatin, magnesium stearate, titanium dioxide, added carrageenan and artificial dyes. We are still confirming with suppliers that no carrier contains dairy, soy-derived tocopherols or citric acid, and that the capsule shells contain no carrageenan. The capsules are plant-based HPMC rather than bovine gelatin, which can carry alpha-gal. The flow agents are rice hull concentrate and L-leucine. A few ingredients arrive on carriers, and we list them on our Promise page, including maltodextrin with the vitamin D3, the quercetin phytosome and the molybdenum, whose sources we are confirming. A few carrier details, such as the selenium premix, are still being confirmed with suppliers. Until they are confirmed we do not claim corn-free, wheat-free or gluten-free.',
    },
  ];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: { '@type': 'Answer', text: faq.answer },
    })),
  };

  return (
    <section id="faq" className="rt-faq">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="rt-wrap rt-pair">
        <div>
          <h2>
            Common <em>questions.</em>
          </h2>
          <p>Need something to share with your clinician?</p>
          <Link href="/contact" className="rt-link">
            Request ingredient data
          </Link>
          <Vine />
        </div>
        <div className="rt-answers">
          {faqs.map(({ question, answer }, index) => (
            <details key={question}>
              <summary>
                <span aria-hidden="true">{String(index + 1).padStart(2,'0')}</span>
                {question}
                <Plus aria-hidden="true" />
              </summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/* client/src/components/BrandByNumbers.tsx
 *
 * Four disclosed facts as a ruled ledger. Static on purpose: these are trust
 * figures, so no count-up (Playbook D29) and no big-number stat-band layout
 * (§20.0 #4). Real values render in the prerendered HTML.
 */

const stats = [
  {
    target: 26,
    suffix: '',
    label: 'Active ingredients',
    blurb: 'Each one has a stated reason, form and dose, with the evidence level on its ingredient page. None included for marketing.',
  },
  {
    target: 100,
    suffix: '%',
    label: 'Lots checked before production',
    blurb: 'Every ingredient lot will be checked against its Certificate of Analysis before production.',
  },
  {
    target: 11,
    suffix: ' areas',
    label: 'Research areas',
    blurb: 'From collagen formation to the gut lining, each labeled by evidence level. Where the research is lab-only, we say so.',
  },
  {
    target: 0,
    suffix: '',
    label: 'Proprietary blends',
    blurb: 'Every ingredient and dose is disclosed. Every excipient and carrier we have confirmed is listed, and we name the ones still being confirmed.',
  },
];

export default function BrandByNumbers() {
  return (
    <section id="by-the-numbers" aria-labelledby="numbers-heading" className="bg-[#F2F0EA] px-5 md:px-8 py-24 md:py-32">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-12 md:gap-16">
        <div className="md:col-span-5">
          <h2 id="numbers-heading" className="zt-h2 font-serif font-bold text-[#3D3733]">
            Built on stated evidence, lot checks and{' '}
            <span className="text-[#B36B4D] italic font-normal">disclosed excipients</span>.
          </h2>
          <p className="mt-6 max-w-[30rem] text-lg leading-relaxed text-[#5D5752]">
            Every line in the formula has to earn its place. Here is what that looks like in numbers.
          </p>
        </div>

        <ul className="md:col-span-7 border-t border-[color:var(--zt-line-2)]">
          {stats.map((s) => (
            <li key={s.label} className="grid grid-cols-[6.5rem_1fr] sm:grid-cols-[9rem_1fr] gap-x-6 border-b border-[color:var(--zt-line-2)] py-7">
              <p className="font-serif font-bold leading-none tracking-[-0.03em] text-[#3D3733] text-[2.75rem] sm:text-[3.5rem]">
                {s.target}
                {s.suffix && <span className="text-[#8F5238] italic font-medium text-[0.5em] tracking-normal">{s.suffix}</span>}
              </p>
              <div>
                <h3 className="font-sans text-base font-bold tracking-normal text-[#3D3733]">{s.label}</h3>
                <p className="mt-1.5 max-w-[34rem] text-base leading-relaxed text-[#5D5752]">{s.blurb}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

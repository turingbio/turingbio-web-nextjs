import { Fragment, type ReactNode } from 'react';
import Image from 'next/image';
import { getCopy, siteLabels, type Locale } from './site-copy';
import Header from './header';
import CompanySections, { SiteFooter } from './company-sections';
import SignalField from './signal-field';
import CrmGlowSync from './crm-glow-sync';
import Entrance from './entrance';
import Reveal from './reveal';
import SignalAspect from './signal-aspect';
import styles from './site.module.css';

const credentialLabels = ['GROUP', 'VENTURE', 'AI PATENT', 'CERTIFICATION', 'GLOBAL R&D'];
const governanceLabels = ['DATA PRIVACY', 'LEAST PRIVILEGE', 'HUMAN-IN-THE-LOOP', 'AUDIT TRAIL'];
const pharmaResearch = {
  ko: { name: '파마리서치', width: 4000, height: 729 },
  en: { name: 'PharmaResearch', width: 4000, height: 420 },
};

// dividerClassName: a separate element between items, so it does not rise with the next item's reveal.
function Pairs({ entries, labels, reveal, dividerClassName, firstTitle }: {
  entries: string[]; labels?: string[]; reveal?: boolean; dividerClassName?: string; firstTitle?: ReactNode;
}) {
  return entries.filter((_, index) => index % 2 === 0).map((title, index) => (
    <Fragment key={title}>
      {dividerClassName && index > 0 && <i className={dividerClassName} aria-hidden="true" />}
      <article data-reveal={reveal ? '' : undefined}>
        {labels && <p className={styles.credentialLabel}>{labels[index]}</p>}
        <h3>{index === 0 ? firstTitle ?? title : title}</h3><p>{entries[index * 2 + 1]}</p>
      </article>
    </Fragment>
  ));
}

function SectionHeading({ id, label, title, description }: {
  id: string; label: string; title: string; description: ReactNode;
}) {
  return (
    <div className={styles.sectionHeading} data-reveal="">
      <div><p className={styles.kicker}>{label}</p><h2 id={id + '-title'} tabIndex={-1}>{title}</h2></div>
      <p>{description}</p>
    </div>
  );
}

export default function Site({ locale }: { locale: Locale }) {
  const labels = siteLabels[locale];
  const read = (section: string, preserveLineBreaks = false) => getCopy(section, locale, preserveLineBreaks);
  const emphasize = (line: string) => {
    const pattern = new RegExp('(' + labels.heroEmphasis.join('|') + ')', 'g');
    return line.split(pattern).map((part, index) =>
      index % 2 === 1 ? <strong key={index}>{part}</strong> : part,
    );
  };
  const hero = read('Hero', true);
  const credentials = read('Credentials');
  const affiliate = pharmaResearch[locale];
  const crm = read('CRM', true);
  // Each line is a span so mobile can keep only the first break; the phrase gets a highlighter stroke.
  const crmDescription = crm[1].split('\n').map((line, index) => {
    const [before, after] = line.split(labels.crmHighlight);
    return (
      <Fragment key={index}>
        {index > 0 && '\n'}
        <span>{after === undefined ? line : <>{before}<mark className={styles.crmMark}>{labels.crmHighlight}</mark>{after}</>}</span>
      </Fragment>
    );
  });
  const rag = read('RAG', true);
  const governance = read('Governance', true);

  return (
    <>
      <Header locale={locale} labels={read('Header')} navigationLabel={labels.mainNav} openLabel={labels.menuOpen} closeLabel={labels.menuClose} />
      <main>
        <div className={styles.heroIntro}>
          <section className={styles.hero} aria-labelledby="hero-title">
            <div className={styles.heroCopy}>
              <h1 id="hero-title">
                <span>{emphasize(hero[0])}</span>{' '}
                <span>{emphasize(hero[1])}</span>
              </h1>
              <p>{hero[2].split('\n').map((line, index) => <Fragment key={index}>{index > 0 && '\n'}<span>{line}</span></Fragment>)}</p>
            </div>
            <div className={styles.heroBackdrop} aria-hidden="true" />
            <ul className={styles.signatures} aria-label={labels.technologies}>
              {labels.heroSignatures.map(item => <li key={item}>{item}</li>)}
            </ul>
          </section>
          <section className={styles.credentials} aria-label={labels.credentials}>
            <div className="container">
              <Pairs entries={credentials} labels={credentialLabels} reveal dividerClassName={styles.credentialDivider} firstTitle={
                <span className={styles.affiliateTitle}>
                  <Image
                    src={`/images/PharmaResearch-CI/PharmaResearch-CI-${locale}.png`}
                    alt={affiliate.name}
                    width={affiliate.width}
                    height={affiliate.height}
                    sizes={locale === 'ko' ? '121px' : '176px'}
                    loading="eager"
                  />
                  {' '}{credentials[0].replace(affiliate.name, '').trimStart()}
                </span>
              } />
            </div>
          </section>
        </div>
        <section id="crm" className={styles.crm} aria-labelledby="crm-title">
          <div className="container">
            <SectionHeading id="crm" label="CRM  /  CUSTOMER DATA PLATFORM" title={crm[0]} description={crmDescription} />
            <div className={styles.diagram}>
              <h3 className={styles.inputsLabel}>{crm[2]}</h3>
              <ul className={styles.inputs}>
                {[crm[7], crm[3], crm[5]].map(source => <li key={source}>{source}</li>)}
              </ul>
              <span className={styles.inputConnector} aria-hidden="true">
                <SignalField side="left" className={styles.connectorSignals} />
              </span>
              {/* Desktop: display: contents. Mobile: one card holding the label and the rows. */}
              <div className={styles.hubCard}>
                <h3 className={styles.hubLabel}>{crm[9]}</h3>
                <dl className={styles.hub}>
                  {[10, 12, 14].map(index => (
                    <div key={crm[index]}><dt>{crm[index]}</dt><dd>{crm[index + 1]}</dd></div>
                  ))}
                </dl>
              </div>
              <span className={styles.outputConnector} aria-hidden="true">
                <SignalField side="right" className={styles.connectorSignals} />
              </span>
              <h3 className={styles.outputsLabel}>{crm[16]}</h3>
              <ul className={styles.outputs}>
                {[crm[17], crm[19], crm[21]].map(use => <li key={use}>{use}</li>)}
              </ul>
              <CrmGlowSync />
            </div>
            <div className={styles.three}><Pairs entries={crm.slice(23)} reveal /></div>
          </div>
        </section>
        <section id="rag" className={styles.rag} aria-labelledby="rag-title">
          <div className="container">
            <SectionHeading id="rag" label="GENERATIVE AI  /  RAG" title={rag[0]} description={rag[1]} />
            <Entrance className={styles.ragPanel}>
              <div><p className={styles.ragPanelLabel}>KNOWLEDGE ENGINE</p><h3>{rag[2]}</h3><ul>{rag[3].split('\n').map(item => <li key={item}>{item}</li>)}</ul><p className={styles.ragPanelSequence} aria-hidden="true">{'01  →  02  →  03'}</p></div>
              <div className={styles.ragArt}><Image src="/images/rag-neural.webp" alt="" fill sizes="(max-width: 767px) 100vw, 60vw" /></div>
            </Entrance>
            <div className={`${styles.three} ${styles.stages}`}><Pairs entries={rag.slice(4)} reveal /></div>
          </div>
        </section>
        <section className={styles.governance} aria-labelledby="governance-title">
          <div className="container">
            <SectionHeading id="governance" label="AI GOVERNANCE & SECURITY" title={governance[0]} description={governance[1]} />
            <div className={styles.governanceGrid}>
              {governanceLabels.map((label, index) => (
                <article key={label} data-reveal="">
                  <div className={styles.governanceMeta} aria-hidden="true">
                    <span>{`0${index + 1}`}</span><span>{label}</span>
                  </div>
                  <h3>{governance[2 + index * 2]}</h3>
                  <p>{governance[3 + index * 2]}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
        <CompanySections locale={locale} />
      </main>
      <SiteFooter locale={locale} />
      <Reveal />
      <SignalAspect />
    </>
  );
}

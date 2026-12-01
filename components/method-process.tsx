'use client';

import { useEffect, useId, useRef, useState } from 'react';
import type { Locale } from './site-copy';
import styles from './method-process.module.css';

const labels = ['DISCOVER', 'DESIGN', 'BUILD', 'OPERATE'];
const koreanDescriptions = [
  '고객 데이터와 업무 흐름,\n시스템 현황을 파악해 AI 전환\n과제와 우선순위를 정합니다.',
  '데이터 구조와 고객 여정,\nAI 응답 정책을 설계하고\n성과 지표를 정의합니다.',
  'ERP 연동 CRM·데이터 파이프라인,\nRAG 챗봇을 구축하고 PMO로\n일정과 품질을 관리합니다.',
  '서비스 운영과 고객 지원을 맡고,\n성과 지표를 보며 캠페인과\n고객 응대를 개선합니다.',
];

export default function MethodProcess({ locale, steps }: {
  locale: Locale;
  steps: { title: string; body: string }[];
}) {
  const [selected, setSelected] = useState(0);
  const process = useRef<HTMLDivElement>(null);
  const restart = useRef<(() => void) | null>(null);
  const id = useId();

  useEffect(() => {
    const element = process.current;
    if (!element) return;
    let visible = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const schedule = () => {
      clearTimeout(timer);
      if (!visible || document.hidden) return;
      timer = setTimeout(() => {
        setSelected(index => (index + 1) % labels.length);
        schedule();
      }, 5000);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= 0.5;
      schedule();
    }, { threshold: 0.5 });
    observer.observe(element);
    document.addEventListener('visibilitychange', schedule);
    restart.current = schedule;
    return () => {
      clearTimeout(timer);
      observer.disconnect();
      document.removeEventListener('visibilitychange', schedule);
      restart.current = null;
    };
  }, []);

  const select = (index: number) => {
    setSelected(index);
    restart.current?.();
  };

  return (
    <div className={styles.process} data-locale={locale} ref={process} data-reveal="">
      <svg className={styles.route} viewBox="0 0 350 264" preserveAspectRatio="none" fill="none" aria-hidden="true">
        <path d="M55 74H295" stroke={selected > 0 ? '#6ba8af' : '#d3e2e7'} strokeWidth="1.5" />
        <path d="M295 74C348 74 348 194 295 194" stroke={selected > 1 ? '#6ba8af' : '#d3e2e7'} strokeWidth="1.5" />
        <path d="M295 194H55" stroke={selected > 2 ? '#6ba8af' : '#d3e2e7'} strokeWidth="1.5" />
        <path d="M55 194C2 194 2 74 55 74" stroke="#aecbd0" strokeDasharray="3 4" />
        {[[55, 74], [295, 74], [295, 194], [55, 194]].map(([cx, cy], index) => (
          <g key={index}>
            <circle className={styles.halo} data-active={selected === index} cx={cx} cy={cy} r="12" fill="#147b89" opacity={selected === index ? .09 : 0} />
            <circle cx={cx} cy={cy} r="3.5" fill={selected === index ? '#147b89' : '#fff'} stroke={selected === index ? '#147b89' : '#b9ced5'} strokeWidth="1.5" />
          </g>
        ))}
      </svg>
      <div role="tablist" aria-label={locale === 'ko' ? '진행 단계' : 'Process steps'}>
        {steps.map((step, index) => (
          <button key={labels[index]} className={styles.step} role="tab" id={`${id}-step-${index}`} aria-selected={selected === index} aria-controls={`${id}-description`} tabIndex={selected === index ? 0 : -1} onClick={() => select(index)} onKeyDown={event => {
            const direction = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
            if (direction === undefined && event.key !== 'Home' && event.key !== 'End') return;
            event.preventDefault();
            const next = event.key === 'Home' ? 0 : event.key === 'End' ? 3 : (index + direction! + 4) % 4;
            select(next);
            const buttons = event.currentTarget.parentElement?.querySelectorAll('button');
            buttons?.[next].focus();
          }}>
            <span className={styles.metadata}><span>0{index + 1}</span><span lang="en">{labels[index]}</span></span>
            <span className={styles.title}>{step.title}</span>
          </button>
        ))}
      </div>
      <div className={styles.description} role="tabpanel" id={`${id}-description`} aria-labelledby={`${id}-step-${selected}`} tabIndex={0}>
        {steps.map((step, index) => (
          <p key={labels[index]} data-active={selected === index} aria-hidden={selected !== index}>
            {locale === 'ko' ? koreanDescriptions[index] : step.body}
          </p>
        ))}
      </div>
    </div>
  );
}

import { JsonLd } from "./JsonLd";

export interface FAQItem {
  /** The question text */
  question: string;
  /** The answer text (plain text or HTML) */
  answer: string;
}

export interface FAQPageJsonLdProps {
  /** List of question-answer pairs */
  questions: FAQItem[];
}

/**
 * Renders FAQPage JSON-LD structured data.
 *
 * @example
 * ```tsx
 * <FAQPageJsonLd questions={[
 *   { question: "What is PLA?", answer: "PLA is a biodegradable thermoplastic..." },
 *   { question: "What temperature for PLA?", answer: "Typically 190-220 C..." },
 * ]} />
 * ```
 */
export function FAQPageJsonLd({ questions }: FAQPageJsonLdProps) {
  const data = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: questions.map((q) => ({
      "@type": "Question",
      name: q.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: q.answer,
      },
    })),
  };

  return <JsonLd data={data} />;
}

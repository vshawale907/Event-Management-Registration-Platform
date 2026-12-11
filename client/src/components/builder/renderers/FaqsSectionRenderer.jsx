import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export default function FaqsSectionRenderer({ data = {}, theme = {} }) {
  const accent = theme.primaryColor || '#4f46e5';
  const items = data.items || [];
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="mb-2 h-1 w-10 rounded-full" style={{ backgroundColor: accent }} />
      <h2 className="text-xl font-bold text-slate-900">
        {data.title || 'FAQs'}
      </h2>

      {items.length === 0 ? (
        <p className="mt-4 text-sm text-slate-500">No FAQs added yet.</p>
      ) : (
        <div className="mt-5 divide-y divide-slate-200 rounded-xl border border-slate-200">
          {items.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={idx}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  className="flex w-full items-center justify-between gap-4 px-4 py-3.5 text-left text-sm font-semibold text-slate-900 transition hover:bg-slate-50"
                >
                  <span>{faq.question || 'Question'}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 text-sm leading-relaxed text-slate-600">
                    {faq.answer || ''}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

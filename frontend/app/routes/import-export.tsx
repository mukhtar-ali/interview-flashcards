import { createFileRoute } from '@tanstack/router';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { z } from 'zod';

import { importQuestions, exportQuestions } from '../../lib/api';
import type { QuestionInput } from '../../lib/types';

const importSchema = z.array(
  z.object({
    prompt: z.string().min(1),
    answer: z.string().min(1),
    category: z.string().min(1),
    tags: z.array(z.string()).default([]),
    difficulty: z.enum(['easy', 'medium', 'hard']).default('medium'),
    known: z.boolean().optional(),
    reviewLater: z.boolean().optional(),
    score: z.number().optional()
  })
);

export const Route = createFileRoute('/import-export')({
  component: ImportExportRoute
});

function ImportExportRoute() {
  const [importValue, setImportValue] = useState('');
  const [exportValue, setExportValue] = useState('');
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);

  const handleExport = async () => {
    try {
      setIsExporting(true);
      const data = await exportQuestions();
      setExportValue(JSON.stringify(data, null, 2));
      toast.success('Export ready');
    } catch (error) {
      console.error(error);
      toast.error('Failed to export questions');
    } finally {
      setIsExporting(false);
    }
  };

  const handleImport = async () => {
    try {
      setIsImporting(true);
      const parsed = importSchema.parse(JSON.parse(importValue)) as QuestionInput[];
      await importQuestions(parsed);
      toast.success('Questions imported');
    } catch (error) {
      if (error instanceof z.ZodError) {
        toast.error('Invalid import format');
      } else if (error instanceof SyntaxError) {
        toast.error('Malformed JSON');
      } else {
        toast.error('Failed to import questions');
      }
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <div className="flex w-full flex-col gap-6 text-slate-200">
      <section className="w-full max-w-4xl rounded-lg border border-slate-800 bg-slate-900/60 p-6">
        <h1 className="text-2xl font-semibold text-slate-50">Import Questions</h1>
        <p className="mt-2 text-sm text-slate-300">
          Paste an array of questions following the export format. Existing questions will be updated based on their prompt.
        </p>
        <textarea
          rows={12}
          className="mt-4 w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-slate-100"
          placeholder='[{"prompt":"...","answer":"...","category":"..."}]'
          value={importValue}
          onChange={(event) => setImportValue(event.target.value)}
        />
        <button
          type="button"
          onClick={handleImport}
          disabled={isImporting}
          className="mt-4 rounded-md bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isImporting ? 'Importing…' : 'Import questions'}
        </button>
      </section>
      <section className="w-full max-w-4xl rounded-lg border border-slate-800 bg-slate-900/60 p-6">
        <h2 className="text-2xl font-semibold text-slate-50">Export Questions</h2>
        <p className="mt-2 text-sm text-slate-300">Generate a JSON snapshot of all stored questions.</p>
        <button
          type="button"
          onClick={handleExport}
          disabled={isExporting}
          className="mt-4 rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isExporting ? 'Preparing…' : 'Export questions'}
        </button>
        <textarea
          readOnly
          rows={12}
          className="mt-4 w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-slate-100"
          value={exportValue}
        />
      </section>
    </div>
  );
}

"use client";

import {
  updateTextTemplatesAction,
  type RentalAdminState,
} from "@/app/admin/(panel)/rental/actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import {
  TEXT_TEMPLATES,
  textTemplateValue,
  type TextTemplateDef,
} from "@/lib/admin/text-templates";
import { Check, Copy } from "lucide-react";
import { useActionState, useState } from "react";

const empty: RentalAdminState = {};

export function TextTemplatesForm({
  settings,
}: {
  settings: Record<string, string>;
}) {
  const [state, formAction, isPending] = useActionState(
    updateTextTemplatesAction,
    empty,
  );
  const [filter, setFilter] = useState("");

  const q = filter.trim().toLowerCase();
  const templates = TEXT_TEMPLATES.filter((item) => {
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.usedIn.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5">
      <label className="relative block w-full max-w-md">
        <input
          type="search"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="Vorlage suchen…"
          className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-base text-slate-900 placeholder:text-slate-400 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
        />
      </label>

      <form action={formAction} className="space-y-5">
        {templates.map((template) => (
          <TemplateCard
            key={template.id}
            template={template}
            settings={settings}
            disabled={isPending}
          />
        ))}

        {templates.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-8 text-center text-sm text-slate-500">
            Keine Vorlage für „{filter}“.
          </p>
        ) : null}

        {state.error ? (
          <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">
            {state.error}
          </p>
        ) : null}
        {state.success ? (
          <p className="rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
            {state.success}
          </p>
        ) : null}

        <div className="sticky bottom-3 z-10 flex justify-end">
          <Button type="submit" disabled={isPending}>
            {isPending ? "Speichern…" : "Textvorlagen speichern"}
          </Button>
        </div>
      </form>
    </div>
  );
}

function TemplateCard({
  template,
  settings,
  disabled,
}: {
  template: TextTemplateDef;
  settings: Record<string, string>;
  disabled: boolean;
}) {
  return (
    <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-[family-name:var(--font-syne)] text-lg font-semibold text-slate-900">
            {template.title}
          </h2>
          <p className="mt-1 text-sm text-slate-600">{template.description}</p>
          <p className="mt-1 text-xs text-slate-500">Einsatz: {template.usedIn}</p>
          {template.placeholders.length > 0 ? (
            <p className="mt-2 flex flex-wrap gap-1.5 text-xs text-slate-600">
              {template.placeholders.map((token) => (
                <code
                  key={token}
                  className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px]"
                >
                  {token}
                </code>
              ))}
            </p>
          ) : null}
        </div>
      </div>

      <div className="space-y-3">
        {template.fields.map((field) => {
          const value = textTemplateValue(
            settings,
            field.key,
            field.defaultValue,
          );
          if (field.kind === "input") {
            return (
              <div key={field.key} className="flex items-end gap-2">
                <div className="min-w-0 flex-1">
                  <Input
                    name={field.key}
                    label={field.label}
                    defaultValue={value}
                    disabled={disabled}
                  />
                </div>
                <CopyFieldButton value={value} />
              </div>
            );
          }
          return (
            <div key={field.key} className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-slate-800">
                  {field.label}
                </span>
                <CopyFieldButton value={value} />
              </div>
              <textarea
                name={field.key}
                rows={field.rows ?? 4}
                defaultValue={value}
                disabled={disabled}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-base focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/30 disabled:opacity-60"
              />
            </div>
          );
        })}
      </div>
    </section>
  );
}

function CopyFieldButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      title="Kopieren"
      aria-label="In Zwischenablage kopieren"
      className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
      onClick={() => {
        void navigator.clipboard.writeText(value).then(() => {
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1200);
        });
      }}
    >
      {copied ? (
        <Check className="h-4 w-4 text-emerald-600" />
      ) : (
        <Copy className="h-4 w-4" />
      )}
    </button>
  );
}

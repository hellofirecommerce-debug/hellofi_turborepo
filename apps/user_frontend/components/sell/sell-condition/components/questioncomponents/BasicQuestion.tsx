"use client";

// Single-choice question card. "list" = stacked radio rows, "grid" = 2-up Yes/No buttons.

interface Props {
  condition: any;
  selectedId?: string;
  onSelect: (conditionId: string, option: any, isMulti: boolean) => void;
}

function BasicQuestion({
  condition,
  selectedId,
  onSelect,
  layout,
}: Props & { layout: "list" | "grid" }) {
  const isList = layout === "list";

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4">
      <p className="text-sm font-bold text-gray-900">{condition.title}</p>
      {condition.subtitle && (
        <p className="mt-1 text-[11px] leading-relaxed text-gray-500">{condition.subtitle}</p>
      )}
      <div className={isList ? "mt-3 flex flex-col gap-2" : "mt-3 grid grid-cols-2 gap-4 px-2"}>
        {condition.options.map((opt: any) => {
          const active = selectedId === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onSelect(condition.id, opt, false)}
              className={`rounded-lg border text-sm font-semibold transition-colors ${
                isList
                  ? "flex items-center justify-between gap-3 px-4 py-3 text-left"
                  : "h-11"
              } ${
                active
                  ? "border-sell-blue bg-sell-blue text-white"
                  : `border-gray-200 bg-white hover:border-sell-blue ${isList ? "text-gray-900" : "text-gray-800"}`
              }`}
            >
              {opt.label}
              {isList && active && (
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 border-white">
                  <span className="h-2.5 w-2.5 rounded-full bg-white" />
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export const BasicRadioQuestion = (props: Props) => <BasicQuestion {...props} layout="list" />;
export const BasicYesNoQuestion = (props: Props) => <BasicQuestion {...props} layout="grid" />;

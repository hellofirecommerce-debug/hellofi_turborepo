import Link from "next/link";

interface Props {
  title: string;
  text?: string;
  action?: { label: string; href: string };
}

/** shown instead of a list: nothing found, or it could not be loaded */
export function ListMessage({ title, text, action }: Props) {
  return (
    <div className="rounded-xl border border-dashed border-[#C9D5EC] bg-white px-6 py-12 text-center">
      <p className="text-base font-semibold text-hf-title">{title}</p>
      {text && <p className="mt-1 text-sm text-gray-500">{text}</p>}
      {action && (
        <Link
          href={action.href}
          className="mt-5 inline-block rounded-full bg-sell-blue px-6 py-2.5 text-sm font-semibold text-white"
        >
          {action.label}
        </Link>
      )}
    </div>
  );
}

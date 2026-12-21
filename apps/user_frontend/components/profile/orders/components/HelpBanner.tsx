interface Props {
  href: string;
  className?: string;
}

export function HelpBanner({ href, className = "" }: Props) {
  return (
    <section
      className={`rounded-xl bg-[#1A6DFB] px-5 py-7 text-center text-white ${className}`}
    >
      <h2 className="text-base font-semibold">Need help with this order?</h2>
      <p className="mt-1 text-sm text-blue-100">
        Our support team is happy to help you with your purchase.
      </p>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 inline-block rounded-lg bg-white px-6 py-2.5 text-sm font-semibold text-sell-blue"
      >
        Chat with us
      </a>
    </section>
  );
}

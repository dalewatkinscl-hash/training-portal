/** Flat canvas. The page colour lives on the body; this keeps the shell slot. */
export default function AmbientBackground() {
  return <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 bg-cl-base" />;
}

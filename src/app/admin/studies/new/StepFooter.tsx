/**
 * Fixed action bar at the bottom of the study wizard, so Back / Next (and
 * Save / Publish on the last step) stay in reach while the step scrolls.
 * NewStudyForm adds bottom padding so content never hides underneath it.
 */
export default function StepFooter({
  align = 'between',
  children,
}: {
  align?: 'between' | 'end'
  children: React.ReactNode
}) {
  return (
    <div className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-line shadow-[0_-4px_16px_-8px_rgba(11,18,56,0.08)]">
      <div
        className={`max-w-[1440px] mx-auto px-8 py-3 flex items-center ${
          align === 'end' ? 'justify-end' : 'justify-between'
        }`}
      >
        {children}
      </div>
    </div>
  )
}

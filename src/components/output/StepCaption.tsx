import { memo } from 'react';
import type { CodeScenario } from '../../data/codeScenarios';

interface Props {
  scenario: CodeScenario;
  completed: number;
}

/** Reserve the tallest caption at the current width without measuring the DOM. */
export const StepCaption = memo(function StepCaption({ scenario, completed }: Props) {
  const captions = [scenario.summary + ' — the result builds up as each step is written.',
    ...scenario.steps.map(step => step.reflects)];

  return (
    <div className="mt-4 grid rounded-xl bg-surface-2 px-4 py-3" aria-live="polite" aria-atomic="true">
      {captions.map((caption, index) => (
        <p
          key={index}
          aria-hidden={index !== completed}
          className={`col-start-1 row-start-1 text-sm leading-relaxed ${index === completed ? '' : 'invisible'} ${index ? 'text-fg-2' : 'text-muted'}`}
        >
          {index > 0 && <span className="me-2 font-mono text-xs font-semibold text-accent">STEP {index}</span>}
          {caption}
        </p>
      ))}
    </div>
  );
});

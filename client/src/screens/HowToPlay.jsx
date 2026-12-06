import { Icon, Pill, TownCard, useScreenFocus } from '../components/town.jsx';

const STAGGER = ['[animation-delay:0ms]', '[animation-delay:80ms]', '[animation-delay:160ms]'];

const MENU_STEPS = [
  { icon: Icon.pin, title: 'Pick a place', text: 'Tap an open building on the map. Locked places open as you earn XP.' },
  { icon: Icon.cart, title: 'Play the task', text: 'Finish the mini-game before the timer runs out, like catching the Needs on your list.' },
  { icon: Icon.star, title: 'Earn rewards', text: 'Collect stars, XP and badges. Spend wisely and do not get scammed.' },
];

/**
 * How to Play panel. Used for the title menu (defaults) and for mini-game briefings,
 * which pass their own steps (icon may be an Icon key), action label and size.
 */
export default function HowToPlay({
  onBack,
  title = 'How to Play',
  subtitle = 'Three steps to become a Bright Ville pro',
  steps = MENU_STEPS,
  actionLabel = 'Back',
  size = 'h-[70%] w-[78%]',
  large = false,
}) {
  const heading = useScreenFocus();
  return (
    <div className="absolute inset-0 grid place-items-center">
      <TownCard className={`flex ${size} flex-col justify-center px-8 pb-9 pt-7 text-center`}>
        <h2 ref={heading} tabIndex={-1} className={`font-display font-extrabold leading-tight text-town-ink outline-none ${large ? 'text-[40px]' : 'text-[32px]'}`}>{title}</h2>
        <p className={`mt-0.5 font-body font-semibold text-town-muted ${large ? 'text-sm' : 'text-xs'}`}>{subtitle}</p>

        <ol className={`grid grid-cols-3 ${large ? 'mt-5 gap-6' : 'mt-5 gap-4'}`}>
          {steps.map(({ icon, title: stepTitle, text }, i) => {
            const StepIcon = typeof icon === 'string' ? Icon[icon] : icon;
            return (
            <li key={stepTitle} className={`group relative flex flex-col items-center rounded-2xl border-2 border-town-teal bg-town-mint px-4 pb-4 ${large ? `min-h-[236px] pt-9 motion-safe:animate-pop ${STAGGER[i]}` : 'pt-[22px]'}`}>
              <span aria-hidden className="absolute -left-2.5 -top-2.5 grid h-7 w-7 place-items-center rounded-full border-2 border-town-ink bg-town-orange pt-0.5 font-display text-[15px] font-extrabold leading-none text-town-ink">
                {i + 1}
              </span>
              <span aria-hidden className={`grid place-items-center ${large ? 'h-14 w-14' : 'h-11 w-11'} rounded-full bg-town-teal-tint text-town-ink shadow-[inset_0_0_0_2px_rgba(92,191,174,.35)]`}>
                <StepIcon className="h-6 w-6 motion-safe:group-hover:animate-wiggle" />
              </span>
              <h3 className={`font-display font-bold leading-tight text-town-ink ${large ? 'mt-7 text-[20px]' : 'mt-2.5 text-base'}`}>
                <span className="sr-only">Step {i + 1}: </span>{stepTitle}
              </h3>
              <p className={`mt-1.5 font-body font-semibold leading-[1.4] text-town-muted ${large ? 'text-[13px]' : 'text-xs'}`}>{text}</p>
            </li>
            );
          })}
        </ol>

        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2">
          <Pill
            tone="orange"
            className={large ? 'h-[44px] min-w-[150px] text-[19px] font-extrabold' : 'h-[30px] min-w-[96px] border-2 border-town-ink text-sm'}
            onClick={onBack}
          >
            {actionLabel}
          </Pill>
        </div>
      </TownCard>
    </div>
  );
}

/** Joins the class names that are set: cx('card', compact && 'card--compact'). */
export const cx = (...classes: (string | false | null | undefined)[]) => classes.filter(Boolean).join(' ');

/*
 * A number that counts up over --dur-count when its [data-stats] card group scrolls into view.
 * The ghost layer always holds the final value: it reserves the width (no layout shift), it is what
 * screen readers and search engines read, and it is what shows without JavaScript or with reduced motion.
 */
export default function Count({ value, prefix = "", suffix = "" }: { value: number; prefix?: string; suffix?: string }) {
  const final = `${prefix}${value.toLocaleString("en-US")}${suffix}`;
  return (
    <span className="pm-count" data-value={value} data-prefix={prefix} data-suffix={suffix}>
      <span className="pm-count-ghost">{final}</span>
      <span className="pm-count-live" aria-hidden="true">{`${prefix}0${suffix}`}</span>
    </span>
  );
}

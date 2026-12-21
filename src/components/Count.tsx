import { shortCount, exactCount } from "../lib/count";
export function Count({ n }: { n: number }) {
  const full = exactCount(n);
  const short = shortCount(n);
  return (
    <span className="count" title={full}>
      {short === full ? (
        short
      ) : (
        <>
          <bdi aria-hidden="true">{short}</bdi>
          <bdi className="sr-only">{full}</bdi>
        </>
      )}
    </span>
  );
}

import { useId } from 'react';
import { Link } from 'react-router-dom';
import { Reveal } from '@/shared/ui';
import { ROUTES, newsPostPath } from '@/shared/config';
import { NEWS, isRecentNews } from '@/entities/news-item';
import { formatActivityDate } from '../model/activity';
import styles from './LatestRail.module.css';

/** The rail is sticky, so it shows only the newest few; "All updates" opens
 *  the full list on its own page. */
const RAIL_LIMIT = 5;

export function LatestRail() {
  const headingId = useId();

  // The rail is pure signal; an empty one is just a stray heading.
  if (NEWS.length === 0) return null;

  return (
    <Reveal as="aside" delay={110} aria-labelledby={headingId}>
      <div className={styles.rail}>
        <h2 id={headingId} className={styles.heading}>
          Latest
        </h2>
        <ul className={styles.list}>
          {NEWS.slice(0, RAIL_LIMIT).map((item) => (
            <li key={item.slug} className={styles.item}>
              <div className={styles.meta}>
                <span className={styles.date}>{formatActivityDate(item.on)}</span>
                {isRecentNews(item) && (
                  <span className={styles.new}>
                    <span aria-hidden="true" className={styles.newDot} />
                    NEW
                  </span>
                )}
              </div>
              {/* Each item opens its own page: the write-up and its photos. */}
              <Link to={newsPostPath(item.slug)} className={styles.text}>
                {item.title}
              </Link>
            </li>
          ))}
        </ul>
        <Link to={ROUTES.news} className={styles.all}>
          All updates →
        </Link>
      </div>
    </Reveal>
  );
}

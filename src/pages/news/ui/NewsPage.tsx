import { Link } from 'react-router-dom';
import { PageSection, Reveal, SectionBanner } from '@/shared/ui';
import { newsPostPath } from '@/shared/config';
import { useDocumentMeta } from '@/shared/lib';
import { NEWS, newsDateLabel } from '@/entities/news-item';
import styles from './NewsPage.module.css';

const LEDE = 'Everything the lab has announced, newest first.';

/**
 * Every news item in one list, newest first. The home page's Latest rail shows
 * the most recent few and its "All updates" link lands here. Each row opens the
 * item's own page.
 */
export function NewsPage() {
  useDocumentMeta({ title: 'News', description: LEDE });

  return (
    <>
      <SectionBanner eyebrow="Updates" title="News" lede={LEDE} motif="mesh" />

      <PageSection>
        <Reveal>
          {NEWS.length === 0 ? (
            <p className={styles.empty}>No news yet.</p>
          ) : (
            <ul className={styles.list}>
              {NEWS.map((item) => {
                const cover = item.images[0];
                return (
                  <li key={item.slug}>
                    <Link to={newsPostPath(item.slug)} className={styles.row}>
                      <div className={styles.thumb}>
                        {cover && <img src={cover.src} alt="" loading="lazy" />}
                      </div>
                      <div className={styles.body}>
                        <span className={styles.date}>{newsDateLabel(item)}</span>
                        <h2 className={styles.title}>{item.title}</h2>
                        <p className={styles.description}>{item.description.split('\n\n')[0]}</p>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </Reveal>
      </PageSection>
    </>
  );
}

import type { NewsProject } from '@/entities/news-item';
import styles from './NewsProjects.module.css';

/** `['A', 'B', 'C']` reads as `A, B and C`. */
function listNames(names: readonly string[]): string {
  if (names.length <= 1) return names.join('');
  return `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;
}

/** A point written `Label: detail` shows its label in bold, so a list of
 *  stages or demos can be scanned by its first words. */
function Point({ text }: { text: string }) {
  const split = text.indexOf(': ');
  if (split < 0) return <li>{text}</li>;
  return (
    <li>
      <strong className={styles.pointLabel}>{text.slice(0, split + 1)}</strong>
      {text.slice(split + 1)}
    </li>
  );
}

/** The projects shown at a visit or event: who presented each, what it is,
 *  and a link to its page (or a note that the page is on its way). */
export function NewsProjects({ projects }: { projects: readonly NewsProject[] }) {
  return (
    <ul className={styles.list}>
      {projects.map((project) => (
        <li key={project.name} className={styles.project}>
          <h2 className={styles.name}>{project.name}</h2>
          <p className={styles.credit}>
            Led by {project.ledBy}
            {project.supportedBy && project.supportedBy.length > 0 && (
              <>, supported by {listNames(project.supportedBy)}</>
            )}
          </p>
          <p className={styles.summary}>{project.summary}</p>
          {project.points && project.points.length > 0 && (
            <ul className={styles.points}>
              {project.points.map((point) => (
                <Point key={point} text={point} />
              ))}
            </ul>
          )}
          {project.href ? (
            <a href={project.href} target="_blank" rel="noopener noreferrer" className={styles.link}>
              Project page ↗
            </a>
          ) : (
            <span className={styles.pending}>Project page coming soon</span>
          )}
        </li>
      ))}
    </ul>
  );
}

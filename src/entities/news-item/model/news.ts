import folders from 'virtual:news-images';
import type { ResourceLink } from '@/shared/ui';

/**
 * Lab announcements. On the entities layer because two pages read them: the
 * home page lists them in its "Latest" rail, and each one has a page of its own
 * — a short write-up over a gallery of photos.
 */
export interface NewsImage {
  /** Path under `public/`. */
  readonly src: string;
  readonly alt: string;
  /** Pixel size, so the gallery can lay out its rows before the files arrive. */
  readonly width: number;
  readonly height: number;
}

/** One piece of work shown during a visit or event, listed point by point
 *  under the write-up. */
export interface NewsProject {
  readonly name: string;
  /** One line on what the project is. */
  readonly summary: string;
  /** The project's page. Leave out until the page exists; the item's page
   *  then says the page is coming. */
  readonly href?: string;
  /** Who led the presentation. */
  readonly ledBy: string;
  /** Who supported it. */
  readonly supportedBy?: readonly string[];
  /** What was shown, one point each. */
  readonly points?: readonly string[];
}

export interface NewsItem {
  /** URL segment, and the item's stable identity. */
  readonly slug: string;
  /** ISO `YYYY-MM-DD`; the first day of an event that ran over several. The
   *  rail derives both its date column and the NEW marker from this, so
   *  neither can be left stale by hand. */
  readonly on: string;
  /** ISO `YYYY-MM-DD`, the last day of a multi-day event. */
  readonly until?: string;
  /** The headline, in the rail and on the item's page. */
  readonly title: string;
  /** The write-up on the item's page. A blank line (`\n\n`) starts a new
   *  paragraph. */
  readonly description: string;
  /** Projects presented, shown as a list under the write-up. */
  readonly projects?: readonly NewsProject[];
  /** The page's gallery, in display order. */
  readonly images: readonly NewsImage[];
  /** Coverage elsewhere — the event page, press, posts. */
  readonly links?: readonly ResourceLink[];
}

/** How long an announcement keeps its NEW marker. */
const NEW_WINDOW_DAYS = 45;
const DAY_MS = 24 * 60 * 60 * 1000;

export function isRecentNews(item: NewsItem, now: Date = new Date()): boolean {
  return now.getTime() - new Date(item.on).getTime() <= NEW_WINDOW_DAYS * DAY_MS;
}

const MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');

function dateParts(iso: string) {
  const [year = '', month = '', day = ''] = iso.split('-');
  return { year, month: MONTHS[Number(month) - 1] ?? '', day: Number(day) };
}

/** `2026-10-03` reads as `3 Oct 2026`. A multi-day item names each end, and
 *  says the shared month or year once: `27 Sep – 1 Oct 2026`. */
export function newsDateLabel(item: NewsItem): string {
  const start = dateParts(item.on);
  if (!item.until) return `${start.day} ${start.month} ${start.year}`;

  const end = dateParts(item.until);
  if (start.year !== end.year) {
    return `${start.day} ${start.month} ${start.year} – ${end.day} ${end.month} ${end.year}`;
  }
  if (start.month !== end.month) {
    return `${start.day} ${start.month} – ${end.day} ${end.month} ${end.year}`;
  }
  return `${start.day}–${end.day} ${end.month} ${end.year}`;
}

/** What an entry below says about its photos: either a folder under
 *  `public/uploads/news/`, whose every photo is shown (add a file and it
 *  appears), or a fixed list for photos that live elsewhere. */
type NewsEntry = Omit<NewsItem, 'images'> &
  ({ readonly folder: string; readonly images?: never } | { readonly folder?: never; readonly images: readonly NewsImage[] });

function withImages({ folder, images, ...item }: NewsEntry): NewsItem {
  if (images) return { ...item, images };
  const found = folders[folder ?? ''] ?? [];
  return {
    ...item,
    images: found.map((photo, i) => ({ ...photo, alt: `${item.title}, photo ${i + 1} of ${found.length}` })),
  };
}

/** Projects lab members present at more than one visit, written once so
 *  every visit's page says the same thing. */
const STRIKE_VS_GUARD: NewsProject = {
  name: 'Strike vs Guard',
  summary: 'A collaborative research project on decentralised multi-drone autonomy.',
  href: 'https://strike-vs-guard.github.io/',
  ledBy: 'Jeremy',
  supportedBy: ['Nathan', 'William', 'Jiaying'],
  points: [
    "Two Starlings fly CMU's figure-eight in Singapore: two Starling 2 Max drones flew CMU's head-on figure-eight in the Singapore lab at 2 m/s, with nobody on the sticks and the safety filter easing them apart at each meeting.",
    'A hand-flown Starling meets the safety filter: in the first gamepad flights on a real Starling in Singapore, the fence braked a hand-flown drone at the wall, and the safety filter held it 1.76 m from a hovering one.',
  ],
};

const GROUND_ROBOT_AUTONOMY: NewsProject = {
  name: 'Ground robot autonomy',
  summary: 'Centralised orchestration of a mixed team of robots that search for and find objects.',
  ledBy: 'Krishna',
};

const ITEMS: readonly NewsEntry[] = [
  {
    slug: 'cag-visit',
    on: '2026-11-27',
    title: 'Changi Airport Group visited NEAR Lab',
    description:
      'A group from Changi Airport Group (CAG) visited NEAR Lab on 27 November, along with Ian from RSB, ST Engineering Land Systems. Lab members presented two projects.',
    projects: [STRIKE_VS_GUARD, GROUND_ROBOT_AUTONOMY],
    folder: 'CAG_visit',
  },
  {
    slug: 'lorong-ai-visit',
    on: '2026-11-26',
    title: 'Lorong AI visited NEAR Lab',
    description: 'A group from Lorong AI visited NEAR Lab on 26 November. Lab members presented three projects.',
    projects: [
      STRIKE_VS_GUARD,
      GROUND_ROBOT_AUTONOMY,
      {
        name: 'MOSAIC-DUO',
        summary:
          'Modular Skills for Adaptive Interpretable Manipulation Control with Dual-Camera Unified Observation: a modular pick-and-place pipeline that turns a task prompt into smooth motion around obstacles.',
        ledBy: 'Li Yun',
        supportedBy: ['Krishna'],
        points: [
          'Perception: GraspMolmo, SAM2, and 3D obstacle boxes from two cameras.',
          'Planning: a grasp generator and MoveIt Task Constructor.',
          'Control: slowed trajectories and a gripper force limit.',
        ],
      },
    ],
    folder: 'LorongAI',
  },
  {
    slug: 'corl-2026-austin',
    on: '2026-11-09',
    until: '2026-11-12',
    title: 'RL²-VLA at two CoRL 2026 workshops, Austin',
    description:
      'Krishna presented the RL²-VLA workshop paper at CoRL 2026 in Austin with co-author Shailesh from NUS. RL²-VLA (Adaptive RL Latent Compositional Steering with Test-Time Scaling for Vision-Language-Action Models) was shown at two workshops on 12 November: Compositional Generalization for Real-World Robot Learning in the morning, and Pretrain to Adapt in the afternoon.',
    images: [
      {
        src: '/uploads/news/CoRL26/corl26-1.webp',
        alt: 'Shailesh and Krishna on either side of the RL²-VLA poster at CoRL 2026',
        width: 1600,
        height: 1200,
      },
      {
        src: '/uploads/news/CoRL26/corl26-2.webp',
        alt: 'Krishna standing beside the RL²-VLA poster',
        width: 1200,
        height: 1600,
      },
      {
        src: '/uploads/news/CoRL26/corl26-3.webp',
        alt: 'Krishna pointing at the poster while explaining RL²-VLA to a visitor',
        width: 900,
        height: 1600,
      },
    ],
    links: [
      { label: 'Project page', href: 'https://rl2-vla.github.io/' },
      { label: 'LinkedIn', href: 'https://www.linkedin.com/feed/update/urn:li:activity:7525604246449307648/' },
    ],
  },
  {
    slug: 'two-starlings-singapore',
    on: '2026-11-11',
    until: '2026-11-16',
    title: 'Two Starlings fly together in the Singapore flight lab',
    description:
      'Jeremy flew two Starling 2 Max drones together in NEAR Lab\'s Singapore flight lab for the first time, on the AirStack software the lab shares with CMU AirLab for Strike vs Guard. The safety filter held the drones 1.5 m apart, kept a drone flown by hand 1.76 m from a hovering one, and eased them apart at each meeting as they flew CMU\'s head-on figure-eight at 2 m/s with nobody on the sticks. One flight each so far; the clips are on the programme site.',
    images: [
      {
        src: '/uploads/news/starlings_singapore/sg-two-starlings-hangar.webp',
        alt: 'Two Starling 2 Max drones in the air just after take-off over the coloured floor tiles of the Singapore flight lab',
        width: 800,
        height: 600,
      },
      {
        src: '/uploads/news/starlings_singapore/sg-hand-flown-approach.webp',
        alt: 'Two Starling drones over the floor tiles, labelled "drone_1 hovering" and "drone_2 flown by hand"',
        width: 1600,
        height: 900,
      },
      {
        src: '/uploads/news/starlings_singapore/sg-figure-eight-paths.webp',
        alt: 'The flight lab from the lab\'s camera, with the two drones\' figure-eight paths drawn over it in blue and orange',
        width: 1600,
        height: 900,
      },
      {
        src: '/uploads/news/starlings_singapore/sg-panel-spheres-meet.webp',
        alt: 'Ground-station 3D view of two drones, each inside a translucent keep-out sphere, the two spheres touching',
        width: 1260,
        height: 640,
      },
      {
        src: '/uploads/news/starlings_singapore/sg-ground-station-filter.webp',
        alt: 'Ground-station view of two drones close together, their two rings blue and touching as the safety filter holds them apart',
        width: 1304,
        height: 696,
      },
    ],
    links: [{ label: 'Strike vs Guard', href: 'https://strike-vs-guard.github.io/Strike-Versus-Guard/partners/st/' }],
  },
  {
    slug: 'smu-zju-visit',
    on: '2026-10-08',
    title: 'SMU-ZJU visited NEAR Lab',
    description:
      'A group from the SMU-ZJU Doctor of Business Administration (Accounting and Finance) programme visited NEAR Lab on 8 October.',
    folder: 'SMU_ZJU_visit',
  },
  {
    slug: 'strike-vs-guard-cmu-nus',
    on: '2026-10-03',
    title: 'Strike vs Guard RCC project meeting with CMU AirLab and NUS MARMoT Lab',
    description:
      'Jiaying, Jeremy and William met Prof. Sebastian Scherer (CMU AirLab) and Prof. Guillaume Sartoretti (NUS MARMoT Lab) for Strike vs Guard. Strike vs Guard is a research programme, funded by HTX and carried out by ST Engineering in collaboration with Carnegie Mellon University, the University of Pennsylvania, and the National University of Singapore, working toward decentralised multi-drone autonomy: teams of drones that coordinate, adapt, and make decisions on their own in changing environments, with no pilot and no central controller.',
    folder: 'strike_vs_guard',
    links: [{ label: 'Strike vs Guard', href: 'https://strike-vs-guard.github.io/Strike-Versus-Guard/partners/st/' }],
  },
  {
    slug: 'iros-2026-pittsburgh',
    on: '2026-09-27',
    until: '2026-10-01',
    title: 'Two workshop papers at IROS 2026, Pittsburgh',
    description: 'Jiaying, Jeremy and William presented two workshop papers at IROS 2026 in Pittsburgh.',
    folder: 'iros26',
  },
  {
    slug: 'singapore-airshow-2026',
    on: '2026-02-11',
    title: 'NEAR Lab at the ST Engineering Innovation Showcase, Singapore Airshow 2026',
    description:
      'NEAR Lab members presented the embodied AI and swarm technologies that let fleets of robots, from aerial drones to robot dogs, operate as one team.',
    images: [
      {
        src: '/uploads/media/airshow.webp',
        alt: 'The NEAR Lab stand at the Singapore Airshow, with UAV and UGV platforms on show',
        width: 1600,
        height: 1200,
      },
    ],
  },
  {
    slug: 'dssg-robust-physical-ai',
    on: '2026-01-13',
    title: 'Robust Physical AI talk at DSSG, Google Developers Space',
    description:
      'William presented the Robust Physical AI talk at DSSG, hosted at Google Developers Space Singapore.',
    images: [
      {
        src: '/uploads/media/dssg.webp',
        alt: 'William presenting to a full room at Developer Space @ Google Singapore',
        width: 800,
        height: 600,
      },
    ],
    links: [
      { label: 'Event', href: 'https://luma.com/thdjuruz' },
      {
        label: 'LinkedIn',
        href: 'https://www.linkedin.com/feed/update/urn:li:activity:7420330486691987457/',
      },
    ],
  },
  {
    slug: 'innotech-2025',
    on: '2025-09-04',
    title: 'Physical AI booth at ST Engineering InnoTech Conference 2025',
    description:
      "William (Director of NEAR Lab, second from right) presented MUMTOS and the lab's Physical AI work to Josephine Teo, Minister for Digital Development and Information (first from right), at ST Engineering's InnoTech Conference.",
    images: [
      {
        src: '/uploads/media/innotech.webp',
        alt: "William presenting MUMTOS and Physical AI development to Minister Josephine Teo at ST Engineering's InnoTech Conference",
        width: 960,
        height: 655,
      },
    ],
    links: [
      { label: 'CNA', href: 'https://www.youtube.com/watch?v=u_x1grGOOJw' },
      {
        label: 'The Business Times',
        href: 'https://www.businesstimes.com.sg/companies-markets/st-engineering-will-invest-s250-million-drive-robotics-solutions-complex-challenges',
      },
      {
        label: 'LinkedIn',
        href: 'https://www.linkedin.com/posts/josephine-teo-ylm_aibilingualism-ai-digitaltransformation-activity-7369557402813198343-OaF9/',
      },
    ],
  },
];

/** Newest first; ISO dates compare correctly as text. */
export const NEWS: readonly NewsItem[] = ITEMS.map(withImages).sort((a, b) => b.on.localeCompare(a.on));

export function newsBySlug(slug: string | undefined): NewsItem | undefined {
  return NEWS.find((item) => item.slug === slug);
}

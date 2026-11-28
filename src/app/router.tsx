import { Navigate, createHashRouter } from 'react-router-dom';
import { SiteLayout } from './layout';
import { ROUTES } from '@/shared/config';
import { HomePage } from '@/pages/home';
import { ThemesPage } from '@/pages/themes';
import { PapersPage } from '@/pages/papers';
import { BlogsPage } from '@/pages/blogs';
import { BlogPostPage } from '@/pages/blog-post';
import { NewsPage } from '@/pages/news';
import { NewsPostPage } from '@/pages/news-post';
import { PeoplePage } from '@/pages/people';
import { TestimonialPage } from '@/pages/testimonial';
import { JoinPage } from '@/pages/join';

/** Hash routing preserves the `#papers`-style links the design shipped with. */
export const router = createHashRouter([
  {
    path: ROUTES.home,
    element: <SiteLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'home/:feedFilter?', element: <HomePage /> },
      { path: 'themes', element: <ThemesPage /> },
      { path: 'papers', element: <PapersPage /> },
      { path: 'blogs', element: <BlogsPage /> },
      { path: 'blogs/:slug', element: <BlogPostPage /> },
      { path: 'news', element: <NewsPage /> },
      { path: 'news/:slug', element: <NewsPostPage /> },
      { path: 'people', element: <PeoplePage /> },
      { path: 'testimonials/:slug', element: <TestimonialPage /> },
      { path: 'contact', element: <JoinPage /> },
      // The page's address before it was renamed; links to it still land.
      { path: 'join', element: <Navigate to={ROUTES.contact} replace /> },
    ],
  },
]);

import React from 'react';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import BlogPost from './BlogPost';

jest.mock('@fortawesome/react-fontawesome', () => ({
  FontAwesomeIcon: () => null,
}));

const blog = {
  id: 'post-1',
  title: 'A trip',
  description: 'A short travel story.',
  imgUrls: ['/travel.jpg'],
  timestamp: { toDate: () => new Date('2024-01-01T00:00:00Z') },
  category: 'Travel',
};

const renderBlogPost = (framed) => render(
  <MemoryRouter>
    <BlogPost blogs={[blog]} framed={framed} />
  </MemoryRouter>
);

test('places framed blog cards inside the frame wrapper', () => {
  const { container } = renderBlogPost(true);

  expect(container.querySelector('.blog-card-frame > .blog-card')).toBeInTheDocument();
});

test('keeps unframed blog cards outside the frame wrapper', () => {
  const { container } = renderBlogPost(false);

  expect(container.querySelector('.blog-card-frame')).not.toBeInTheDocument();
  expect(container.querySelector('.blog-heading-reg > .blog-card')).toBeInTheDocument();
});

test('places the scrapbook date in the top-right kicker', () => {
  const { container } = renderBlogPost(true);

  expect(container.querySelector('.scrapbook-kicker .scrapbook-kicker-date'))
    .toHaveTextContent(blog.timestamp.toDate().toDateString().substring(4));
  expect(container.querySelector('.scrapbook-footer .scrapbook-kicker-date')).not.toBeInTheDocument();
});

test('chooses a stable paper background from the post id', () => {
  const { container } = renderBlogPost(true);

  expect(container.querySelector('.scrapbook-card'))
    .toHaveClass('scrapbook-paper--2');
  expect(container.querySelector('.scrapbook-frame'))
    .toHaveClass('scrapbook-frame--2');
});

import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import BlogPost from './BlogPost';

jest.mock('@fortawesome/react-fontawesome', () => ({
  FontAwesomeIcon: () => null,
}));

jest.mock('./ui/DitherVeil', () => (props) => (
  <div className={`dither-veil ${props.className || ''}`} data-src={props.src} />
));

const blog = {
  id: 'post-1',
  title: 'A trip',
  description: 'A short travel story.',
  imgUrls: ['/travel.jpg'],
  timestamp: { toDate: () => new Date('2024-01-01T00:00:00Z') },
  category: 'Travel',
};

const renderBlogPost = (framed, blogs = [blog]) => render(
  <MemoryRouter>
    <BlogPost blogs={blogs} framed={framed} />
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

test('renders DitherVeil for scrapbook photos', () => {
  const { container } = renderBlogPost(true);

  expect(container.querySelector('.scrapbook-photo-dither'))
  .toHaveAttribute('data-src', blog.imgUrls[0]);
});

test.each([true, false])('the full card links to the post (framed: %s)', (framed) => {
  const { container } = render(
    <MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route path="/" element={<BlogPost blogs={[blog]} framed={framed} />} />
        <Route path="/detail/:id" element={<p>Post detail</p>} />
      </Routes>
    </MemoryRouter>
  );

  const link = container.querySelector('.blog-card-overlay-link');
  expect(link).toHaveAttribute('href', '/detail/post-1');
  fireEvent.click(link);
  expect(screen.getByText('Post detail')).toBeInTheDocument();
});

test('scrapbook edit and delete controls remain independent of the card link', () => {
  const handleDelete = jest.fn();
  render(
    <MemoryRouter>
      <BlogPost blogs={[blog]} framed user={{ uid: 'user-1' }} handleDelete={handleDelete} />
    </MemoryRouter>
  );

  expect(screen.getByRole('link', { name: 'Edit A trip' })).toHaveAttribute('href', '/update/post-1');
  fireEvent.click(screen.getByRole('button', { name: 'Delete A trip' }));
  expect(handleDelete).toHaveBeenCalledWith(blog.id, blog.imgUrls);
});

test('rotates paper backgrounds by card position', () => {
  const blogs = Array.from({ length: 7 }, (_, index) => ({
    ...blog,
    id: `post-${index}`,
  }));
  const { container } = renderBlogPost(true, blogs);

  const cards = [...container.querySelectorAll('.scrapbook-card')];
  const frames = [...container.querySelectorAll('.scrapbook-frame')];

  expect(cards.map((card) => [...card.classList].find((name) => name.startsWith('scrapbook-paper--'))))
    .toEqual([
      'scrapbook-paper--0',
      'scrapbook-paper--1',
      'scrapbook-paper--2',
      'scrapbook-paper--3',
      'scrapbook-paper--4',
      'scrapbook-paper--5',
      'scrapbook-paper--0',
    ]);
  expect(frames.map((frame) => [...frame.classList].find((name) => /^scrapbook-frame--[0-5]$/.test(name))))
    .toEqual([
      'scrapbook-frame--0',
      'scrapbook-frame--1',
      'scrapbook-frame--2',
      'scrapbook-frame--3',
      'scrapbook-frame--4',
      'scrapbook-frame--5',
      'scrapbook-frame--0',
    ]);
});

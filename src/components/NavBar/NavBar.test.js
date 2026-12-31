import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import useWindowSize from '../useWindowSize';
import NavBar from './NavBar';

jest.mock('../useWindowSize', () => jest.fn());
jest.mock('../SideBar/SideBar', () => ({ compactTitle }) => (
  <button className={compactTitle ? 'site-title-compact' : ''}>Menu</button>
));
jest.mock('../BigTitle/BigTitle', () => () => null);

test.each([500, 1000, 1400])('shows the login lock on the login page at width %i', width => {
  useWindowSize.mockReturnValue({ width, height: 800 });
  render(
    <MemoryRouter initialEntries={['/login']}>
      <NavBar setActive={jest.fn()} user={null} />
    </MemoryRouter>
  );

  const login = screen.getByRole('link', { name: 'Login' });
  expect(login).toHaveAttribute('href', '/login');
  expect(login).toHaveClass('lock-control', 'auth-utilities-position');
  expect(login.querySelector('.lock-icon')).toBeInTheDocument();
});

test.each([500, 1000, 1400])('uses the compact title on login at width %i', width => {
  useWindowSize.mockReturnValue({ width, height: 800 });
  render(
    <MemoryRouter initialEntries={['/login']}>
      <NavBar setActive={jest.fn()} user={null} />
    </MemoryRouter>
  );

  const title = width < 1280
    ? screen.getByRole('button', { name: 'Menu' })
    : screen.getByRole('link', { name: 'Home' });
  expect(title).toHaveClass('site-title-compact');
});

test.each([500, 1000, 1400])('uses the compact title on detail pages at width %i', width => {
  useWindowSize.mockReturnValue({ width, height: 800 });
  render(
    <MemoryRouter initialEntries={['/detail/example']}>
      <NavBar setActive={jest.fn()} user={null} isDetail />
    </MemoryRouter>
  );

  expect(screen.getByRole('button', { name: 'Menu' })).toHaveClass('site-title-compact');
});

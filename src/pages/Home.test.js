import React from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { getDocs } from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase';
import { isHomeBackgroundLight } from '../homeMotion';
import Home from './Home';

jest.mock('../firebase', () => ({
  auth: { onAuthStateChanged: jest.fn() },
  db: {},
}));
jest.mock('firebase/auth', () => ({ signOut: jest.fn() }));
jest.mock('firebase/firestore', () => ({
  collection: jest.fn(),
  getDocs: jest.fn(),
  orderBy: jest.fn(),
  query: jest.fn(),
}));
jest.mock('../components/PlaceCounter/PlaceCounter', () => () => null);
jest.mock('../components/BigTitle/BigTitle', () => () => null);
jest.mock('../components/BlogPost', () => () => null);
jest.mock('../components/PaperTransition/PaperTransition', () => () => null);
jest.mock('./Maps', () => () => null);
jest.mock('./About', () => () => null);
jest.mock('./AskMe', () => () => null);
jest.mock('../homeMotion', () => ({ isHomeBackgroundLight: jest.fn() }));

test('shows the create link only for a user with an id and navigates to create', async () => {
  let updateUser;
  auth.onAuthStateChanged.mockImplementation(callback => {
    updateUser = callback;
    return () => {};
  });
  getDocs.mockResolvedValue({ forEach: () => {}, docs: [] });
  jest.spyOn(window, 'requestAnimationFrame').mockReturnValue(1);
  jest.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});
  const setActive = jest.fn();

  render(
    <MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route path="/" element={<Home setActive={setActive} />} />
        <Route path="/create" element={<div>Create page</div>} />
      </Routes>
    </MemoryRouter>
  );
  await act(async () => {});

  const navigation = screen.getByRole('navigation', { name: 'Table of contents' });
  expect(within(navigation).queryByRole('link', { name: /^Create\b/ })).not.toBeInTheDocument();

  act(() => updateUser({}));
  expect(within(navigation).queryByRole('link', { name: /^Create\b/ })).not.toBeInTheDocument();

  act(() => updateUser({ uid: 'user-id' }));
  expect(within(navigation).getByRole('link', { name: /^Create\b/ })).toHaveAttribute('href', '/create');

  act(() => updateUser(null));
  expect(within(navigation).queryByRole('link', { name: /^Create\b/ })).not.toBeInTheDocument();

  act(() => updateUser({ uid: 'user-id' }));
  fireEvent.click(within(navigation).getByRole('link', { name: /^Create\b/ }));
  expect(setActive).toHaveBeenCalledWith('create');
  expect(screen.getByText('Create page')).toBeInTheDocument();

  jest.restoreAllMocks();
});

test('colors the login icon for its background and preserves login and logout actions', async () => {
  let updateUser;
  const frames = [];
  auth.onAuthStateChanged.mockImplementation(callback => {
    updateUser = callback;
    return () => {};
  });
  getDocs.mockResolvedValue({ forEach: () => {}, docs: [] });
  isHomeBackgroundLight.mockImplementation(({ x }) => x >= 100);
  jest.spyOn(window, 'requestAnimationFrame').mockImplementation(callback => {
    frames.push(callback);
    return frames.length;
  });
  jest.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});

  render(
    <MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route path="/" element={<Home setActive={jest.fn()} />} />
        <Route path="/login" element={<div>Login page</div>} />
      </Routes>
    </MemoryRouter>
  );
  await act(async () => {});

  const login = screen.getByRole('button', { name: 'Login' });
  expect(login.querySelector('.lock-icon')).toBeInTheDocument();
  login.getBoundingClientRect = () => ({ left: 100, top: 0, width: 20, height: 20 });
  act(() => frames.shift()());
  expect(login).toHaveClass('is-light');

  act(() => updateUser({ uid: 'user-id' }));
  fireEvent.click(screen.getByRole('button', { name: 'Logout' }));
  expect(signOut).toHaveBeenCalledWith(auth);

  act(() => updateUser(null));
  fireEvent.click(screen.getByRole('button', { name: 'Login' }));
  expect(screen.getByText('Login page')).toBeInTheDocument();
  jest.restoreAllMocks();
});

test('switches the scrollbar with the table of contents and restores it on exit', async () => {
  const frames = [];
  auth.onAuthStateChanged.mockImplementation(() => () => {});
  getDocs.mockResolvedValue({ forEach: () => {}, docs: [] });
  isHomeBackgroundLight.mockReturnValue(false);
  jest.spyOn(window, 'requestAnimationFrame').mockImplementation(callback => {
    frames.push(callback);
    return frames.length;
  });
  jest.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});

  const { unmount } = render(
    <MemoryRouter>
      <Home setActive={jest.fn()} />
    </MemoryRouter>
  );
  await act(async () => {});

  const root = document.documentElement;
  const navigation = screen.getByRole('navigation', { name: 'Table of contents' });
  expect(root).toHaveClass('home-scrollbar');
  expect(root).not.toHaveClass('home-scrollbar-light');

  isHomeBackgroundLight.mockReturnValue(true);
  act(() => frames.shift()());
  expect(navigation).toHaveClass('is-light');
  expect(root).toHaveClass('home-scrollbar-light');

  isHomeBackgroundLight.mockReturnValue(false);
  fireEvent.scroll(window);
  act(() => frames.shift()());
  expect(navigation).not.toHaveClass('is-light');
  expect(root).not.toHaveClass('home-scrollbar-light');

  isHomeBackgroundLight.mockReturnValue(true);
  fireEvent.scroll(window);
  act(() => frames.shift()());
  unmount();
  expect(root).not.toHaveClass('home-scrollbar');
  expect(root).not.toHaveClass('home-scrollbar-light');
  jest.restoreAllMocks();
});

test('uses the light-background colors over the about section', async () => {
  const frames = [];
  auth.onAuthStateChanged.mockImplementation(() => () => {});
  getDocs.mockResolvedValue({ forEach: () => {}, docs: [] });
  const aboutRect = { top: 0, bottom: 1000, height: 1000 };
  isHomeBackgroundLight.mockImplementation(({ blog }) => blog === aboutRect);
  jest.spyOn(window, 'requestAnimationFrame').mockImplementation(callback => {
    frames.push(callback);
    return frames.length;
  });
  jest.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});

  const { unmount } = render(
    <MemoryRouter>
      <Home setActive={jest.fn()} />
    </MemoryRouter>
  );
  await act(async () => {});
  document.getElementById('about').getBoundingClientRect = () => aboutRect;
  act(() => frames.shift()());

  expect(screen.getByRole('navigation', { name: 'Table of contents' })).toHaveClass('is-light');
  expect(screen.getByRole('button', { name: 'Return to top' })).toHaveClass('is-light');
  expect(screen.getByRole('button', { name: 'Login' })).toHaveClass('is-light');
  expect(document.documentElement).toHaveClass('home-scrollbar-light');
  unmount();
  jest.restoreAllMocks();
});

test('mobile menu navigates to home sections and shows create only when signed in', async () => {
  let updateUser;
  const originalWidth = window.innerWidth;
  const originalMatchMedia = window.matchMedia;
  window.innerWidth = 375;
  auth.onAuthStateChanged.mockImplementation(callback => {
    updateUser = callback;
    return () => {};
  });
  getDocs.mockResolvedValue({ forEach: () => {}, docs: [] });
  jest.spyOn(window, 'requestAnimationFrame').mockReturnValue(1);
  jest.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});
  const scrollIntoView = jest.fn();
  window.matchMedia = jest.fn().mockReturnValue({
    matches: true,
    addListener: jest.fn(),
    removeListener: jest.fn(),
  });

  const { unmount } = render(
    <MemoryRouter>
      <Home setActive={jest.fn()} />
    </MemoryRouter>
  );
  await act(async () => {});

  fireEvent.click(screen.getByRole('button', { name: 'Open navigation menu' }));
  const navigation = await screen.findByRole('navigation', { name: 'Mobile navigation' });
  ['Blog', 'Map', 'About', 'DinaGPT', 'Login'].forEach(label => {
    expect(within(navigation).getByRole('link', { name: label })).toBeInTheDocument();
  });
  expect(within(navigation).queryByRole('link', { name: 'Create' })).not.toBeInTheDocument();

  document.getElementById('map').scrollIntoView = scrollIntoView;
  fireEvent.click(within(navigation).getByRole('link', { name: 'Map' }));
  expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'auto', block: 'start' });
  expect(window.location.hash).toBe('#map');
  expect(screen.getByRole('button', { name: 'Open navigation menu' })).toHaveAttribute('aria-expanded', 'false');

  act(() => updateUser({ uid: 'user-id' }));
  fireEvent.click(screen.getByRole('button', { name: 'Open navigation menu' }));
  const signedInNavigation = await screen.findByRole('navigation', { name: 'Mobile navigation' });
  expect(within(signedInNavigation).getByRole('link', { name: 'Create' })).toHaveAttribute('href', '/create');
  expect(within(signedInNavigation).queryByRole('link', { name: 'Login' })).not.toBeInTheDocument();
  fireEvent.click(within(signedInNavigation).getByRole('button', { name: 'Logout' }));
  expect(signOut).toHaveBeenCalledWith(auth);

  unmount();
  window.innerWidth = originalWidth;
  window.matchMedia = originalMatchMedia;
  window.history.replaceState(null, '', '/');
  jest.restoreAllMocks();
});

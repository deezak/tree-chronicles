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
jest.mock('../components/BigTitle/BigTitle', () => () => <span>Site logo</span>);
jest.mock('../components/BlogPost', () => () => null);
jest.mock('../components/ui/GlobeLoader', () => () => null);
jest.mock('../components/PaperTransition/PaperTransition', () => () => null);
jest.mock('./Maps', () => ({ onReady }) => <button type="button" onClick={onReady}>Map ready</button>);
jest.mock('./About', () => () => null);
jest.mock('./AskMe', () => () => null);
jest.mock('../homeMotion', () => ({ isHomeBackgroundLight: jest.fn() }));

let originalWidth;
let originalMatchMedia;

beforeEach(() => {
  originalWidth = window.innerWidth;
  originalMatchMedia = window.matchMedia;
  window.innerWidth = 1400;
  window.matchMedia = jest.fn().mockReturnValue({
    matches: true,
    addListener: jest.fn(),
    removeListener: jest.fn(),
  });
});

afterEach(() => {
  window.innerWidth = originalWidth;
  window.matchMedia = originalMatchMedia;
});

test('keeps the landing loader up until data, images and map are ready', async () => {
  const OriginalImage = window.Image;
  window.Image = class {
    set src(value) { Promise.resolve().then(() => this.onload()); }
  };
  auth.onAuthStateChanged.mockReturnValue(() => {});
  getDocs.mockResolvedValue({ forEach: () => {}, docs: [] });
  jest.spyOn(window, 'requestAnimationFrame').mockReturnValue(1);
  jest.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});

  const { container } = render(
    <MemoryRouter><Home setActive={jest.fn()} /></MemoryRouter>
  );
  await act(async () => {});
  expect(container.querySelector('.home-landing')).toBeInTheDocument();
  expect(document.documentElement).toHaveClass('home-loading');

  fireEvent.click(screen.getByRole('button', { name: 'Map ready' }));
  expect(container.querySelector('.home-landing')).not.toBeInTheDocument();
  expect(document.documentElement).not.toHaveClass('home-loading');
  window.Image = OriginalImage;
});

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

test('shows the lock icon in both auth states, colors it for its background, and preserves auth actions', async () => {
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
  expect(login).toHaveClass('lock-control');
  const search = screen.getByRole('textbox', { name: 'Search the blog' }).closest('form');
  expect(search).toHaveClass('is-dark');
  login.getBoundingClientRect = () => ({ left: 100, top: 0, width: 20, height: 20 });
  act(() => frames.shift()());
  expect(login).toHaveClass('is-light');
  expect(search).toHaveClass('is-light');
  expect(screen.getByRole('navigation', { name: 'Table of contents' })).not.toHaveClass('is-light');

  act(() => updateUser({ uid: 'user-id' }));
  const logout = screen.getByRole('button', { name: 'Logout' });
  expect(logout.querySelector('.lock-icon')).toBeInTheDocument();
  fireEvent.click(logout);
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
  const authButton = screen.getByRole('button', { name: 'Login' });
  expect(authButton).toHaveClass('lock-control', 'is-light');
  expect(authButton.querySelector('.lock-icon')).toBeInTheDocument();
  expect(document.documentElement).toHaveClass('home-scrollbar-light');
  unmount();
  jest.restoreAllMocks();
});

test('scrolls to a home section when arriving from another route', async () => {
  const frames = [];
  const previousLenis = window.__treeChroniclesLenis;
  const scrollTo = jest.fn();
  window.__treeChroniclesLenis = { scrollTo };
  auth.onAuthStateChanged.mockImplementation(() => () => {});
  getDocs.mockResolvedValue({ forEach: () => {}, docs: [] });
  jest.spyOn(window, 'requestAnimationFrame').mockImplementation(callback => {
    frames.push(callback);
    return frames.length;
  });
  jest.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});

  const { unmount } = render(
    <MemoryRouter initialEntries={['/#dinagpt']}>
      <Home setActive={jest.fn()} />
    </MemoryRouter>
  );
  await act(async () => {});
  act(() => frames.shift()());
  expect(scrollTo).toHaveBeenCalledWith(document.getElementById('dinagpt'), { immediate: true });
  unmount();
  window.__treeChroniclesLenis = previousLenis;
  jest.restoreAllMocks();
});

test.each([375, 1000])('logo menu at width %i navigates to home sections and shows create only when signed in', async width => {
  let updateUser;
  const originalMatchMedia = window.matchMedia;
  window.innerWidth = width;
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

  const logo = screen.getByRole('button', { name: 'Open navigation menu' });
  expect(within(logo).getByText('Site logo')).toBeInTheDocument();
  for (const [id, label] of [['blog', 'Blog'], ['map', 'Map'], ['about', 'About'], ['dinagpt', 'DinaGPT']]) {
    fireEvent.click(logo);
    const navigation = await screen.findByRole('navigation', { name: 'Mobile navigation' });
    expect(within(navigation).getByRole('link', { name: label })).toHaveAttribute('href', `#${id}`);
    expect(within(navigation).getByRole('link', { name: 'Login' })).toBeInTheDocument();
    expect(within(navigation).queryByRole('link', { name: 'Create' })).not.toBeInTheDocument();
    document.getElementById(id).scrollIntoView = scrollIntoView;
    fireEvent.click(within(navigation).getByRole('link', { name: label }));
    expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'auto', block: 'start' });
    expect(window.location.hash).toBe(`#${id}`);
    expect(logo).toHaveAttribute('aria-expanded', 'false');
    scrollIntoView.mockClear();
  }

  act(() => updateUser({ uid: 'user-id' }));
  fireEvent.click(screen.getByRole('button', { name: 'Open navigation menu' }));
  const signedInNavigation = await screen.findByRole('navigation', { name: 'Mobile navigation' });
  expect(within(signedInNavigation).getByRole('link', { name: 'Create' })).toHaveAttribute('href', '/create');
  expect(within(signedInNavigation).queryByRole('link', { name: 'Login' })).not.toBeInTheDocument();
  fireEvent.click(within(signedInNavigation).getByRole('button', { name: 'Logout' }));
  expect(signOut).toHaveBeenCalledWith(auth);

  unmount();
  window.matchMedia = originalMatchMedia;
  window.history.replaceState(null, '', '/');
  jest.restoreAllMocks();
});

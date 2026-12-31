import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import SideBar from './SideBar';

jest.mock('../BigTitle/BigTitle', () => () => <span>Site logo</span>);

let originalMatchMedia;

beforeEach(() => {
  originalMatchMedia = window.matchMedia;
  window.matchMedia = jest.fn().mockReturnValue({
    matches: false,
    addListener: jest.fn(),
    removeListener: jest.fn(),
  });
});

afterEach(() => {
  window.matchMedia = originalMatchMedia;
});

const Destination = () => {
  const { pathname, hash } = useLocation();
  return <div>{pathname}{hash}</div>;
};

test.each([
  ['Blog', 'blog'],
  ['Map', 'map'],
  ['About', 'about'],
  ['DinaGPT', 'dinagpt'],
])('navigates from another page to the home %s section', async (label, id) => {
  const setActive = jest.fn();
  render(
    <MemoryRouter initialEntries={['/search']}>
      <Routes>
        <Route path="/search" element={<SideBar setActive={setActive} />} />
        <Route path="/" element={<Destination />} />
      </Routes>
    </MemoryRouter>
  );
  const trigger = screen.getByRole('button', { name: 'Open navigation menu' });
  expect(within(trigger).getByText('Site logo')).toBeInTheDocument();
  fireEvent.click(trigger);
  const navigation = await screen.findByRole('navigation', { name: 'Mobile navigation' });
  const link = within(navigation).getByRole('link', { name: label });
  expect(link).toHaveAttribute('href', `/#${id}`);
  fireEvent.click(link);
  expect(screen.getByText(`/#${id}`)).toBeInTheDocument();
  expect(setActive).toHaveBeenCalledWith('home');
});

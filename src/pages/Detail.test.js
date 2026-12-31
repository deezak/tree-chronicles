import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { getDoc } from 'firebase/firestore';
import Detail from './Detail';

jest.mock('firebase/firestore', () => ({ doc: jest.fn(), getDoc: jest.fn(), arrayRemove: jest.fn(), updateDoc: jest.fn() }));
jest.mock('firebase/storage', () => ({ ref: jest.fn(), deleteObject: jest.fn() }));
jest.mock('../firebase', () => ({ db: {}, storage: {} }));
jest.mock('../components/ui/DitherVeil', () => ({ src }) => <div data-testid="veil" data-src={src} />);

test('veils only the current slide and its neighbours', async () => {
  const data = {
    title: 'A trip',
    tags: [],
    imgUrls: ['a.jpg', 'b.jpg', 'c.jpg', 'd.jpg', 'e.jpg'],
    timestamp: { toDate: () => new Date(2024, 0, 1) },
  };
  getDoc.mockResolvedValue({ data: () => data });

  render(
    <MemoryRouter initialEntries={['/detail/1']}>
      <Routes><Route path="/detail/:id" element={<Detail />} /></Routes>
    </MemoryRouter>
  );

  const veils = await screen.findAllByTestId('veil');
  expect(veils.map((veil) => veil.dataset.src)).toEqual(['a.jpg', 'b.jpg', 'e.jpg']);
});

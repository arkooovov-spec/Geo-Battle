import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import App from './App';

// Mock the map component since it's hard to test SVG interactions in jsdom
vi.mock('react-simple-maps', () => ({
  ComposableMap: ({ children }: any) => <svg data-testid="map">{children}</svg>,
  Geographies: ({ children }: any) => children({
    geographies: [
      { rsmKey: 'geo-1', id: '4', properties: { name: 'Afghanistan' } },
      { rsmKey: 'geo-2', id: '8', properties: { name: 'Albania' } }
    ]
  }),
  Geography: ({ onClick, geography }: any) => (
    <path
      data-testid={`geo-${geography.id}`}
      onClick={onClick}
    />
  ),
  ZoomableGroup: ({ children }: any) => <g>{children}</g>,
}));

describe('Geo Battle Game Logic', () => {
  it('correctly identifies a correct answer', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0); // Selects Afghanistan (index 0)

    render(<App />);

    // Check if target flag is displayed (by alt text)
    expect(screen.getByAltText('Target Flag')).toBeInTheDocument();

    // Select the correct country on the "map"
    const afghanistan = screen.getByTestId('geo-4');
    fireEvent.click(afghanistan);

    // Confirm the choice
    const confirmBtn = screen.getByText('Подтвердить');
    fireEvent.click(confirmBtn);

    // Should show correct message
    expect(screen.getByText('Верно!')).toBeInTheDocument();
    expect(screen.getByText(/Счёт/)).toBeInTheDocument();
  });

  it('correctly identifies a wrong answer', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0); // Selects Afghanistan

    render(<App />);

    // Select the wrong country (Albania)
    const albania = screen.getByTestId('geo-8');
    fireEvent.click(albania);

    // Confirm the choice
    const confirmBtn = screen.getByText('Подтвердить');
    fireEvent.click(confirmBtn);

    // Should show error message
    expect(screen.getByText('Ошибка!')).toBeInTheDocument();
    expect(screen.getByText('Это был флаг страны:')).toBeInTheDocument();
    expect(screen.getByText('Afghanistan')).toBeInTheDocument();
  });
});

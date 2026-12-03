import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  createThemeInitScript,
  resolveThemeForHour,
  ThemeProvider,
  useTheme,
} from './ThemeProvider';

function ThemeProbe() {
  const { theme, toggleTheme } = useTheme();
  return (
    <>
      <span data-testid="theme">{theme}</span>
      <button type="button" onClick={toggleTheme}>toggle</button>
    </>
  );
}

describe('resolveThemeForHour', () => {
  it.each([
    [0, 'dark'],
    [5, 'dark'],
    [6, 'light'],
    [10, 'light'],
    [17, 'light'],
    [18, 'dark'],
    [21, 'dark'],
    [23, 'dark'],
  ])('hour %i → %s', (hour, expected) => {
    expect(resolveThemeForHour(hour as number)).toBe(expected);
  });
});

describe('createThemeInitScript', () => {
  it('embeds clock-based resolution for guest pages', () => {
    expect(createThemeInitScript()).toContain('hour >= 6 && hour < 18');
  });

  it('keeps an explicit light default when auto resolution is off (admin)', () => {
    const script = createThemeInitScript('baliwild_admin_theme', false);
    expect(script).not.toContain('hour >= 6');
    expect(script).toContain("'light'");
  });
});

describe('ThemeProvider', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.classList.remove('dark');
    jest.restoreAllMocks();
  });

  it('defaults to light for a daytime visitor with no stored preference', async () => {
    jest.spyOn(Date.prototype, 'getHours').mockReturnValue(10);
    render(
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>
    );

    expect(await screen.findByTestId('theme')).toHaveTextContent('light');
    expect(document.documentElement).not.toHaveClass('dark');
    expect(document.documentElement.style.colorScheme).toBe('light');
  });

  it('defaults to dark for a nighttime visitor with no stored preference', async () => {
    jest.spyOn(Date.prototype, 'getHours').mockReturnValue(21);
    render(
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>
    );

    expect(await screen.findByTestId('theme')).toHaveTextContent('dark');
    expect(document.documentElement).toHaveClass('dark');
    expect(document.documentElement.style.colorScheme).toBe('dark');
  });

  it('respects a stored dark preference regardless of the clock', async () => {
    jest.spyOn(Date.prototype, 'getHours').mockReturnValue(10);
    window.localStorage.setItem('baliwild_theme', 'dark');
    render(
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>
    );

    expect(await screen.findByTestId('theme')).toHaveTextContent('dark');
    expect(document.documentElement).toHaveClass('dark');
  });

  it('persists an explicit toggle', async () => {
    const user = userEvent.setup();
    jest.spyOn(Date.prototype, 'getHours').mockReturnValue(10);
    render(
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>
    );

    await user.click(screen.getByRole('button', { name: 'toggle' }));
    expect(screen.getByTestId('theme')).toHaveTextContent('dark');
    expect(window.localStorage.getItem('baliwild_theme')).toBe('dark');
  });

  it('ignores the clock when autoTheme is disabled', async () => {
    jest.spyOn(Date.prototype, 'getHours').mockReturnValue(21);
    render(
      <ThemeProvider autoTheme={false}>
        <ThemeProbe />
      </ThemeProvider>
    );

    expect(await screen.findByTestId('theme')).toHaveTextContent('light');
    expect(document.documentElement).not.toHaveClass('dark');
  });
});

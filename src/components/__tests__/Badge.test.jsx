import { render, screen } from '@testing-library/react';
import Badge from '../Badge';

describe('Badge', () => {
  it('renders the value with underscores humanized', () => {
    render(<Badge value="IN_PROGRESS" />);
    expect(screen.getByText('IN PROGRESS')).toBeInTheDocument();
  });
  it('falls back to a neutral style for unknown values', () => {
    render(<Badge value="SOMETHING_ELSE" />);
    expect(screen.getByText('SOMETHING ELSE')).toBeInTheDocument();
  });
});

import { render, screen } from '@testing-library/react';
import FormField from '../FormField';

/**
 * SAMPLE UNIT TEST (Vitest + React Testing Library).
 * Pattern: render -> query like a user would -> assert.
 * Run with: npm test
 */
describe('FormField', () => {
  it('renders the label', () => {
    render(<FormField label="Email" registration={{}} />);
    expect(screen.getByText('Email')).toBeInTheDocument();
  });

  it('shows the validation error when provided', () => {
    render(<FormField label="Email" registration={{}} error={{ message: 'Required' }} />);
    expect(screen.getByText('Required')).toBeInTheDocument();
  });
});

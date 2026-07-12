/**
 * REUSABLE FORM FIELD — label + input + error in one component.
 * register comes from React Hook Form; error from formState.errors.
 */
export default function FormField({ label, error, registration, type = 'text', ...rest }) {
  // htmlFor/id link = clicking the label focuses the input (a11y),
  // and tests can use screen.getByLabelText(label)
  const id = `field-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  return (
    <div>
      <label className="label" htmlFor={id}>{label}</label>
      <input id={id} type={type} className="input" {...registration} {...rest} />
      {error && <p className="error-text">{error.message}</p>}
    </div>
  );
}

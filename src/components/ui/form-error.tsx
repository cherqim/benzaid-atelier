export function FieldError({ errors }: { errors?: string[] }) {
  if (!errors?.length) {
    return null;
  }

  return <p className="text-sm text-[var(--color-danger)]">{errors[0]}</p>;
}

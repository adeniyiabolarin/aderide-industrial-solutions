export function cn(
  ...classes: (string | false | null | undefined)[]
) {
  return classes.filter(Boolean).join(" ");
}

export function capitalize(text: string) {
  if (!text) return "";

  return (
    text.charAt(0).toUpperCase() +
    text.slice(1).toLowerCase()
  );
}

export function truncate(
  text: string,
  length = 60
) {
  if (text.length <= length) {
    return text;
  }

  return text.slice(0, length) + "...";
}

export function generateOrderNumber() {
  return Math.floor(
    100000 + Math.random() * 900000
  ).toString();
}
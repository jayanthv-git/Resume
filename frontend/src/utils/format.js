export function formatDate(value) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(new Date(value));
}

export function formatSalary(min, max) {
  const money = (value) => new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(value);
  if (min != null && max != null) return `₹${money(min)} – ₹${money(max)}`;
  if (min != null) return `From ₹${money(min)}`;
  if (max != null) return `Up to ₹${money(max)}`;
  return "Salary not listed";
}

export function label(value = "") {
  return value.toLowerCase().split("_").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(" ");
}

export function isPgUniqueViolation(e) {
  return e && typeof e === "object" && "code" in e && e.code === "23505";
}

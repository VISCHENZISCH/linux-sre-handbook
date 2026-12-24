export const normal = (s: string) => s.toLowerCase().normalize("NFD").replace(/\u00a0/g, " ").replace(/[\u0300-\u036f]/g, "");

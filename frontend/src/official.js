/** Figures published by the Government of India. Each one links to its own release. Add a year here when it is published. */
export const YEARS = [
  { year: 2021, crore: 551, complaints: 262_846 },
  { year: 2022, crore: 2_290, complaints: 694_446 },
  { year: 2023, crore: 7_465, complaints: 1_310_357 },
  { year: 2024, crore: 22_848, complaints: 1_918_835 },
  { year: 2025, crore: 22_495, complaints: 2_402_579 },
];
export const SAVED = { crore: 11_158, complaints: "32.80 lakh" };
export const LOSS_SOURCE = "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2226441";
export const SAVED_SOURCE = "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2287039";
export const SECONDS_EACH = Math.round((365 * 24 * 3600) / YEARS.at(-1).complaints);

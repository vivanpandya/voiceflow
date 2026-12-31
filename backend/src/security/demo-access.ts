import { createHmac, timingSafeEqual } from "node:crypto";

// Approved configuration must be a subset of Google's published regions, excluding
// EEA (including separately coded EU outermost regions), UK and Switzerland.
// Reviewed 2026-12-31. Neither project infers eligibility from a language or locale.
const eligibleCountries = new Set((
  "AD AE AG AI AL AM AO AQ AR AS AU AW AZ BA BB BD BF BH BI BJ BL BM BN BO " +
  "BQ BR BS BT BW BZ CA CC CD CF CG CI CK CL CM CO CR CV CW CX DJ DM DO DZ " +
  "EC EG EH ER ET FJ FK FM FO GA GD GE GG GH GI GL GM GN GQ GS GT GU GW GY " +
  "HM HN HT ID IL IM IN IO IQ JE JM JO JP KE KG KH KI KM KN KR KW KY KZ LA " +
  "LB LC LK LR LS LY MA MC MD ME MG MH MK ML MN MP MR MS MU MV MW MX MY MZ " +
  "NA NC NE NF NG NI NP NR NU NZ OM PA PE PG PH PK PM PN PR PS PW PY QA RS " +
  "RW SA SB SC SD SG SH SL SM SN SO SR SS ST SV SY SZ TC TD TG TH TJ TK TL " +
  "TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS XK " +
  "YE ZA ZM " +
  "ZW"
).trim().split(" "));

export function reviewedCountries(value: string | undefined): string[] {
  const countries = value?.split(",") ?? [];
  return countries.every(code => eligibleCountries.has(code)) ? countries : [];
}

export function hostedStage(platform: string | undefined, stage: string | undefined) {
  return platform === "1" && (stage === "preview" || stage === "production") ? stage : undefined;
}

export function validSessionKey(key: string | undefined): key is string {
  return typeof key === "string" && /^[a-f0-9]{64}$/.test(key);
}

// A short-lived, audience- and stage-bound bearer between the two project origins.
// No personal identifier, access code, IP address or transcript is embedded.
export function issueTicket(key: string, stage: string, audience: string, expires: number) {
  const mac = createHmac("sha256", Buffer.from(key, "hex"))
    .update(["voiceflow-api-v1", stage, audience, String(expires)].join("\n")).digest("hex");
  return expires + "." + mac;
}

export function acceptsTicket(header: string | undefined, key: string, stage: string, audience: string, now: number) {
  const match = /^Bearer (\d{10})\.([a-f0-9]{64})$/.exec(header ?? "");
  if (!match) return false;
  const expires = Number(match[1]);
  if (expires <= now || expires > now + 300) return false;
  const expected = issueTicket(key, stage, audience, expires);
  return timingSafeEqual(Buffer.from(header!.slice(7)), Buffer.from(expected));
}

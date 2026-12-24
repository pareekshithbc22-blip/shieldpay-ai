import { BadgeIndianRupee, ChartCandlestick, FileWarning, HandCoins, IdCard, ListChecks, Network, QrCode, Siren, Users } from "lucide-react";

const ICONS = { arrest: Siren, trading: ChartCandlestick, qr: QrCode, task: ListChecks, mule: BadgeIndianRupee, kyc: IdCard, apk: FileWarning, family: Users, loan: HandCoins, ponzi: Network };

export default function GuideIcon({ id, ...props }) {
  const Icon = ICONS[id];
  return <Icon aria-hidden {...props} />;
}

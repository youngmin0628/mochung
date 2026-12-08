import { Invitation } from "@/components/Invitation";
import { wedding } from "@/data/wedding";

export default function Home() {
  return <Invitation theme={wedding.theme} />;
}

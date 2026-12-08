import { Account } from "@/components/sections/Account";
import { Calendar } from "@/components/sections/Calendar";
import { Cover } from "@/components/sections/Cover";
import { Gallery } from "@/components/sections/Gallery";
import { Guestbook } from "@/components/sections/Guestbook";
import { Greeting } from "@/components/sections/Greeting";
import { Location } from "@/components/sections/Location";
import { Rsvp } from "@/components/sections/Rsvp";
import { Share } from "@/components/sections/Share";

/** 섹션 사이 1px 헤어라인 */
function Divider() {
  return <hr className="mx-8 border-line" />;
}

export default function Home() {
  return (
    <main>
      <Cover />
      <Divider />
      <Greeting />
      <Divider />
      <Calendar />
      <Divider />
      <Gallery />
      <Divider />
      <Location />
      <Divider />
      <Account />
      <Divider />
      <Rsvp />
      <Divider />
      <Guestbook />
      <Divider />
      <Share />
    </main>
  );
}

import { copy } from '@/content';
import type { Lang } from '@/content/lang';
import { Bench } from '@/ui/Bench';
import { Tabs } from '@/ui/Tabs';
import AttackLesson from './AttackLesson';
import PaymentLesson from './PaymentLesson';
import SignatureLesson from './SignatureLesson';

/** Three views of the same network, one at a time. */
export default function NetworkLesson({ lang }: { lang: Lang }) {
  const t = copy[lang];
  return (
    <Bench id="t-red" title={t.signature.chapterHeading} intro={t.signature.chapterIntro} layout="wide" className="network">
      <Tabs label={t.signature.chapterHeading} tabs={[
        { id: 'firma', label: t.signature.tab, content: <SignatureLesson lang={lang} /> },
        { id: 'pago', label: t.payment.tab, content: <PaymentLesson lang={lang} /> },
        { id: 'ataque', label: t.attack.tab, content: <AttackLesson lang={lang} /> },
      ]} />
    </Bench>
  );
}

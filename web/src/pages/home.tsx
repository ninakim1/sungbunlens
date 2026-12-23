import {useState} from 'react';
import {Button} from '@astryxdesign/core/Button';
import {Grid} from '@astryxdesign/core/Grid';
import {Link} from '@astryxdesign/core/Link';
import {HStack, StackItem, VStack} from '@astryxdesign/core/Stack';
import {Heading, Text} from '@astryxdesign/core/Text';
import {Token} from '@astryxdesign/core/Token';
import {split} from '../engine.js';
import {Easy, IngredientInput, Name, Tags, type Ingredient} from '../parts';
import {PageTitle, Site} from '../site';
import {GuideRows, type GuideMeta} from './guides';

const POPULAR = ['나이아신아마이드', '징크옥사이드', '살리실릭애씨드', '세라마이드엔피', '소듐하이알루로네이트'];

/** 전성분 문장을 그대로 두고, 누른 성분만 쉬운 말로 */
function Reader({items}: {items: Ingredient[]}) {
  const [i, setI] = useState(5);
  const x = items[i];
  return (
    <VStack gap={4}>
      <VStack gap={1}>
        <Heading level={2}>성분을 하나 눌러 보세요</Heading>
        <Text as="p" color="secondary">연습용으로 만든 토너의 전성분이에요. 붙여넣은 제품도 이렇게 풀어 드려요.</Text>
      </VStack>
      <Grid columns={{minWidth: 300, max: 2}} gap={8} align="start">
        <Text as="p" size="2xl" color="secondary">
          {items.map((v, n) => (
            <span key={v.name}>
              <Link type="inherit" color={n === i ? 'primary' : 'inherit'} weight={n === i ? 'bold' : 'normal'} hasUnderline={n === i} aria-pressed={n === i} onClick={() => setI(n)}>{v.name}</Link>
              {n < items.length - 1 && ', '}
            </span>
          ))}
        </Text>
        <VStack gap={3} aria-live="polite">
          <Name x={x} />
          <Tags x={x} />
          <Easy x={x} />
        </VStack>
      </Grid>
    </VStack>
  );
}

export default function Home({path, sample, guides}: {path: string; sample: Ingredient[]; guides: GuideMeta[]}) {
  const [text, setText] = useState('');
  const [err, setErr] = useState('');
  const go = () => {
    const n = split(text);
    if (!n.length) return setErr('전성분이나 성분 이름을 먼저 넣어 주세요.');
    if (n.length === 1) { location.href = `/dict.html?q=${encodeURIComponent(n[0])}`; return; }
    try { sessionStorage.setItem('sl-in', text); location.href = '/check.html'; }
    catch { location.href = `/check.html?i=${encodeURIComponent(text)}`; }
  };
  return (
    <Site path={path}>
      <VStack gap={10}>
        <VStack gap={5}>
          <PageTitle title="전성분을 붙여넣으면 쉬운 말로 풀어 드려요">
            성분마다 어떤 역할로 들어갔는지, 확인할 점은 무엇인지 알려 드려요. 성분 이름 하나만 적어도 찾아 드려요.
          </PageTitle>
          <IngredientInput
            label="전성분 또는 성분 이름"
            isLabelHidden
            rows={4}
            value={text}
            onChange={v => { setText(v); setErr(''); }}
            error={err}
            placeholder="정제수, 글리세린, 나이아신아마이드…"
            submit={<><StackItem size="fill" /><Button label="분석하기" variant="primary" onClick={go} /></>}
          />
          <HStack gap={2} wrap="wrap" vAlign="center">
            <Text type="supporting">자주 찾는 성분</Text>
            {POPULAR.map(n => <Token key={n} label={n} href={`/dict.html?q=${encodeURIComponent(n)}`} />)}
          </HStack>
        </VStack>
        <Reader items={sample} />
        <VStack gap={3}>
          <HStack vAlign="center" gap={3}>
            <StackItem size="fill"><Heading level={2}>성분 가이드</Heading></StackItem>
            <Link href="/guide.html">전체 보기</Link>
          </HStack>
          <GuideRows guides={guides} />
        </VStack>
      </VStack>
    </Site>
  );
}

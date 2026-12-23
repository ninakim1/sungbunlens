import {Fragment, useState} from 'react';
import {Button} from '@astryxdesign/core/Button';
import {Divider} from '@astryxdesign/core/Divider';
import {Link} from '@astryxdesign/core/Link';
import {HStack, StackItem, VStack} from '@astryxdesign/core/Stack';
import {Heading, Text} from '@astryxdesign/core/Text';
import {Token} from '@astryxdesign/core/Token';
import {split} from '../engine.js';
import {Easy, IngredientInput, Name, Tags, type Ingredient} from '../parts';
import {Site} from '../site';
import {Water} from '../water';
import {GuideRows, type GuideMeta} from './guides';

const POPULAR = ['나이아신아마이드', '징크옥사이드', '살리실릭애씨드', '세라마이드엔피', '소듐하이알루로네이트'];

/** 풀기 전 전성분과 풀린 설명을 물 위의 판 하나에. 성분을 누르면 물이 잠깐 일렁임 */
function Reader({items}: {items: Ingredient[]}) {
  const [i, setI] = useState(5);
  const x = items[i];
  return (
    <section className="hero-stage">
      <Water stir={i} />
      <div className="clear">
        <VStack gap={4}>
          <VStack gap={1}>
            <Heading level={2}>성분을 하나 눌러 보세요</Heading>
            <Text type="supporting">연습용으로 만든 토너의 전성분이에요.</Text>
          </VStack>
          <Text as="p" size="xl" color="secondary">
            {items.map((v, n) => (
              <Fragment key={v.name}><span className="word">
                <Link type="inherit" color={n === i ? 'accent' : 'inherit'} weight={n === i ? 'semibold' : 'normal'} hasUnderline={n === i} aria-pressed={n === i} onClick={() => setI(n)}>{v.name}</Link>
                {n < items.length - 1 && ','}
              </span>{' '}</Fragment>
            ))}
          </Text>
          <Divider />
          <div className="answer" aria-live="polite">
            <VStack gap={3}>
              <Name x={x} />
              <Tags x={x} />
              <Easy x={x} />
            </VStack>
          </div>
        </VStack>
      </div>
    </section>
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
  const hero = (
    <div className="hero">
      <div className="hero-grid">
        <VStack gap={5}>
          <VStack gap={3}>
            <Heading level={1} type="display-1">전성분을 붙여넣으면 쉬운 말로 풀어 드려요</Heading>
            <Text as="p" type="large" weight="normal" color="secondary">성분마다 하는 일과 확인할 점을 알려 드려요. 이름 하나만 적어도 찾아 드려요.</Text>
          </VStack>
          <IngredientInput
            label="전성분 또는 성분 이름"
            isLabelHidden
            rows={4}
            value={text}
            onChange={v => { setText(v); setErr(''); }}
            error={err}
            placeholder="정제수, 글리세린, 나이아신아마이드…"
            submit={<><StackItem size="fill" /><Button label="분석하기" variant="primary" size="lg" className="go" onClick={go} /></>}
          />
          <HStack gap={2} wrap="wrap" vAlign="center">
            <Text type="supporting">자주 찾는 성분</Text>
            {POPULAR.map(n => <Token key={n} label={n} href={`/dict.html?q=${encodeURIComponent(n)}`} />)}
          </HStack>
        </VStack>
        <Reader items={sample} />
      </div>
    </div>
  );
  return (
    <Site path={path} hero={hero}>
      <VStack gap={6} style={{paddingBlock: 'calc(var(--spacing-12) * 1.5)'}}>
        <HStack vAlign="end" gap={3} className="guide-head">
          <StackItem size="fill"><Heading level={2} type="display-2">성분 가이드</Heading></StackItem>
          <Link href="/guide.html">전체 보기</Link>
        </HStack>
        <GuideRows guides={guides} />
      </VStack>
    </Site>
  );
}

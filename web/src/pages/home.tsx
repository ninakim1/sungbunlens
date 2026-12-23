import {Fragment, useState} from 'react';
import {Button} from '@astryxdesign/core/Button';
import {Link} from '@astryxdesign/core/Link';
import {List, ListItem} from '@astryxdesign/core/List';
import {HStack, StackItem, VStack} from '@astryxdesign/core/Stack';
import {Heading, Text} from '@astryxdesign/core/Text';
import {TextInput} from '@astryxdesign/core/TextInput';
import {Token} from '@astryxdesign/core/Token';
import {ALT} from '../alt';
import {Easy, Name, Tags, type Ingredient} from '../parts';
import {Band, Eyebrow, Site} from '../site';
import {GuideTabs, LeadAndList, PhotoCards, type GuideMeta} from './guides';

const TOP = [['나이아신아마이드', 'Niacinamide', '기능성 원료'], ['징크옥사이드', 'Zinc Oxide', '무기자차'], ['소듐하이알루로네이트', 'Sodium Hyaluronate', '히알루론산'], ['살리실릭애씨드', 'Salicylic Acid', 'BHA'], ['세라마이드엔피', 'Ceramide NP', '세라마이드']];
const find = (n: string) => `/dict.html?q=${encodeURIComponent(n)}`;

function Search() {
  const [q, setQ] = useState('');
  const go = () => { location.href = q.trim() ? find(q.trim()) : '/dict.html'; };
  return (
    <VStack gap={3}>
      <div className="search">
        <TextInput type="search" size="lg" width="100%" label="성분 검색" isLabelHidden startIcon="search" placeholder="성분명 또는 영문 INCI 검색" value={q} onChange={setQ} onEnter={go} />
        <Button size="lg" variant="primary" className="go" label="성분분석 바로가기" href="/check.html" />
      </div>
      <HStack gap={2} wrap="wrap" vAlign="center">
        <Text type="supporting">{ALT === 1 ? 'POPULAR:' : '자주 찾는 성분'}</Text>
        {(ALT === 1 ? [TOP[0], TOP[1], TOP[3], TOP[4]] : TOP).map(([n]) => <Token key={n} label={n} href={find(n)} />)}
      </HStack>
    </VStack>
  );
}

/** alt1: Stitch의 자주 찾는 성분 판 */
const TopList = () => (
  <div className="box" style={{padding: 24}}>
    <VStack gap={3}>
      <HStack vAlign="end"><StackItem size="fill"><VStack gap={0}><Eyebrow>INGREDIENT INDEX</Eyebrow><Heading level={2}>자주 찾는 성분</Heading></VStack></StackItem><Link href="/dict.html" type="supporting">성분사전 검색</Link></HStack>
      <List hasDividers edge="outset">
        {TOP.map(([n, e, t], i) => (
          <ListItem key={n} href={find(n)} startContent={<Text type="supporting" color="accent" hasTabularNumbers>{`0${i + 1}`}</Text>}
            label={<Text weight="bold">{n}</Text>} description={<Text type="supporting">{e.toUpperCase()}</Text>} endContent={<Text type="supporting" color="accent" weight="bold">{t}</Text>} />
        ))}
      </List>
    </VStack>
  </div>
);

/** alt2: 파란 면의 전성분에서 하나를 누르면 옆 흰 면에 쉬운 말로 */
function Reader({items}: {items: Ingredient[]}) {
  const [i, setI] = useState(5);
  return (
    <section className="reader" aria-label="전성분 읽기 예시">
      <div className="reader-raw">
        <p>
          {items.map((v, n) => (
            <Fragment key={v.name}><span><button type="button" aria-pressed={n === i} onClick={() => setI(n)}>{v.name}</button>{n < items.length - 1 && ','}</span>{' '}</Fragment>
          ))}
        </p>
        <small>연습용으로 만든 토너의 전성분이에요. 성분을 눌러 보세요.</small>
      </div>
      <div className="reader-easy" aria-live="polite"><VStack gap={3}><Name x={items[i]} /><Tags x={items[i]} /><Easy x={items[i]} /></VStack></div>
    </section>
  );
}

export default function Home({path, sample, guides}: {path: string; sample: Ingredient[]; guides: GuideMeta[]}) {
  const [tag, setTag] = useState('전체');
  const order = ['g1', 'g7', 'g2', 'g3', 'g4', 'g5'];
  const first = order.map(id => guides.find(g => g.id === id)!);
  if (ALT === 2) {
    return (
      <Site path={path}>
        <Band white>
          <VStack gap={8}>
            <div className="hero2">
              <h1 className="big">보기 어려운 화장품 성분,<br />쉬운 말로 봐요</h1>
              <VStack gap={4}>
                <Text as="p" type="large" weight="normal" color="secondary">전성분을 붙여넣거나 이름을 검색하면 역할과 확인할 점을 알려 드려요.</Text>
                <Search />
              </VStack>
            </div>
            <Reader items={sample} />
          </VStack>
        </Band>
        <Band>
          <VStack gap={8} style={{paddingBlock: 48}}>
            <HStack vAlign="end" gap={3}><StackItem size="fill"><Heading level={2} type="display-2">성분 가이드</Heading></StackItem><Link href="/guide.html">전체 보기</Link></HStack>
            <LeadAndList guides={first} />
          </VStack>
        </Band>
      </Site>
    );
  }
  const shown = tag === '전체' ? first : guides.filter(g => g.tag === tag);
  return (
    <Site path={path}>
      <Band white>
        <div className="split stretch">
          <VStack gap={8} vAlign="between">
            <VStack gap={3}>
              <Eyebrow>SUNGBUN LENS / COSMETIC INGREDIENT INDEX</Eyebrow>
              <Heading level={1} type="display-1">보기 어려운 화장품 성분,<br />검색만 하면 쉬운 말로 볼 수 있어요.</Heading>
              <Text as="p" type="large" weight="normal" color="secondary">복잡한 영문 표기와 화학 명칭을 일상 언어로 풀어 드려요. 전성분을 붙여넣거나 성분명을 검색해 성분의 역할과 확인할 점을 바로 살펴보세요.</Text>
            </VStack>
            <Search />
          </VStack>
          <TopList />
        </div>
      </Band>
      <Band>
        <VStack gap={6}>
          <HStack vAlign="end" gap={4} wrap="wrap">
            <StackItem size="fill"><VStack gap={0}><Eyebrow>INGREDIENT GUIDE</Eyebrow><Heading level={2} type="display-3">성분 가이드</Heading></VStack></StackItem>
            <Link href="/guide.html" color="primary" weight="bold">전체보기</Link>
          </HStack>
          <GuideTabs guides={guides} value={tag} onChange={setTag} />
          <PhotoCards guides={shown} />
        </VStack>
      </Band>
    </Site>
  );
}

import {useEffect, useMemo, useRef, useState} from 'react';
import {Button} from '@astryxdesign/core/Button';
import {useMediaQuery} from '@astryxdesign/core/hooks';
import {InfoTip} from '@astryxdesign/core/InfoTip';
import {List, ListItem} from '@astryxdesign/core/List';
import {HStack, StackItem, VStack} from '@astryxdesign/core/Stack';
import {pixel, proportional, Table, type TableColumn} from '@astryxdesign/core/Table';
import {Heading, Text} from '@astryxdesign/core/Text';
import {analyze, compare, DISC, load, track, view} from '../engine.js';
import {Easy, HowTo, IngredientInput, Name, Tags, type Ingredient} from '../parts';
import {ALT} from '../alt';
import {Band, PageTitle, Site} from '../site';

type Group = {id: string; name: string; label: string; a: number; b: number; both: string[]; onlyA: string[]; onlyB: string[]};
type Item = {id: string; name: string; a: string; b: string; differs: boolean};
type Pair = {id: string; no: number; a?: Ingredient; b?: Ingredient};

const itemCol = (who: string, k: 'a' | 'b'): TableColumn<Item> => ({key: k, header: who, width: proportional(1, {minWidth: 84}), renderCell: r => <Text weight={r.differs ? 'bold' : 'normal'}>{r[k]}</Text>});
const Cell = ({x}: {x?: Ingredient}) => (x ? <VStack gap={1}><HStack gap={2} vAlign="start"><StackItem size="fill"><Name x={x} /></StackItem><Tags x={x} /></HStack><Easy x={x} /></VStack> : null);

function Bars({groups, max}: {groups: Group[]; max: number}) {
  const meter = (g: Group, k: 'a' | 'b') => (
    <div>
      <Text type="supporting" className="phone">제품 {k.toUpperCase()}</Text>
      <div className={`meter ${k}`} aria-label={`제품 ${k.toUpperCase()} ${g[k]}개`} role="img">
        {k === 'a' && <span className="n"><Text type="supporting" color="primary" hasTabularNumbers>{g.a}개</Text></span>}
        <span className="track"><i style={{width: `${(g[k] / max) * 100}%`}} /></span>
        {k === 'b' && <span className="n"><Text type="supporting" color="primary" hasTabularNumbers>{g.b}개</Text></span>}
      </div>
    </div>
  );
  return (
    <div className="box bars">
      <div className="bar-row desk" style={{background: 'var(--color-background-muted)', borderBlockEnd: '1px solid var(--color-border)', paddingBlock: 12}}>
        <Text weight="bold" justify="end" display="block">제품 A</Text><Text weight="bold" justify="center" display="block">성분 분류</Text><Text weight="bold">제품 B</Text>
      </div>
      {groups.map(g => (
        <details key={g.id}>
          <summary><div className="bar-row">{meter(g, 'a')}<div className="mid"><VStack gap={0}><Text size="lg" weight="bold">{g.name}</Text><Text type="supporting">{g.label}</Text></VStack></div>{meter(g, 'b')}</div></summary>
          <div style={{padding: '0 24px 20px'}}>
            <VStack gap={1}>{([['공통', g.both], ['A에만', g.onlyA], ['B에만', g.onlyB]] as const).map(([t, l]) => <Text as="p" key={t}><b>{t}</b> {l.join(', ') || '없음'}</Text>)}</VStack>
          </div>
        </details>
      ))}
    </div>
  );
}

export default function Compare({path}: {path: string}) {
  const [ta, setA] = useState('');
  const [tb, setB] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<{a: any[]; b: any[]} | null>(null);
  const isPhone = useMediaQuery('(max-width: 768px)', true);
  const out = useRef<HTMLDivElement>(null);
  // 결과가 화면에 그려진 뒤 그 위치로 이동
  useEffect(() => { if (res) out.current?.scrollIntoView({block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'}); }, [res]);
  const run = async () => {
    setBusy(true);
    try {
      await load();
      const a = analyze(ta), b = analyze(tb);
      if (!a.length || !b.length) return setErr('두 제품의 전성분을 모두 넣어 주세요.');
      track(a.concat(b));
      setRes({a, b});
    } catch {
      setErr('성분 사전을 불러오지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요.');
    } finally {
      setBusy(false);
    }
  };
  const c = useMemo(() => (res ? compare(res.a, res.b) : null), [res]);
  const pairs = useMemo<Pair[]>(() => (res ? Array.from({length: Math.max(res.a.length, res.b.length)}, (_, i) => ({
    id: String(i), no: i + 1, a: res.a[i] && (view(res.a[i]) as Ingredient), b: res.b[i] && (view(res.b[i]) as Ingredient),
  })) : []), [res]);
  const h2 = ALT === 2 ? 'display-3' as const : undefined;
  return (
    <Site path={path}>
      <Band white line>
        <VStack gap={6}>
          <PageTitle eyebrow="INGREDIENT COMPARISON" title="비교하기">비교할 두 화장품의 전성분을 A, B 칸에 각각 붙여넣고 비교하기를 누르면 분류별 성분 개수와 전성분별 쉬운 설명을 나란히 보여 드려요.</PageTitle>
          <div className="box half">
            <IngredientInput label="제품 A 전성분" value={ta} onChange={v => { setA(v); setErr(''); }} placeholder="제품 A의 전성분을 쉼표로 구분해 붙여넣으세요" />
            <IngredientInput label="제품 B 전성분" tone="b" value={tb} onChange={v => { setB(v); setErr(''); }} placeholder="제품 B의 전성분을 쉼표로 구분해 붙여넣으세요" />
          </div>
          <VStack gap={2} hAlign={ALT === 2 ? 'start' : 'center'}>
            <Button className="go" size="lg" label="비교하기" variant="primary" isLoading={busy} onClick={run} />
            <Text role="alert" style={{color: 'var(--color-text-error)'}}>{err}</Text>
          </VStack>
          <HowTo steps={[
            ['전성분 넣기', '두 제품의 전성분을 A, B 칸에 각각 붙여넣거나 사진으로 넣어요.'],
            ['분류별 개수', '분류를 누르면 공통 성분과 한쪽에만 있는 성분이 보여요.'],
            ['주요 항목', '두 제품이 다른 항목은 굵게 표시돼요.'],
            ['함량', '함량은 비교하지 않아요. 어느 제품이 더 좋다는 판단이 아니에요.'],
          ]} />
        </VStack>
      </Band>
      {c && res && (
        <div ref={out} style={{scrollMarginTop: 48}}>
          <Band>
            <VStack gap={10}>
              <VStack gap={4}>
                <VStack gap={1}>
                  <HStack gap={1} vAlign="center">
                    <Heading level={2} type={h2}>분류별 성분 개수</Heading>
                    <InfoTip label="계산 방법" content="전성분의 각 성분을 제품 종류에 맞는 분류(보습·유분·향 등)로 나눠 개수를 셌어요. 한 성분이 두 분류에 들 수도 있어요. 함량은 비교하지 않아요. 1% 이하 성분과 향료·색소는 순서를 바꿔 적을 수 있어서, 순서로 함량을 추정하면 같은 제품도 다르게 나올 수 있기 때문이에요." />
                  </HStack>
                  <Text as="p" color="secondary">막대를 누르면 해당 성분이 보여요.</Text>
                </VStack>
                <Bars groups={c.groups} max={c.max} />
              </VStack>
              <VStack gap={4}>
                <Heading level={2} type={h2}>주요 항목 비교</Heading>
                <div className="box cut"><Table<Item> data={c.items} idKey="id" columns={[{key: 'name', header: '항목', width: proportional(1), renderCell: r => <Text color="secondary">{r.name}</Text>}, itemCol('제품 A', 'a'), itemCol('제품 B', 'b')]} /></div>
              </VStack>
              <VStack gap={4}>
                <Heading level={2} type={h2}>전성분 상세 비교</Heading>
                <div className="box cut">
                  {isPhone ? (
                    <List hasDividers edge="padded">
                      {pairs.map(p => (
                        <ListItem key={p.id} align="start" label={
                          <VStack gap={4}>
                            {(['a', 'b'] as const).map(k => p[k] && <VStack key={k} gap={1}><Text type="supporting">제품 {k.toUpperCase()}의 {p.no}번째</Text><Cell x={p[k]} /></VStack>)}
                          </VStack>
                        } />
                      ))}
                    </List>
                  ) : (
                    <Table<Pair> data={pairs} idKey="id" verticalAlign="top" dividers="grid" columns={[
                      {key: 'no', header: '순서', width: pixel(72), renderCell: p => <Text color="secondary" hasTabularNumbers>{p.no}</Text>},
                      {key: 'a', header: `제품 A 전성분 ${res.a.length}개`, width: proportional(1), renderCell: p => <Cell x={p.a} />},
                      {key: 'b', header: `제품 B 전성분 ${res.b.length}개`, width: proportional(1), renderCell: p => <Cell x={p.b} />},
                    ]} />
                  )}
                </div>
              </VStack>
              <Text as="p" type="supporting">{DISC}</Text>
            </VStack>
          </Band>
        </div>
      )}
    </Site>
  );
}

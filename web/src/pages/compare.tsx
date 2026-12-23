import {useEffect, useMemo, useRef, useState} from 'react';
import {Button} from '@astryxdesign/core/Button';
import {Grid} from '@astryxdesign/core/Grid';
import {useMediaQuery} from '@astryxdesign/core/hooks';
import {InfoTip} from '@astryxdesign/core/InfoTip';
import {List, ListItem} from '@astryxdesign/core/List';
import {ProgressBar} from '@astryxdesign/core/ProgressBar';
import {HStack, VStack} from '@astryxdesign/core/Stack';
import {pixel, proportional, Table, useTableRowExpansion, type TableColumn} from '@astryxdesign/core/Table';
import {Heading, Text} from '@astryxdesign/core/Text';
import {analyze, compare, DISC, load, track, view} from '../engine.js';
import {Easy, HowTo, IngredientInput, Name, Tags, type Ingredient} from '../parts';
import {anchor, PageTitle, Site} from '../site';

type Group = {id: string; name: string; label: string; a: number; b: number; both: string[]; onlyA: string[]; onlyB: string[]};
type Item = {id: string; name: string; a: string; b: string; differs: boolean};
type Pair = {id: string; no: number; a?: Ingredient; b?: Ingredient};

const bar = (who: string, k: 'a' | 'b', max: number): TableColumn<Group> => ({
  key: k, header: who, width: proportional(1, {minWidth: 84}),
  renderCell: g => <VStack gap={1}><Text hasTabularNumbers>{g[k]}개</Text><ProgressBar label={`${who} ${g.name}`} isLabelHidden value={g[k]} max={max} variant={k === 'a' ? 'accent' : 'neutral'} /></VStack>,
});
const itemCol = (who: string, k: 'a' | 'b'): TableColumn<Item> => ({key: k, header: who, width: proportional(1, {minWidth: 84}), renderCell: r => <Text weight={r.differs ? 'bold' : 'normal'}>{r[k]}</Text>});
const Cell = ({x}: {x?: Ingredient}) => (x ? <VStack gap={2}><Name x={x} /><Tags x={x} /><Easy x={x} /></VStack> : null);

function Bars({groups, max}: {groups: Group[]; max: number}) {
  const [open, setOpen] = useState<Set<string>>(new Set());
  const expand = useTableRowExpansion<Group>({
    expandedKeys: open,
    onToggle: k => setOpen(p => { const n = new Set(p); if (!n.delete(k)) n.add(k); return n; }),
    getRowKey: g => g.id,
    getRowLabel: g => g.name,
    hasRowClickExpansion: true,
    renderExpanded: g => (
      <VStack gap={1}>
        {([['공통', g.both], ['A에만', g.onlyA], ['B에만', g.onlyB]] as const).map(([t, l]) => <Text as="p" key={t}><b>{t}</b> {l.join(', ') || '없음'}</Text>)}
      </VStack>
    ),
  });
  const columns: TableColumn<Group>[] = [
    {key: 'name', header: '분류', width: proportional(1, {minWidth: 110}), renderCell: g => <VStack gap={0}><Text weight="semibold">{g.name}</Text><Text type="supporting">{g.label}</Text></VStack>},
    bar('제품 A', 'a', max), bar('제품 B', 'b', max),
  ];
  return <Table data={groups} columns={columns} idKey="id" hasHover verticalAlign="top" plugins={{expand}} />;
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
  return (
    <Site path={path}>
      <VStack gap={8}>
        <VStack gap={5}>
          <PageTitle title="비교하기">두 화장품의 전성분을 넣으면 분류별 성분 개수와 성분별 쉬운 설명을 나란히 보여 드려요.</PageTitle>
          <Grid columns={{minWidth: 300, max: 2}} gap={5}>
            <IngredientInput label="제품 A 전성분" value={ta} onChange={v => { setA(v); setErr(''); }} placeholder="A의 전성분" />
            <IngredientInput label="제품 B 전성분" value={tb} onChange={v => { setB(v); setErr(''); }} placeholder="B의 전성분" />
          </Grid>
          <VStack gap={2}>
            <HStack><Button label="비교하기" variant="primary" isLoading={busy} onClick={run} /></HStack>
            <Text role="alert" style={{color: 'var(--color-text-error)'}}>{err}</Text>
          </VStack>
          <HowTo steps={[
            ['전성분 넣기', '두 제품의 전성분을 A, B 칸에 각각 붙여넣거나 사진으로 넣어요.'],
            ['분류별 개수', '분류를 누르면 공통 성분과 한쪽에만 있는 성분이 보여요.'],
            ['주요 항목', '두 제품이 다른 항목은 굵게 표시돼요.'],
            ['함량', '함량은 비교하지 않아요. 어느 제품이 더 좋다는 판단이 아니에요.'],
          ]} />
        </VStack>
        {c && res && (
          <VStack gap={8} ref={out} style={anchor}>
            <VStack gap={3}>
              <HStack gap={1} vAlign="center">
                <Heading level={2}>분류별 성분 개수</Heading>
                <InfoTip label="계산 방법" content="전성분의 각 성분을 제품 종류에 맞는 분류(보습·유분·향 등)로 나눠 개수를 셌어요. 한 성분이 두 분류에 들 수도 있어요. 함량은 비교하지 않아요. 1% 이하 성분과 향료·색소는 순서를 바꿔 적을 수 있어서, 순서로 함량을 추정하면 같은 제품도 다르게 나올 수 있기 때문이에요." />
              </HStack>
              <Bars groups={c.groups} max={c.max} />
            </VStack>
            <VStack gap={3}>
              <Heading level={2}>주요 항목 비교</Heading>
              <Table<Item> data={c.items} idKey="id" columns={[{key: 'name', header: '항목', width: proportional(1), renderCell: r => <Text color="secondary">{r.name}</Text>}, itemCol('제품 A', 'a'), itemCol('제품 B', 'b')]} />
            </VStack>
            <VStack gap={3}>
              <Heading level={2}>전성분 상세 비교</Heading>
              {isPhone ? (
                <List hasDividers edge="flush">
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
                  {key: 'no', header: '순서', width: pixel(80), renderCell: p => <Text color="secondary" hasTabularNumbers>{p.no}</Text>},
                  {key: 'a', header: `제품 A (${res.a.length}개)`, width: proportional(1), renderCell: p => <Cell x={p.a} />},
                  {key: 'b', header: `제품 B (${res.b.length}개)`, width: proportional(1), renderCell: p => <Cell x={p.b} />},
                ]} />
              )}
            </VStack>
            <Text as="p" type="supporting">{DISC}</Text>
          </VStack>
        )}
      </VStack>
    </Site>
  );
}

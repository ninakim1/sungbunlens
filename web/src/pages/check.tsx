import {useEffect, useMemo, useRef, useState} from 'react';
import {Button} from '@astryxdesign/core/Button';
import {EmptyState} from '@astryxdesign/core/EmptyState';
import {useMediaQuery} from '@astryxdesign/core/hooks';
import {InfoTip} from '@astryxdesign/core/InfoTip';
import {List} from '@astryxdesign/core/List';
import {HStack, StackItem, VStack} from '@astryxdesign/core/Stack';
import {pixel, proportional, Table, useTableRowExpansion, type TableColumn} from '@astryxdesign/core/Table';
import {Tab, TabList} from '@astryxdesign/core/TabList';
import {Heading, Text} from '@astryxdesign/core/Text';
import {analyze, DISC, inTab, load, summary, TABS, track, view} from '../engine.js';
import {Easy, HowTo, IngredientInput, MobileRow, Name, Official, Tags, type Ingredient} from '../parts';
import {ALT} from '../alt';
import {Band, PageTitle, Site} from '../site';

export type Row = {id: string; no: number; v: Ingredient} & Record<string, unknown>;

export const nameCol: TableColumn<Row> = {key: 'name', header: '성분', width: proportional(4), renderCell: r => <Name x={r.v} />};
export const tagCol: TableColumn<Row> = {key: 'tags', header: '주요 역할', width: proportional(3), renderCell: r => <Tags x={r.v} />};
export const easyCol: TableColumn<Row> = {key: 'easy', header: '쉬운 설명', width: proportional(8), renderCell: r => <Easy x={r.v} />};
const noCol: TableColumn<Row> = {key: 'no', header: '순서', width: pixel(80), renderCell: r => <Text color="secondary" hasTabularNumbers>{r.no}</Text>};

/** 넓은 화면은 표, 휴대폰은 목록. 줄을 누르면 식약처 정보 */
export function IngredientRows({rows, hasNumber}: {rows: Row[]; hasNumber?: boolean}) {
  const isPhone = useMediaQuery('(max-width: 768px)', true);
  const [open, setOpen] = useState<Set<string>>(new Set());
  const expand = useTableRowExpansion<Row>({
    expandedKeys: open,
    onToggle: k => setOpen(p => { const n = new Set(p); if (!n.delete(k)) n.add(k); return n; }),
    getRowKey: r => r.id,
    getRowLabel: r => r.v.name,
    renderExpanded: r => <Official x={r.v} />,
    getIsItemExpandable: r => !!r.v.std,
    hasRowClickExpansion: true,
  });
  if (isPhone) return <List hasDividers edge="padded">{rows.map(r => <MobileRow key={r.id} x={r.v} no={hasNumber ? r.no : undefined} />)}</List>;
  return <Table data={rows} columns={hasNumber ? [noCol, nameCol, tagCol, easyCol] : [nameCol, tagCol, easyCol]} idKey="id" verticalAlign="top" hasHover plugins={{expand}} />;
}

export default function Check({path}: {path: string}) {
  const [text, setText] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [found, setFound] = useState<any[] | null>(null);
  const [tab, setTab] = useState('전체');
  const out = useRef<HTMLDivElement>(null);

  // 결과가 화면에 그려진 뒤 그 위치로 이동
  useEffect(() => { if (found) out.current?.scrollIntoView({block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'}); }, [found]);
  const run = async (t: string) => {
    setBusy(true);
    try {
      await load();
      const a = analyze(t);
      if (!a.length) return setErr('전성분을 먼저 붙여넣어 주세요.');
      track(a);
      setTab('전체');
      setFound(a);
    } catch {
      setErr('성분 사전을 불러오지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요.');
    } finally {
      setBusy(false);
    }
  };
  useEffect(() => {
    let t = new URLSearchParams(location.search).get('i');
    try { t ??= sessionStorage.getItem('sl-in'); sessionStorage.removeItem('sl-in'); } catch {}
    if (t) { setText(t); void run(t); }
  }, []);

  const rows = useMemo<Row[]>(() => (found ?? []).map((x, i) => ({id: String(i), no: i + 1, x, v: view(x) as Ingredient})), [found]);
  const shown = rows.filter(r => inTab(r.x, tab));

  const items: string[][] = found ? summary(found) : [];
  return (
    <Site path={path}>
      <Band white line>
        <VStack gap={6}>
          <PageTitle eyebrow="INGREDIENT ANALYZER" title="전성분 분석">제품의 전성분 표기를 그대로 붙여넣으면, 성분마다 어떤 역할로 들어갔는지와 확인할 점을 쉬운 말로 정리해 드려요.</PageTitle>
          <div className="box">
            <IngredientInput
              label="전성분 입력"
              value={text}
              onChange={v => { setText(v); setErr(''); }}
              error={err}
              placeholder="전성분을 쉼표로 구분해 붙여넣거나 이미지로 불러오세요"
              submit={<Button className="go" label="성분 해석하기" variant="primary" isLoading={busy} onClick={() => run(text)} />}
            />
          </div>
          <HowTo steps={[
            ['전성분 복사', '쇼핑몰 상세페이지나 제품 뒷면의 전성분을 그대로 복사해요. 함량 표기(예: 30,000ppm)가 붙어 있어도 괜찮아요.'],
            ['사진으로 넣기', '전성분 사진을 붙여넣거나 불러오면 글자를 읽어 입력칸에 채워 드려요. 틀린 글자는 고친 뒤 눌러 주세요.'],
            ['성분 해석하기', '자외선 차단 방식, 각질 케어 성분, 기능성 원료, 알레르기 유발 성분, 발효 유래 성분이 한 번에 나와요.'],
            ['성분 눌러 보기', '표의 성분을 누르면 식약처 공개 정보가 보여요. 틀린 정보는 화면 오른쪽 아래 오류 신고로 알려 주세요.'],
          ]} />
        </VStack>
      </Band>
      {found && (
        <div ref={out} style={{scrollMarginTop: 48}}>
          <Band>
            <VStack gap={8}>
              <VStack gap={4}>
                <VStack gap={1}>
                  <HStack vAlign="center"><StackItem size="fill"><Heading level={2} type={ALT === 2 ? 'display-3' : undefined}>{ALT === 2 ? `성분 ${found.length}개를 읽었어요` : '분석 요약'}</Heading></StackItem>{ALT === 1 && <Text type="supporting" color="accent" weight="medium">{found.length} INGREDIENTS</Text>}</HStack>
                  <Text as="p" type="supporting">완제품의 효능·효과가 아니라, 성분 하나하나의 일반적인 특성을 기준으로 정리한 참고 안내예요.</Text>
                </VStack>
                <dl className={ALT === 2 ? 'facts' : 'cards5'}>
                  {items.map(([k, v]) => (
                    <div key={k}><dt><Text type="supporting" weight={ALT === 1 ? 'bold' : 'normal'}>{k}</Text></dt><dd><Text size="xl" weight="bold" color={v === '없음' ? 'secondary' : 'primary'}>{v}</Text></dd></div>
                  ))}
                </dl>
              </VStack>
              <VStack gap={4}>
                <VStack gap={1}>
                  <HStack gap={1} vAlign="center">
                    <Heading level={2} type={ALT === 2 ? 'display-3' : undefined}>전성분 해석</Heading>
                    <InfoTip label="순서 기준" content="전성분은 많이 들어간 순서로 적어요. 다만 1% 이하 성분과 향료·색소는 순서와 상관없이 적을 수 있어요." />
                  </HStack>
                  <Text as="p" type="supporting">전성분을 표기 순서대로 풀이한 참고 정보예요. 제품의 실제 사용 결과나 안전성을 보장하지 않아요.</Text>
                </VStack>
                <TabList value={tab} onChange={setTab} hasDivider edge="outset">
                  {TABS.map((t: string) => <Tab key={t} value={t} label={`${t} ${rows.filter(r => inTab(r.x, t)).length}`} />)}
                </TabList>
                <div className="box cut">{shown.length ? <IngredientRows rows={shown} hasNumber /> : <EmptyState isCompact title="해당하는 성분이 없어요" />}</div>
              </VStack>
              <Text as="p" type="supporting">{DISC}</Text>
            </VStack>
          </Band>
        </div>
      )}
    </Site>
  );
}

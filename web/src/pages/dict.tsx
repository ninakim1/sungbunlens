import {useEffect, useMemo, useState} from 'react';
import {EmptyState} from '@astryxdesign/core/EmptyState';
import {Pagination} from '@astryxdesign/core/Pagination';
import {Selector} from '@astryxdesign/core/Selector';
import {HStack, StackItem, VStack} from '@astryxdesign/core/Stack';
import {Tab, TabList} from '@astryxdesign/core/TabList';
import {Text} from '@astryxdesign/core/Text';
import {TextInput} from '@astryxdesign/core/TextInput';
import {CATS, dict, load} from '../engine.js';
import {Band, PageTitle, Site} from '../site';
import {IngredientRows, type Row} from './check';

const PER = 30;

export default function Dict({path, count}: {path: string; count: number}) {
  const [ready, setReady] = useState<'' | 'ok' | 'fail'>('');
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('전체');
  const [sort, setSort] = useState('ko');
  const [page, setPage] = useState(1);
  useEffect(() => {
    const p = new URLSearchParams(location.search).get('q');
    if (p) setQ(p);
    load().then(() => setReady('ok'), () => setReady('fail'));
  }, []);
  const r = useMemo(() => (ready === 'ok' ? dict(q, cat, sort) : null), [ready, q, cat, sort]);
  const rows: Row[] = (r?.rows ?? []).slice((page - 1) * PER, page * PER).map((v: any) => ({id: v.name, no: 0, v}));
  return (
    <Site path={path}>
      <Band white>
        <VStack gap={5}>
          <div className="split" style={{alignItems: 'end'}}>
            <PageTitle eyebrow="INGREDIENT DICTIONARY" title="성분사전">한글명이나 영문 INCI 명칭을 검색해 성분이 무엇이고 화장품에 왜 들어가는지 찾아보세요.</PageTitle>
            <TextInput type="search" size="lg" width="100%" label="성분 검색" isLabelHidden startIcon="search" hasClear placeholder="성분명 또는 영문 INCI 검색" value={q} onChange={v => { setQ(v); setPage(1); }} />
          </div>
          <TabList value={cat} onChange={v => { setCat(v); setPage(1); }} edge="outset">
            {CATS.map((c: string) => <Tab key={c} value={c} label={c} />)}
          </TabList>
        </VStack>
      </Band>
      <Band>
        <VStack gap={4}>
          <HStack gap={3} vAlign="center" wrap="wrap">
            <StackItem size="fill"><Text type="supporting" role="status">{r ? `쉬운 설명 ${r.easy.toLocaleString('ko-KR')}개` : ready === 'fail' ? '성분 사전을 불러오지 못했어요. 새로고침해 주세요.' : '성분 사전을 불러오는 중이에요.'}</Text></StackItem>
            <Selector label="정렬" isLabelHidden value={sort} onChange={v => setSort(v ?? 'ko')} options={[{value: 'ko', label: '이름순 (가나다)'}, {value: 'rev', label: '이름순 (역순)'}, {value: 'en', label: '영문명순 (A-Z)'}]} />
          </HStack>
          {r && <div className="box cut">{rows.length ? <IngredientRows key={`${q}${cat}${sort}${page}`} rows={rows} /> : <EmptyState isCompact title="찾는 성분이 없어요" description="철자를 바꿔 보거나 영문명으로 찾아보세요." />}</div>}
          {r && r.rows.length > PER && <Pagination page={page} pageSize={PER} totalItems={r.rows.length} onChange={p => { setPage(p); scrollTo({top: 0}); }} />}
          <Text as="p" type="supporting">쉬운 설명이 있는 성분을 먼저 보여 줘요. 검색하면 식약처 목록 {count.toLocaleString('ko-KR')}개 중 이름이 맞는 성분도 함께 나와요.</Text>
        </VStack>
      </Band>
    </Site>
  );
}

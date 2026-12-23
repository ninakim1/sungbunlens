import {useEffect, useState} from 'react';
import {Button} from '@astryxdesign/core/Button';
import {EmptyState} from '@astryxdesign/core/EmptyState';
import {MetadataList, MetadataListItem} from '@astryxdesign/core/MetadataList';
import {HStack, VStack} from '@astryxdesign/core/Stack';
import {Table} from '@astryxdesign/core/Table';
import {Heading, Text} from '@astryxdesign/core/Text';
import {TextInput} from '@astryxdesign/core/TextInput';
import {Band, PageTitle, Site} from '../site';

const T = ({title, rows, cols}: {title: string; rows: any[]; cols: [string, string][]}) => (
  <VStack gap={2}>
    <Heading level={2}>{title} ({rows.length}개)</Heading>
    {rows.length ? <Table density="compact" data={rows.map((r, i) => ({...r, _i: String(i)}))} idKey="_i" columns={cols.map(([header, key]) => ({key, header, renderCell: (r: any) => <Text>{String(r[key] ?? '')}</Text>}))} /> : <EmptyState isCompact title="아직 없어요" />}
  </VStack>
);

export default function Admin({path}: {path: string}) {
  const [k, setK] = useState('');
  const [err, setErr] = useState('');
  const [d, setD] = useState<any>(null);
  useEffect(() => { try { setK(localStorage.getItem('ak') ?? ''); } catch {} }, []);
  const go = async () => {
    try { localStorage.setItem('ak', k); } catch {}
    try {
      const [j, e] = await Promise.all([fetch('/api/stats', {headers: {'x-admin-key': k}}).then(r => r.json()), fetch('/data/easy.json').then(r => r.json())]);
      if (!j.ok) return setErr(j.why === 'key' ? '비밀번호가 맞지 않아요.' : '저장소 연결이 아직 안 됐어요.');
      setErr(''); setD({...j, easy: e.length});
    } catch { setErr('불러오지 못했어요.'); }
  };
  const cnt: [string, string][] = [['성분', 'name'], ['횟수', 'cnt'], ['최근', 'last']];
  return (
    <Site path={path}><Band white>
      <VStack gap={6}>
        <PageTitle title="성분 데이터 현황">운영자 전용 페이지예요.</PageTitle>
        <VStack gap={3} maxWidth={400}>
          <TextInput type="password" label="관리자 비밀번호" value={k} onChange={setK} onEnter={go} status={err ? {type: 'error', message: err} : undefined} />
          <HStack><Button label="보기" variant="primary" onClick={go} /></HStack>
        </VStack>
        {d && <>
          <MetadataList columns="multi" label={{position: 'top'}}>
            <MetadataListItem label="직접 쓴 쉬운 설명">{d.easy}</MetadataListItem>
            <MetadataListItem label="최근 30일 분석">{d.days.reduce((s: number, x: any) => s + x.analyses, 0)}회</MetadataListItem>
            <MetadataListItem label="오류 신고">{d.rep.length}건</MetadataListItem>
          </MetadataList>
          <T title="설명 없는 성분 TOP 100 (매주 자동 보강)" rows={d.top} cols={cnt} />
          <T title="기본 설명만 있는 성분" rows={d.auto} cols={cnt} />
          <T title="사전에서 못 찾은 표기" rows={d.unk} cols={cnt} />
          <T title="오류 신고" rows={d.rep} cols={[['성분', 'name'], ['내용', 'msg'], ['날짜', 'at']]} />
          <T title="날짜별 분석 횟수" rows={d.days} cols={[['날짜', 'day'], ['분석', 'analyses']]} />
        </>}
      </VStack>
    </Band></Site>
  );
}

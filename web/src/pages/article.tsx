import type {ReactNode} from 'react';
import {Button} from '@astryxdesign/core/Button';
import {Collapsible} from '@astryxdesign/core/Collapsible';
import {Link} from '@astryxdesign/core/Link';
import {List, ListItem} from '@astryxdesign/core/List';
import {Outline} from '@astryxdesign/core/Outline';
import {HStack, VStack} from '@astryxdesign/core/Stack';
import {Table} from '@astryxdesign/core/Table';
import {Heading, Text} from '@astryxdesign/core/Text';
import {Rich} from '../parts';
import {ALT} from '../alt';
import {anchor, Band, Eyebrow, Site} from '../site';
import {photo} from './guides';

type Guide = {id: string; tag: string; title: string; sum: string; draft?: boolean; cta?: string; body: any[][]};

const Bullets = ({items}: {items: string[]}) => (
  <List listStyle="disc" density="compact">{items.map(t => <ListItem key={t} label={<Text as="p" size={ALT === 1 ? 'lg' : undefined}><Rich s={t} /></Text>} />)}</List>
);

function block(b: any[], i: number, B: any[][]): ReactNode {
  switch (b[0]) {
    case 'h3': return <Heading key={i} level={3}><Rich s={b[1]} /></Heading>;
    case 'p': return <Text key={i} as="p" size={ALT === 1 ? 'lg' : undefined}><Rich s={b[1]} /></Text>;
    case 'l': return <Bullets key={i} items={b[1]} />;
    case 'cap': return B[i - 1]?.[0] === 'img' ? null : <Text key={i} as="p" type="supporting"><Rich s={b[1]} /></Text>;
    case 't': {
      const [head, ...rows] = b[1] as string[][];
      return (
        <div key={i} className="paper"><Table
          verticalAlign="top"
          idKey="id"
          data={rows.map((r, n) => ({id: String(n), ...Object.fromEntries(r.map((c, j) => [`c${j}`, c]))}) as Record<string, string>)}
          columns={head.map((h, j) => ({key: `c${j}`, header: h, renderCell: (r: Record<string, string>) => <Text weight={j ? 'normal' : 'semibold'}><Rich s={r[`c${j}`] ?? ''} /></Text>}))}
        /></div>
      );
    }
    case 'warn': return (
      <aside key={i} className={ALT === 2 ? 'note' : 'quote blue'}>
        <VStack gap={1}><Text weight="bold" color={ALT === 2 ? 'primary' : 'accent'}><Rich s={b[1]} /></Text><Text as="p"><Rich s={b[2]} /></Text></VStack>
      </aside>
    );
    case 'sum': return <div key={i} className={ALT === 2 ? 'note' : 'side'}><Text as="p"><Rich s={b[1]} /></Text></div>;
    default: return null; // 그림 자리(img)와 목차 표시(toc)는 쓰지 않음
  }
}

export default function Article({path, g}: {path: string; g: Guide}) {
  const heads = g.body.filter(b => b[0] === 'h').map((b, i) => ({id: `s${i + 1}`, label: b[1] as string, level: 2 as const}));
  const refs = (g.body.find(b => b[0] === 'refs')?.[1] ?? []) as [string, string][];
  const firstH = g.body.findIndex(b => b[0] === 'h');
  const take = g.body.findIndex((b, i) => b[0] === 'l' && i < firstH); // 도입부 목록 = 핵심 요약
  const parts: {head?: string; nodes: ReactNode[]}[] = [{nodes: []}];
  g.body.forEach((b, i) => { if (b[0] === 'h') parts.push({head: b[1], nodes: []}); else if (i !== take) parts[parts.length - 1].nodes.push(block(b, i, g.body)); });
  const pic = photo(g.id);
  const square = ['g1', 'g2', 'g7'].includes(g.id);
  const title = (
    <VStack gap={3}>
      <HStack gap={3} wrap="wrap"><Link href="/guide.html" color="secondary" type="supporting">가이드 목록</Link><Text type="supporting" color="accent" weight="bold">{g.tag}</Text><Text type="supporting">글 NK{g.draft ? ' (초안)' : ''}</Text></HStack>
      {ALT === 2 ? <h1 className="big">{g.title}</h1> : <Heading level={1} type="display-1">{g.title}</Heading>}
      <Text as="p" type="large" weight="normal" color="secondary">{g.sum}</Text>
    </VStack>
  );
  const toc = heads.length > 1 && <Outline items={heads} label="목차" offset={88} />;
  const cta = (
    <VStack gap={2}>
      {ALT === 1 && <Eyebrow>CHECK INGREDIENTS</Eyebrow>}
      <Heading level={2}>내 제품 전성분으로 확인하기</Heading>
      <Text as="p" color="secondary">전성분을 붙여넣으면 이 글에서 다룬 성분이 몇 번째에 들어 있는지 바로 볼 수 있어요.</Text>
      <Button variant="primary" href="/check.html" label={g.cta || '전성분 붙여넣어 분석하기'} />
    </VStack>
  );
  return (
    <Site path={path}>
      <Band white>
        {ALT === 2 ? <VStack gap={8}><div style={{maxWidth: 880}}>{title}</div>{pic && <img className={`photo ${square ? 'pano' : 'mid-photo'}`} src={pic} alt="" />}</VStack>
          : pic ? <div className="split" style={{alignItems: 'center'}}>{title}<img className={`photo ${square ? 'square' : 'wide'}`} src={pic} alt="" /></div> : title}
      </Band>
      <Band>
        <div className="split">
          <article className="read">
            <VStack gap={10}>
              {(take >= 0 || parts[0].nodes.some(Boolean)) && (
                <VStack gap={4}>
                  {parts[0].nodes}
                  {take >= 0 && <div className={ALT === 2 ? 'note' : 'quote'}><VStack gap={2}>{ALT === 1 ? <Text type="supporting" weight="medium" color="primary">KEY TAKEAWAYS</Text> : <Text weight="bold">핵심만 먼저</Text>}<Bullets items={g.body[take][1]} /></VStack></div>}
                </VStack>
              )}
              {parts.slice(1).map((p, n) => (
                <VStack key={n} gap={4}>
                  <Heading level={2} type="display-3" id={`s${n + 1}`} style={anchor}><Rich s={p.head!} /></Heading>
                  {p.nodes}
                </VStack>
              ))}
              {refs.length > 0 && (
                <Collapsible defaultIsOpen={false} chevronPosition="start" trigger={<Text weight="bold">참고자료 {refs.length}건</Text>}>
                  <List listStyle="decimal" density="compact">{refs.map(([t, u]) => <ListItem key={u + t} label={<Link href={u} isExternalLink>{t}</Link>} />)}</List>
                </Collapsible>
              )}
              <Text as="p" type="supporting">제품의 사용감에는 개인차가 있어요. 이 글은 일반적인 정보로, 의학적 진단이나 치료를 대신하지 않아요.</Text>
            </VStack>
          </article>
          <aside className="stick">
            <VStack gap={6}>
              {toc && <div className={ALT === 1 ? 'side' : ''}><VStack gap={2}>{ALT === 1 && <Text type="supporting" weight="medium">TABLE OF CONTENTS</Text>}{toc}</VStack></div>}
              <div className="side">{cta}</div>
            </VStack>
          </aside>
        </div>
      </Band>
    </Site>
  );
}

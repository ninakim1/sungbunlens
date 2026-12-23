import type {ReactNode} from 'react';
import {Button} from '@astryxdesign/core/Button';
import {Collapsible} from '@astryxdesign/core/Collapsible';
import {Divider} from '@astryxdesign/core/Divider';
import {useMediaQuery} from '@astryxdesign/core/hooks';
import {LayoutPanel} from '@astryxdesign/core/Layout';
import {Link} from '@astryxdesign/core/Link';
import {List, ListItem} from '@astryxdesign/core/List';
import {Outline} from '@astryxdesign/core/Outline';
import {Section} from '@astryxdesign/core/Section';
import {HStack, VStack} from '@astryxdesign/core/Stack';
import {Table} from '@astryxdesign/core/Table';
import {Heading, Text} from '@astryxdesign/core/Text';
import {Rich} from '../parts';
import {anchor, Site} from '../site';

type Guide = {id: string; tag: string; title: string; sum: string; draft?: boolean; cta?: string; body: any[][]};

const Bullets = ({items}: {items: string[]}) => (
  <List listStyle="disc" density="compact">{items.map(t => <ListItem key={t} label={<Text as="p"><Rich s={t} /></Text>} />)}</List>
);

function block(b: any[], i: number, B: any[][]): ReactNode {
  switch (b[0]) {
    case 'h3': return <Heading key={i} level={3}><Rich s={b[1]} /></Heading>;
    case 'p': return <Text key={i} as="p"><Rich s={b[1]} /></Text>;
    case 'l': return <Bullets key={i} items={b[1]} />;
    case 'cap': return B[i - 1]?.[0] === 'img' ? null : <Text key={i} as="p" type="supporting"><Rich s={b[1]} /></Text>;
    case 't': {
      const [head, ...rows] = b[1] as string[][];
      return (
        <Table
          key={i}
          verticalAlign="top"
          idKey="id"
          data={rows.map((r, n) => ({id: String(n), ...Object.fromEntries(r.map((c, j) => [`c${j}`, c]))}) as Record<string, string>)}
          columns={head.map((h, j) => ({key: `c${j}`, header: h, renderCell: (r: Record<string, string>) => <Text weight={j ? 'normal' : 'semibold'}><Rich s={r[`c${j}`] ?? ''} /></Text>}))}
        />
      );
    }
    case 'warn': return (
      <Section key={i} variant="muted" padding={4}>
        <VStack gap={1}><Text weight="semibold"><Rich s={b[1]} /></Text><Text as="p"><Rich s={b[2]} /></Text></VStack>
      </Section>
    );
    case 'sum': return <Section key={i} variant="muted" padding={4}><Text as="p"><Rich s={b[1]} /></Text></Section>;
    default: return null; // 그림 자리(img)와 목차 표시(toc)는 쓰지 않음
  }
}

export default function Article({path, g}: {path: string; g: Guide}) {
  const isPhone = useMediaQuery('(max-width: 1024px)', true);
  const heads = g.body.filter(b => b[0] === 'h').map((b, i) => ({id: `s${i + 1}`, label: b[1] as string, level: 2 as const}));
  const refs = (g.body.find(b => b[0] === 'refs')?.[1] ?? []) as [string, string][];
  // 글을 큰 제목 단위로 묶음
  const parts: {head?: string; nodes: ReactNode[]}[] = [{nodes: []}];
  g.body.forEach((b, i) => { if (b[0] === 'h') parts.push({head: b[1], nodes: []}); else parts[parts.length - 1].nodes.push(block(b, i, g.body)); });
  const outline = heads.length > 1 && <Outline items={heads} label="목차" offset={72} />;
  return (
    <Site
      path={path}
      end={!isPhone && outline ? (
        <LayoutPanel isScrollable={false} label="이 글의 목차" role="complementary" style={{position: 'sticky', top: 'var(--spacing-12)', alignSelf: 'start', paddingBlockStart: 'var(--spacing-10)'}}>{outline}</LayoutPanel>
      ) : undefined}>
      <VStack gap={8} as="article" maxWidth={720}>
        <VStack gap={3}>
          <Link href="/guide.html" color="secondary">가이드 목록</Link>
          <Heading level={1} type="display-1" textWrap="balance">{g.title}</Heading>
          <Text as="p" type="large" weight="normal" color="secondary">{g.sum}</Text>
          <Text type="supporting">{g.tag}, 글 NK{g.draft ? ' (초안)' : ''}</Text>
          {isPhone && outline}
        </VStack>
        {parts.map((p, n) => (p.head || p.nodes.some(Boolean)) && (
          <VStack key={n} gap={4}>
            {p.head && <Heading level={2} id={`s${n}`} style={anchor}><Rich s={p.head} /></Heading>}
            {p.nodes}
          </VStack>
        ))}
        <Divider />
        <VStack gap={3}>
          <Heading level={2}>내 제품 전성분으로 확인하기</Heading>
          <Text as="p" color="secondary">전성분을 붙여넣으면 이 글에서 다룬 성분이 몇 번째에 들어 있는지 바로 볼 수 있어요.</Text>
          <HStack><Button variant="primary" href="/check.html" label={g.cta || '전성분 붙여넣어 분석하기'} /></HStack>
        </VStack>
        {refs.length > 0 && (
          <Collapsible defaultIsOpen={false} chevronPosition="start" trigger={<Text weight="medium">참고자료 {refs.length}건</Text>}>
            <List listStyle="decimal" density="compact">{refs.map(([t, u]) => <ListItem key={u + t} label={<Link href={u} isExternalLink>{t}</Link>} />)}</List>
          </Collapsible>
        )}
        <Text as="p" type="supporting">제품의 사용감에는 개인차가 있어요. 이 글은 일반적인 정보로, 의학적 진단이나 치료를 대신하지 않아요.</Text>
      </VStack>
    </Site>
  );
}

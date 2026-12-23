import {Link} from '@astryxdesign/core/Link';
import {List, ListItem} from '@astryxdesign/core/List';
import {VStack} from '@astryxdesign/core/Stack';
import {Heading, Text} from '@astryxdesign/core/Text';
import {Band, PageTitle, Site} from '../site';

/** content/legal.html 을 prerender.mjs 가 블록으로 나눠 넘겨줌 */
export type Span = string | {b: string} | {a: string; t: string};
export type Block = {k: 'h2' | 'p' | 'mut' | 'ul'; v: Span[][]};
const In = ({v}: {v: Span[]}) => <>{v.map((s, i) => typeof s === 'string' ? s : 'b' in s ? <b key={i}>{s.b}</b> : <Link key={i} href={s.a} type="inherit" hasUnderline>{s.t}</Link>)}</>;

export default function Legal({path, title, blocks}: {path: string; title: string; blocks: Block[]}) {
  return (
    <Site path={path}><Band white>
      <VStack gap={4} maxWidth={640}>
        <PageTitle title={title} />
        {blocks.map((b, i) => b.k === 'h2' ? <Heading key={i} level={2} style={{marginBlockStart: 'var(--spacing-4)'}}><In v={b.v[0]} /></Heading>
          : b.k === 'ul' ? <List key={i} listStyle="disc" density="compact">{b.v.map((v, n) => <ListItem key={n} label={<Text as="p"><In v={v} /></Text>} />)}</List>
          : <Text key={i} as="p" color={b.k === 'mut' ? 'secondary' : 'primary'}><In v={b.v[0]} /></Text>)}
      </VStack>
    </Band></Site>
  );
}

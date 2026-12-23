import {useMediaQuery} from '@astryxdesign/core/hooks';
import {List, ListItem} from '@astryxdesign/core/List';
import {Text} from '@astryxdesign/core/Text';
import {VStack} from '@astryxdesign/core/Stack';
import {PageTitle, Site} from '../site';

export type GuideMeta = {id: string; tag: string; title: string; sum: string; draft?: boolean};

export function GuideRows({guides}: {guides: GuideMeta[]}) {
  const isPhone = useMediaQuery('(max-width: 768px)', true);
  const tag = (g: GuideMeta) => <Text type="supporting">{g.tag}{g.draft ? ' (초안)' : ''}</Text>;
  return (
    <List hasDividers density="spacious" edge="outset">
      {guides.map(g => (
        <ListItem
          key={g.id}
          href={`/guide/${g.id}.html`}
          label={<Text size="lg" weight="semibold">{g.title}</Text>}
          description={isPhone ? <VStack gap={1}><Text color="secondary">{g.sum}</Text>{tag(g)}</VStack> : <Text color="secondary">{g.sum}</Text>}
          endContent={isPhone ? undefined : tag(g)}
        />
      ))}
    </List>
  );
}

export default function Guides({path, guides}: {path: string; guides: GuideMeta[]}) {
  return (
    <Site path={path}>
      <VStack gap={6}>
        <PageTitle title="성분 가이드">성분표만으로는 알기 어려운 원리와 고르는 기준을 주제별로 정리했어요.</PageTitle>
        <GuideRows guides={guides} />
      </VStack>
    </Site>
  );
}

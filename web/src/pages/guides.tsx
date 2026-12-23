import {ClickableCard} from '@astryxdesign/core/ClickableCard';
import {Divider} from '@astryxdesign/core/Divider';
import {Link} from '@astryxdesign/core/Link';
import {List, ListItem} from '@astryxdesign/core/List';
import {HStack, StackItem, VStack} from '@astryxdesign/core/Stack';
import {Tab, TabList} from '@astryxdesign/core/TabList';
import {Heading, Text} from '@astryxdesign/core/Text';
import {useState} from 'react';
import {ALT} from '../alt';
import {Band, PageTitle, Site} from '../site';

export type GuideMeta = {id: string; tag: string; title: string; sum: string; draft?: boolean};
const PHOTO = ['g1', 'g7', 'g2', 'g3', 'g4', 'g5'];
export const photo = (id: string) => (PHOTO.includes(id) ? `/assets/guide/${id}.jpg` : '');
const url = (g: GuideMeta) => `/guide/${g.id}.html`;
const meta = (g: GuideMeta) => g.tag + (g.draft ? ' (초안)' : '');

export function GuideTabs({guides, value, onChange, count}: {guides: GuideMeta[]; value: string; onChange: (v: string) => void; count?: boolean}) {
  return (
    <TabList value={value} onChange={onChange} edge="outset">
      {['전체', ...new Set(guides.map(g => g.tag))].map(t => <Tab key={t} value={t} label={t === '전체' && count ? `전체 ${guides.length}` : t} />)}
    </TabList>
  );
}

/** alt1: Stitch의 큰 사진 카드 */
export function PhotoCards({guides}: {guides: GuideMeta[]}) {
  return (
    <div className="cards3">
      {guides.map(g => (
        <ClickableCard key={g.id} href={url(g)} label={g.title} padding={0}>
          <div className="cut">
            {photo(g.id) && <img className="photo wide" src={photo(g.id)} alt="" loading="lazy" />}
            <div style={{padding: 24}}>
              <VStack gap={2}>
                <Text type="supporting" color="accent" weight="bold">{meta(g)}</Text>
                <Heading level={3}>{g.title}</Heading>
                <Text as="p" color="secondary">{g.sum}</Text>
              </VStack>
            </div>
          </div>
        </ClickableCard>
      ))}
    </div>
  );
}

/** alt1: 가이드 목록의 작은 사진 카드 */
function RowCards({guides}: {guides: GuideMeta[]}) {
  return (
    <div className="cards3">
      {guides.map(g => (
        <ClickableCard key={g.id} href={url(g)} label={g.title} padding={6}>
          <HStack gap={4} vAlign="start">
            <StackItem size="fill">
              <VStack gap={2}>
                <Text type="supporting" color="accent" weight="bold">{meta(g)}</Text>
                <Heading level={3}>{g.title}</Heading>
                <Text as="p" color="secondary">{g.sum}</Text>
              </VStack>
            </StackItem>
            {photo(g.id) && <img className="photo thumb" src={photo(g.id)} alt="" loading="lazy" />}
          </HStack>
        </ClickableCard>
      ))}
    </div>
  );
}

/** alt2: 큰 글 하나와 나머지 목록. 같은 카드를 반복하지 않음 */
export function LeadAndList({guides}: {guides: GuideMeta[]}) {
  const [lead, ...rest] = guides;
  return (
    <div className="lead">
      <VStack gap={4}>
        <a href={url(lead)} tabIndex={-1} aria-hidden="true"><img className="photo lead-photo" src={photo(lead.id)} alt="" /></a>
        <VStack gap={2}>
          <Heading level={3} type="display-3"><Link href={url(lead)} type="inherit" color="inherit">{lead.title}</Link></Heading>
          <Text as="p" color="secondary">{lead.sum}</Text>
        </VStack>
      </VStack>
      <GuideList guides={rest} />
    </div>
  );
}
export const GuideList = ({guides}: {guides: GuideMeta[]}) => (
  <List hasDividers density="spacious" edge="flush">
    {guides.map(g => (
      <ListItem key={g.id} href={url(g)} align="start"
        label={<Text size="lg" weight="bold">{g.title}</Text>}
        description={<Text as="p" color="secondary">{g.sum}</Text>}
        endContent={photo(g.id) ? <img className="photo thumb" src={photo(g.id)} alt="" loading="lazy" /> : undefined} />
    ))}
  </List>
);

export default function Guides({path, guides}: {path: string; guides: GuideMeta[]}) {
  const [tag, setTag] = useState('전체');
  const f = guides[0];
  const intro = '성분표만으로는 알기 어려운 원리와 고르는 기준을 주제별 아티클로 차분하게 정리했어요.';
  if (ALT === 2) {
    return (
      <Site path={path}>
        <Band white><VStack gap={10}><PageTitle title="성분 가이드">{intro}</PageTitle><LeadAndList guides={guides.slice(0, 5)} /></VStack></Band>
        <Band><GuideList guides={guides.slice(5)} /></Band>
      </Site>
    );
  }
  return (
    <Site path={path}>
      <Band white>
        <VStack gap={8}>
          <PageTitle eyebrow="EDITORIAL GUIDE" title="성분 가이드">{intro}</PageTitle>
          <article className="feature">
            <img className="photo" src={photo(f.id)} alt="" />
            <VStack gap={3} vAlign="between" style={{padding: 24}}>
              <VStack gap={2}>
                <Text type="supporting" color="accent" weight="bold">{f.tag} 추천 아티클</Text>
                <Heading level={2} type="display-3">{f.title}</Heading>
                <Text as="p" type="large" weight="normal" color="secondary">{f.sum}</Text>
              </VStack>
              <HStack hAlign="end"><Link href={url(f)} color="primary" weight="bold">아티클 읽기</Link></HStack>
            </VStack>
          </article>
        </VStack>
      </Band>
      <Band><VStack gap={6}><GuideTabs guides={guides} value={tag} onChange={setTag} count /><RowCards guides={guides.filter(g => tag === '전체' || g.tag === tag)} /></VStack></Band>
    </Site>
  );
}

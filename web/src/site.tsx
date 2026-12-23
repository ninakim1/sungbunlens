import {useEffect, useState, type ReactNode} from 'react';
import {AppShell} from '@astryxdesign/core/AppShell';
import {Button} from '@astryxdesign/core/Button';
import {Dialog, DialogHeader} from '@astryxdesign/core/Dialog';
import {InternationalizationProvider} from '@astryxdesign/core/i18n';
import {Layout, LayoutContent, LayoutFooter} from '@astryxdesign/core/Layout';
import {Link} from '@astryxdesign/core/Link';
import {HStack, VStack} from '@astryxdesign/core/Stack';
import {Heading, Text} from '@astryxdesign/core/Text';
import {TextArea} from '@astryxdesign/core/TextArea';
import {TextInput} from '@astryxdesign/core/TextInput';
import {Theme} from '@astryxdesign/core/theme';
import {TopNav, TopNavHeading, TopNavItem} from '@astryxdesign/core/TopNav';
import koKR from '@astryxdesign/core/locales/ko-KR.generated.js';
import {lensTheme} from './lens.js';

export const NAV = [
  ['/check.html', '전성분 분석'],
  ['/compare.html', '비교하기'],
  ['/dict.html', '성분사전'],
  ['/guide.html', '가이드'],
] as const;
/** 위에 붙어 있는 메뉴 높이만큼 비우고 멈춤 */
export const anchor = {scrollMarginTop: 'calc(var(--spacing-12) * 2)'};
export const LEGAL = [
  ['/about.html', '소개'],
  ['/privacy.html', '개인정보처리방침'],
  ['/terms.html', '이용약관'],
  ['/notice.html', '광고·제휴 고지'],
  ['/contact.html', '문의·오류 신고'],
] as const;

/** 오류 신고: 사이트 전체에 버튼 하나 */
function Report() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [msg, setMsg] = useState('');
  const [state, setState] = useState<'' | 'sending' | 'ok' | 'fail'>('');
  const send = async () => {
    if (!msg.trim()) return;
    setState('sending');
    try {
      const r = await fetch('/api/report', {
        method: 'POST',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify({name: name.trim() || location.pathname, msg: `${msg.trim()} [${location.pathname}${location.search}]`}),
      });
      if (!r.ok) throw new Error();
      setState('ok');
      setMsg('');
      setName('');
    } catch {
      setState('fail');
    }
  };
  return (
    <>
      <Button
        label="오류 신고"
        elevation="med"
        size="sm"
        style={{position: 'fixed', insetInlineEnd: 'var(--spacing-4)', insetBlockEnd: 'var(--spacing-4)', zIndex: 20}}
        onClick={() => { setState(''); setOpen(true); }}
      />
      <Dialog isOpen={open} onOpenChange={setOpen} purpose="form" width={440}>
        <Layout height="auto" header={<DialogHeader title="오류 신고" onOpenChange={setOpen} />} content={<LayoutContent>
          <VStack gap={4}>
            <Text as="p" color="secondary">틀린 설명, 잘못 인식된 성분, 화면 오류를 알려 주세요. 지금 보고 있는 페이지 주소가 함께 전달돼요.</Text>
            <TextInput label="성분 이름" isOptional value={name} onChange={setName} />
            <TextArea
              label="내용"
              rows={4}
              htmlMaxLength={300}
              value={msg}
              onChange={v => { setMsg(v); setState(''); }}
              status={state === 'ok' ? {type: 'success', message: '고마워요. 확인 후 고칠게요.'} : state === 'fail' ? {type: 'error', message: '보내지 못했어요. 잠시 뒤 다시 시도하거나 문의 페이지로 알려 주세요.'} : undefined}
            />
            <Button label="보내기" variant="primary" isLoading={state === 'sending'} isDisabled={!msg.trim()} onClick={send} />
          </VStack>
        </LayoutContent>} />
      </Dialog>
    </>
  );
}

export function Site({path, end, hero, children}: {path: string; end?: ReactNode; hero?: ReactNode; children: ReactNode}) {
  // 예전 주소(#check, #g1 등) 이어 주기
  useEffect(() => {
    const h = location.hash.slice(1);
    if (!h || document.getElementById(h)) return;
    if (/^g\d+$/.test(h)) location.replace(`/guide/${h}.html`);
    else if (/^(check|compare|dict|guide|about|privacy|terms|notice|contact|admin)$/.test(h)) location.replace(`/${h}.html`);
  }, []);
  const active = path.startsWith('/guide') ? '/guide.html' : path;
  return (
    <InternationalizationProvider locale="ko-KR" messages={{'ko-KR': koKR}}>
      <Theme theme={lensTheme} mode="light">
        <AppShell
          height="auto"
          variant="surface"
          topNav={
            <TopNav
              label="주 메뉴"
              className="bar"
              heading={<TopNavHeading heading="성분렌즈" subheading="SUNGBUN LENS" headingHref="/" />}
              startContent={NAV.map(([href, label]) => <TopNavItem key={href} href={href} label={label} isSelected={href === active} />)}
            />
          }>
          {hero}
          <Layout
            height="auto"
            contentWidth={1168}
            end={end}
            content={
              <LayoutContent isScrollable={false} padding={6}>
                {children}
              </LayoutContent>
            }
            footer={
              <LayoutFooter hasDivider padding={6}>
                <VStack gap={3}>
                  <HStack gap={4} wrap="wrap">
                    {LEGAL.map(([href, label]) => <Link key={href} href={href} type="supporting" color="secondary">{label}</Link>)}
                  </HStack>
                  <Text as="p" type="supporting">성분 정보 출처: 식품의약품안전처 화장품 원료성분정보(공공데이터포털). 쉬운 설명은 성분렌즈가 직접 풀어 쓴 것이며, 의학적 진단이나 치료를 대신하지 않아요.</Text>
                  <Text as="p" type="supporting">© 2026 성분렌즈</Text>
                </VStack>
              </LayoutFooter>
            }
          />
          <Report />
        </AppShell>
      </Theme>
    </InternationalizationProvider>
  );
}

export function PageTitle({title, children}: {title: string; children?: ReactNode}) {
  return (
    <VStack gap={2}>
      <Heading level={1} type="display-1">{title}</Heading>
      {children && <Text as="p" type="large" weight="normal" color="secondary" textWrap="pretty">{children}</Text>}
    </VStack>
  );
}

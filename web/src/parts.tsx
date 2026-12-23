import {useEffect, useRef, useState, type ReactNode} from 'react';
import {Button} from '@astryxdesign/core/Button';
import {Collapsible} from '@astryxdesign/core/Collapsible';
import {Icon} from '@astryxdesign/core/Icon';
import {Link} from '@astryxdesign/core/Link';
import {List, ListItem} from '@astryxdesign/core/List';
import {HStack, VStack} from '@astryxdesign/core/Stack';
import {Text} from '@astryxdesign/core/Text';
import {TextArea} from '@astryxdesign/core/TextArea';
import {Token} from '@astryxdesign/core/Token';
import {ALT} from './alt';
import {defText, ocr} from './engine.js';

export type Ingredient = {
  name: string; eng: string; role: string; text: string;
  state: 'easy' | 'none' | 'unknown';
  tags: [string, string][]; notes: [string, string][]; std: [string, string] | null;
};

const danger = {color: 'var(--color-text-error)'};

export function Name({x}: {x: Ingredient}) {
  return (
    <VStack gap={0}>
      <Text size="base" weight="bold">{x.name}</Text>
      {x.eng && <Text type="supporting" className="eng">{ALT === 1 ? x.eng.toUpperCase() : x.eng}</Text>}
    </VStack>
  );
}

const same = (a: string, b: string) => a.replace(/[\s()·-]/g, '').includes(b.replace(/[\s()·-]/g, ''));
/** 역할(연한 칩) + 분류(파란 칩). 같은 말이면 분류만 */
export function Tags({x}: {x: Ingredient}) {
  const dup = x.role && x.tags.some(([g, s]) => same(x.role, g) || (s && same(x.role, s)));
  if (!x.tags.length && !x.role) return null;
  return (
    <HStack gap={1} wrap="wrap">
      {x.role && !dup && <Token size="sm" label={x.role} />}
      {x.tags.map(([g, s]) => <Token key={g + s} size="sm" color="blue" label={s ? `${g} ${s}` : g} />)}
    </HStack>
  );
}

/** 쉬운 설명 → 주의·참고 순서 */
export function Easy({x}: {x: Ingredient}) {
  return (
    <VStack gap={1}>
      {x.state === 'easy' && <Text as="p">{x.text}</Text>}
      {x.state === 'none' && <Text as="p" color="secondary">쉬운 설명 준비 중이에요. 식약처 정보는 볼 수 있어요.</Text>}
      {x.state === 'unknown' && <Text as="p" style={danger}>식약처 목록에 없는 표기예요. 오타나 다른 이름일 수 있어요.</Text>}
      {x.notes.map(([lv, t]) => (
        <Text as="p" key={t} type="supporting" style={lv === '주의' ? danger : undefined}><b>{lv}</b> {t}</Text>
      ))}
    </VStack>
  );
}

/** 식약처 표준명과 정의. 열었을 때만 불러옴 */
export function Official({x}: {x: Ingredient}) {
  const [def, setDef] = useState('정의 불러오는 중…');
  const name = x.std?.[0];
  useEffect(() => { if (name) defText(name).then(setDef, () => setDef('정의를 불러오지 못했어요.')); }, [name]);
  if (!x.std) return <Text as="p" color="secondary">식약처 목록에서 찾지 못했어요.</Text>;
  return (
    <VStack gap={1}>
      <Text as="p"><b>식약처 정보</b> 표준명 {x.std[0]}{x.std[1] ? `, ${x.std[1]}` : ''}</Text>
      <Text as="p" color="secondary">{def}</Text>
    </VStack>
  );
}

/** 휴대폰용 한 줄. 이름을 누르면 식약처 정보가 열림 */
export function MobileRow({x, no}: {x: Ingredient; no?: number}) {
  const [open, setOpen] = useState(false);
  return (
    <ListItem
      align="start"
      label={
        <VStack gap={2}>
          <HStack gap={2} vAlign="start">
            {no != null && <Text color="secondary" hasTabularNumbers>{no}</Text>}
            <VStack gap={2}>
              <Name x={x} />
              <Tags x={x} />
              <Easy x={x} />
              {open && <Official x={x} />}
              {x.std && <HStack><Link type="supporting" color="secondary" hasUnderline aria-expanded={open} onClick={() => setOpen(!open)}>{open ? '식약처 정보 닫기' : '식약처 정보 보기'}</Link></HStack>}
            </VStack>
          </HStack>
        </VStack>
      }
    />
  );
}

export function HowTo({steps}: {steps: [string, string][]}) {
  return (
    <Collapsible defaultIsOpen={false} chevronPosition="start" trigger={<Text weight="medium">사용법 보기</Text>}>
      <List listStyle="decimal" density="compact">
        {steps.map(([t, d]) => <ListItem key={t} label={<Text as="p"><b>{t}</b> {d}</Text>} />)}
      </List>
    </Collapsible>
  );
}

/** 전성분 입력 틀: 제목 줄 / 입력칸 / 이미지·실행 버튼 줄 */
export function IngredientInput({label, tone, value, onChange, error, placeholder, submit}: {
  label: string; tone?: 'b'; value: string; onChange: (v: string) => void; error?: string; placeholder: string; submit?: ReactNode;
}) {
  const file = useRef<HTMLInputElement>(null);
  const [say, setSay] = useState('');
  const [busy, setBusy] = useState(false);
  const read = async (f?: File | null) => {
    if (!f) return;
    setBusy(true);
    await ocr(f, onChange, setSay);
    setBusy(false);
  };
  const pastePhoto = async () => {
    try {
      for (const item of await navigator.clipboard.read()) {
        const t = item.types.find(v => v.startsWith('image/'));
        if (t) return read(new File([await item.getType(t)], 'clip', {type: t}));
      }
      setSay('복사된 이미지가 없어요. 사진을 복사한 뒤 다시 눌러 주세요.');
    } catch {
      setSay('입력칸을 누르고 Ctrl+V(휴대폰은 길게 눌러 붙여넣기)로 사진을 붙여넣어 주세요.');
    }
  };
  return (
    <div>
      <div className="frame-bar">
        <HStack gap={2} vAlign="center"><span className={`dot ${tone ?? ''}`} aria-hidden="true" /><Text weight="bold">{label}</Text></HStack>
        <Text type="supporting" role="status">{say || '쉼표(,)로 구분'}</Text>
      </div>
      <div className="frame-body">
        <TextArea
          label={label}
          isLabelHidden
          size="lg"
          width="100%"
          rows={4}
          hasSpellCheck={false}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          controlStyle={{border: 0, boxShadow: 'none', outline: 'none'}}
          status={error ? {type: 'error', message: error} : undefined}
          onPaste={e => {
            const it = [...e.clipboardData.items].find(i => i.type.startsWith('image/'));
            if (it) { e.preventDefault(); void read(it.getAsFile()); }
          }}
        />
      </div>
      <div className="frame-bar">
        <HStack gap={2} wrap="wrap" vAlign="center">
          <Text type="supporting" weight="medium">이미지로 입력</Text>
          <Button size="sm" label="이미지 붙여넣기" icon={<Icon icon="copy" size="sm" />} isDisabled={busy} onClick={pastePhoto} />
          <Button size="sm" label="이미지 불러오기" icon={<Icon icon="upload" size="sm" />} isLoading={busy} onClick={() => file.current?.click()} />
        </HStack>
        {submit}
      </div>
      <input ref={file} type="file" accept="image/*" hidden aria-label={`${label} 이미지`} onChange={e => { void read(e.target.files?.[0]); e.target.value = ''; }} />
    </div>
  );
}

/** 가이드 글 속 **굵게** 와 [1] 출처 번호 */
export function Rich({s}: {s: string}) {
  return <>{s.split(/(\*\*.+?\*\*| ?\[\d+(?:, \d+)*\])/).map((p, i) =>
    p.startsWith('**') ? <b key={i}>{p.slice(2, -2)}</b> : /^ ?\[\d/.test(p) ? <sup key={i}>{p.trim()}</sup> : p)}</>;
}

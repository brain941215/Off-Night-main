import React, { useEffect, useState } from 'react';
import {
  Activity,
  ArrowDown,
  ArrowUp,
  Bath,
  BookOpen,
  Check,
  Coffee,
  Flame,
  GripVertical,
  Heart,
  Moon,
  Music,
  PenLine,
  Play,
  Plus,
  Sparkles,
  Square,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import {
  CustomRitualTemplate,
  RitualIconKey,
  RitualItem,
  SoundscapeId,
} from '../types';
import { RITUAL_MODULES, SOUNDSCAPE_OPTIONS } from '../data/defaults';
import { soundEngine } from '../utils/audio';

interface RitualViewProps {
  ritualList: RitualItem[];
  customModules: CustomRitualTemplate[];
  soundscape: SoundscapeId;
  onUpdateRitualList: (next: RitualItem[]) => void;
  onUpdateCustomModules: (next: CustomRitualTemplate[]) => void;
  onSelectSoundscape: (id: SoundscapeId) => void;
  onStartRitual: () => void;
}

const ICON_OPTIONS: Array<{
  key: RitualIconKey;
  label: string;
  Icon: typeof BookOpen;
}> = [
  { key: 'book', label: '閱讀', Icon: BookOpen },
  { key: 'sparkles', label: '冥想', Icon: Sparkles },
  { key: 'music', label: '音樂', Icon: Music },
  { key: 'pen', label: '書寫', Icon: PenLine },
  { key: 'tea', label: '溫飲', Icon: Coffee },
  { key: 'bath', label: '泡澡', Icon: Bath },
  { key: 'stretch', label: '伸展', Icon: Activity },
  { key: 'flame', label: '香氛', Icon: Flame },
  { key: 'heart', label: '放鬆', Icon: Heart },
  { key: 'moon', label: '靜心', Icon: Moon },
];

function resolveIconKey(item: { kind: string; iconKey?: RitualIconKey }): RitualIconKey {
  if (item.iconKey) return item.iconKey;
  switch (item.kind) {
    case '閱讀':
      return 'book';
    case '冥想':
      return 'sparkles';
    case '輕音樂':
      return 'music';
    case '自由書寫':
      return 'pen';
    default:
      return 'moon';
  }
}

function getActivityIcon(item: { kind: string; iconKey?: RitualIconKey }) {
  const key = resolveIconKey(item);
  return ICON_OPTIONS.find((opt) => opt.key === key)?.Icon ?? Moon;
}

export function RitualView({
  ritualList,
  customModules,
  soundscape,
  onUpdateRitualList,
  onUpdateCustomModules,
  onSelectSoundscape,
  onStartRitual,
}: RitualViewProps) {
  const [selectedId, setSelectedId] = useState<string>(ritualList[0]?.id ?? '');
  const [previewPlaying, setPreviewPlaying] = useState(false);

  // Custom ritual creation form state
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customSubtitle, setCustomSubtitle] = useState('');
  const [customMinutes, setCustomMinutes] = useState(10);
  const [customIcon, setCustomIcon] = useState<RitualIconKey>('tea');
  const [saveToLibrary, setSaveToLibrary] = useState(true);
  const [formError, setFormError] = useState<string | null>(null);

  // Inline edit state for selected ritual item
  const [editingSelected, setEditingSelected] = useState(false);

  const activeItem = ritualList.find((item) => item.id === selectedId) ?? ritualList[0];

  useEffect(() => {
    return () => {
      if (previewPlaying) {
        soundEngine.stop();
      }
    };
  }, [previewPlaying]);

  const totalMinutes = ritualList.reduce((acc, item) => acc + item.minutes, 0);

  const moveItem = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= ritualList.length) return;
    const copy = [...ritualList];
    const temp = copy[index];
    copy[index] = copy[target];
    copy[target] = temp;
    onUpdateRitualList(copy);
  };

  const removeItem = (id: string) => {
    if (ritualList.length <= 1) return;
    const filtered = ritualList.filter((item) => item.id !== id);
    onUpdateRitualList(filtered);
    if (selectedId === id && filtered[0]) {
      setSelectedId(filtered[0].id);
      setEditingSelected(false);
    }
  };

  const addModule = (module: {
    kind: string;
    subtitle: string;
    minutes: number;
    iconKey: RitualIconKey;
    isCustom?: boolean;
  }) => {
    const newItem: RitualItem = {
      id: `ritual-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      kind: module.kind,
      subtitle: module.subtitle,
      minutes: module.minutes,
      iconKey: module.iconKey,
      isCustom: module.isCustom,
    };
    const next = [...ritualList, newItem];
    onUpdateRitualList(next);
    setSelectedId(newItem.id);
    setEditingSelected(false);
  };

  const removeCustomTemplate = (templateId: string) => {
    onUpdateCustomModules(customModules.filter((m) => m.id !== templateId));
  };

  const resetCustomForm = () => {
    setCustomName('');
    setCustomSubtitle('');
    setCustomMinutes(10);
    setCustomIcon('tea');
    setSaveToLibrary(true);
    setFormError(null);
    setShowCustomForm(false);
  };

  const handleCreateCustomRitual = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = customName.trim();
    if (!trimmedName) {
      setFormError('請先輸入儀式名稱');
      return;
    }
    const subtitle = customSubtitle.trim() || '自訂緩衝儀式';

    // Optionally save into user's personal reusable module library
    if (saveToLibrary) {
      const alreadyExists = customModules.some((m) => m.kind === trimmedName);
      if (!alreadyExists) {
        const template: CustomRitualTemplate = {
          id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          kind: trimmedName,
          subtitle,
          minutes: customMinutes,
          iconKey: customIcon,
        };
        onUpdateCustomModules([...customModules, template]);
      }
    }

    addModule({
      kind: trimmedName,
      subtitle,
      minutes: customMinutes,
      iconKey: customIcon,
      isCustom: true,
    });

    resetCustomForm();
  };

  const updateActiveItem = (patch: Partial<RitualItem>) => {
    if (!activeItem) return;
    onUpdateRitualList(
      ritualList.map((item) =>
        item.id === activeItem.id ? { ...item, ...patch } : item
      )
    );
  };

  const handleSoundscapeClick = (id: SoundscapeId) => {
    onSelectSoundscape(id);
    if (previewPlaying) {
      if (id === 'silent') {
        soundEngine.stop();
        setPreviewPlaying(false);
      } else {
        soundEngine.start(id, 0.22);
      }
    }
  };

  const togglePreview = () => {
    if (soundscape === 'silent') return;
    if (previewPlaying) {
      soundEngine.stop();
      setPreviewPlaying(false);
    } else {
      soundEngine.start(soundscape, 0.22);
      setPreviewPlaying(true);
    }
  };

  const handleStart = () => {
    if (previewPlaying) {
      setPreviewPlaying(false);
    }
    onStartRitual();
  };

  // Drag-and-drop reorder state for desktop convenience
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  const onDragStart = (index: number) => () => setDragIndex(index);
  const onDragOver = (e: React.DragEvent) => e.preventDefault();
  const onDrop = (targetIndex: number) => (e: React.DragEvent) => {
    e.preventDefault();
    if (dragIndex === null || dragIndex === targetIndex) {
      setDragIndex(null);
      return;
    }
    const copy = [...ritualList];
    const [moved] = copy.splice(dragIndex, 1);
    copy.splice(targetIndex, 0, moved);
    onUpdateRitualList(copy);
    setDragIndex(null);
  };

  const activePreviewMins = activeItem
    ? String(Math.max(1, activeItem.minutes)).padStart(2, '0')
    : '15';

  return (
    <div className="animate-view-enter flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl sm:text-[28px] font-semibold tracking-tight text-on-surface leading-tight text-balance">
            睡前 Me-Time 儀式
          </h1>
          <p className="text-[14px] text-on-surface-variant tabular-nums">
            總緩衝時長：{totalMinutes} 分鐘 · 共 {ritualList.length} 項步驟
          </p>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column: Timeline Cards & Library */}
        <div className="lg:col-span-7 flex flex-col gap-5">
          {/* Timeline */}
          <section aria-label="今晚儀式順序" className="flex flex-col gap-3">
            {ritualList.map((item, idx) => {
              const Icon = getActivityIcon(item);
              const isSelected = activeItem?.id === item.id;
              return (
                <div
                  key={item.id}
                  draggable
                  onDragStart={onDragStart(idx)}
                  onDragOver={onDragOver}
                  onDrop={onDrop(idx)}
                  onClick={() => {
                    setSelectedId(item.id);
                    if (selectedId !== item.id) setEditingSelected(false);
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedId(item.id);
                    }
                  }}
                  className={`w-full rounded-[20px] border p-4 flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#233044] border-primary'
                      : 'bg-surface-container border-outline hover:bg-surface-container-high'
                  } ${dragIndex === idx ? 'opacity-60' : ''}`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <GripVertical
                      className="hidden sm:block w-4 h-4 text-on-surface-variant/70 shrink-0"
                      aria-hidden="true"
                    />
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                        isSelected
                          ? 'bg-primary-container text-primary'
                          : 'bg-surface-container-high text-on-surface'
                      }`}
                    >
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-[16px] font-medium text-on-surface truncate">
                        {item.kind}
                      </span>
                      <span className="text-[12px] text-on-surface-variant truncate">
                        步驟 {idx + 1} · {item.subtitle}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <span
                      className={`text-[13px] font-semibold tabular-nums mr-1 whitespace-nowrap ${
                        isSelected ? 'text-primary' : 'text-on-surface'
                      }`}
                    >
                      {item.minutes} 分鐘
                    </span>
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={(e) => {
                        e.stopPropagation();
                        moveItem(idx, -1);
                      }}
                      aria-label={`將${item.kind}上移`}
                      className="min-w-[36px] min-h-[36px] rounded-xl bg-surface-container-low border border-outline text-on-surface-variant hover:text-on-surface hover:border-outline-variant disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center cursor-pointer"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === ritualList.length - 1}
                      onClick={(e) => {
                        e.stopPropagation();
                        moveItem(idx, 1);
                      }}
                      aria-label={`將${item.kind}下移`}
                      className="min-w-[36px] min-h-[36px] rounded-xl bg-surface-container-low border border-outline text-on-surface-variant hover:text-on-surface hover:border-outline-variant disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center cursor-pointer"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={ritualList.length <= 1}
                      onClick={(e) => {
                        e.stopPropagation();
                        removeItem(item.id);
                      }}
                      aria-label={`移除${item.kind}`}
                      className="min-w-[36px] min-h-[36px] rounded-xl bg-surface-container-low border border-outline text-on-surface-variant hover:text-on-surface hover:border-outline-variant disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </section>

          {/* Module Library */}
          <section aria-label="活動模組庫" className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[13px] font-medium text-on-surface-variant">
                活動模組庫（點擊加入步驟）
              </h2>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {RITUAL_MODULES.map((mod) => {
                const Icon = getActivityIcon({ kind: mod.kind, iconKey: mod.iconKey });
                return (
                  <button
                    key={mod.kind}
                    type="button"
                    onClick={() =>
                      addModule({
                        kind: mod.kind,
                        subtitle: mod.defaultSubtitle,
                        minutes: mod.defaultMinutes,
                        iconKey: mod.iconKey,
                      })
                    }
                    className="min-h-[42px] px-4 py-2 rounded-full bg-surface-container border border-outline text-on-surface hover:bg-surface-container-high hover:border-primary/60 text-[13px] font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                    <Icon className="w-4 h-4 text-on-surface-variant" aria-hidden="true" />
                    <span>{mod.kind}</span>
                  </button>
                );
              })}

              {/* Saved User Custom Modules */}
              {customModules.map((mod) => {
                const Icon = getActivityIcon({ kind: mod.kind, iconKey: mod.iconKey });
                return (
                  <div
                    key={mod.id}
                    className="inline-flex items-center rounded-full bg-surface-container border border-primary/40 text-on-surface overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        addModule({
                          kind: mod.kind,
                          subtitle: mod.subtitle,
                          minutes: mod.minutes,
                          iconKey: mod.iconKey,
                          isCustom: true,
                        })
                      }
                      className="min-h-[42px] pl-3.5 pr-2 py-2 hover:bg-surface-container-high text-[13px] font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Plus className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                      <Icon className="w-4 h-4 text-secondary" aria-hidden="true" />
                      <span>{mod.kind}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => removeCustomTemplate(mod.id)}
                      aria-label={`從模組庫刪除${mod.kind}`}
                      className="min-h-[42px] w-8 hover:bg-surface-container-high text-on-surface-variant hover:text-on-surface flex items-center justify-center transition-colors cursor-pointer border-l border-outline"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                );
              })}

              {/* Add Custom Ritual Trigger */}
              <button
                type="button"
                onClick={() => setShowCustomForm((open) => !open)}
                aria-expanded={showCustomForm}
                className={`min-h-[42px] px-4 py-2 rounded-full border text-[13px] font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  showCustomForm
                    ? 'bg-primary-container border-primary text-on-primary-container'
                    : 'bg-primary-container/40 border-dashed border-primary/60 text-primary hover:bg-primary-container/70'
                }`}
              >
                {showCustomForm ? (
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>自訂儀式</span>
              </button>
            </div>

            {/* Inline Custom Ritual Creation Form */}
            {showCustomForm && (
              <form
                onSubmit={handleCreateCustomRitual}
                className="rounded-[20px] bg-surface-container border border-primary/50 p-5 flex flex-col gap-4 animate-view-enter"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-[15px] font-medium text-on-surface">
                    新增你的專屬睡前儀式
                  </h3>
                  <button
                    type="button"
                    onClick={resetCustomForm}
                    aria-label="關閉自訂儀式表單"
                    className="min-w-[32px] min-h-[32px] rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1.5">
                    <span className="text-[13px] text-on-surface-variant">
                      儀式名稱 <span className="text-primary">*</span>
                    </span>
                    <input
                      type="text"
                      maxLength={16}
                      value={customName}
                      onChange={(e) => {
                        setCustomName(e.target.value);
                        if (formError) setFormError(null);
                      }}
                      placeholder="例如：泡熱水澡、拉筋伸展"
                      autoFocus
                      className="min-h-[44px] px-3.5 rounded-xl bg-surface-container-low border border-outline text-[14px] text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:border-primary transition-colors"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="text-[13px] text-on-surface-variant">
                      簡短說明（選填）
                    </span>
                    <input
                      type="text"
                      maxLength={24}
                      value={customSubtitle}
                      onChange={(e) => setCustomSubtitle(e.target.value)}
                      placeholder="例如：放鬆肩頸、喝洋甘菊茶"
                      className="min-h-[44px] px-3.5 rounded-xl bg-surface-container-low border border-outline text-[14px] text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:border-primary transition-colors"
                    />
                  </label>
                </div>

                {formError && (
                  <p className="text-[13px] text-warm-peach" role="alert">
                    {formError}
                  </p>
                )}

                {/* Icon Picker */}
                <div className="flex flex-col gap-2">
                  <span className="text-[13px] text-on-surface-variant">選擇圖示</span>
                  <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
                    {ICON_OPTIONS.map(({ key, label, Icon }) => {
                      const active = customIcon === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setCustomIcon(key)}
                          title={label}
                          aria-label={label}
                          aria-pressed={active}
                          className={`min-h-[40px] rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
                            active
                              ? 'bg-primary-container border-primary text-primary'
                              : 'bg-surface-container-low border-outline text-on-surface-variant hover:text-on-surface hover:border-outline-variant'
                          }`}
                        >
                          <Icon className="w-4 h-4" aria-hidden="true" />
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Default Duration */}
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13px] text-on-surface-variant">預設時長</span>
                    <span className="text-[14px] font-semibold text-primary tabular-nums">
                      {customMinutes} 分鐘
                    </span>
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={30}
                    step={1}
                    value={customMinutes}
                    onChange={(e) => setCustomMinutes(Number(e.target.value))}
                    aria-label="自訂儀式預設時長"
                    className="offnight-slider"
                  />
                </div>

                {/* Save to Library Toggle */}
                <button
                  type="button"
                  onClick={() => setSaveToLibrary((prev) => !prev)}
                  aria-pressed={saveToLibrary}
                  className="flex items-center gap-2.5 text-[13px] text-on-surface cursor-pointer self-start py-1"
                >
                  <span
                    className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors shrink-0 ${
                      saveToLibrary
                        ? 'bg-primary border-primary text-on-primary'
                        : 'bg-surface-container-low border-outline text-transparent'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" strokeWidth={2.5} aria-hidden="true" />
                  </span>
                  <span>同時存入我的活動模組庫，方便之後一鍵加入</span>
                </button>

                <div className="flex items-center justify-end gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={resetCustomForm}
                    className="min-h-[42px] px-4 rounded-xl bg-surface-container-high border border-outline text-[14px] font-medium text-on-surface-variant hover:text-on-surface cursor-pointer"
                  >
                    取消
                  </button>
                  <button
                    type="submit"
                    className="min-h-[42px] px-5 rounded-xl bg-primary hover:bg-primary-hover text-[14px] font-semibold text-on-primary cursor-pointer transition-colors"
                  >
                    加入今晚儀式
                  </button>
                </div>
              </form>
            )}
          </section>
        </div>

        {/* Right Column: Fine-Tune Panel & Immersive Preview */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          {/* Fine-Tune Panel */}
          <div className="rounded-[20px] bg-surface-container border border-outline p-5 flex flex-col gap-5">
            {activeItem && (
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[15px] font-medium text-on-surface truncate">
                    {activeItem.kind}設定
                  </span>
                  <div className="flex items-center gap-2.5 shrink-0">
                    <span className="text-[15px] font-semibold text-primary tabular-nums">
                      {activeItem.minutes} 分鐘
                    </span>
                    <button
                      type="button"
                      onClick={() => setEditingSelected((prev) => !prev)}
                      className="min-h-[30px] px-2.5 rounded-full bg-surface-container-high border border-outline text-[12px] text-on-surface-variant hover:text-on-surface hover:border-primary transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {editingSelected ? '完成' : '編輯名稱'}
                    </button>
                  </div>
                </div>

                {editingSelected && (
                  <div className="flex flex-col gap-2.5 p-3 rounded-2xl bg-surface-container-low border border-outline">
                    <input
                      type="text"
                      maxLength={16}
                      value={activeItem.kind}
                      onChange={(e) => updateActiveItem({ kind: e.target.value })}
                      aria-label="儀式名稱"
                      placeholder="儀式名稱"
                      className="min-h-[40px] px-3 rounded-xl bg-surface-container border border-outline text-[14px] text-on-surface focus:outline-none focus:border-primary"
                    />
                    <input
                      type="text"
                      maxLength={24}
                      value={activeItem.subtitle}
                      onChange={(e) => updateActiveItem({ subtitle: e.target.value })}
                      aria-label="簡短說明"
                      placeholder="簡短說明"
                      className="min-h-[40px] px-3 rounded-xl bg-surface-container border border-outline text-[13px] text-on-surface focus:outline-none focus:border-primary"
                    />
                    <div className="grid grid-cols-5 gap-1.5 pt-0.5">
                      {ICON_OPTIONS.map(({ key, label, Icon }) => {
                        const active = resolveIconKey(activeItem) === key;
                        return (
                          <button
                            key={key}
                            type="button"
                            onClick={() => updateActiveItem({ iconKey: key })}
                            title={label}
                            aria-label={label}
                            aria-pressed={active}
                            className={`min-h-[36px] rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                              active
                                ? 'bg-primary-container border-primary text-primary'
                                : 'bg-surface-container border-outline text-on-surface-variant hover:text-on-surface'
                            }`}
                          >
                            <Icon className="w-4 h-4" aria-hidden="true" />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <input
                  type="range"
                  min={5}
                  max={30}
                  step={1}
                  value={activeItem.minutes}
                  onChange={(e) =>
                    updateActiveItem({ minutes: Number(e.target.value) })
                  }
                  aria-label={`${activeItem.kind}時長`}
                  className="offnight-slider"
                />
                <div className="flex items-center justify-between text-xs text-on-surface-variant tabular-nums">
                  <span>5 分鐘</span>
                  <span>30 分鐘</span>
                </div>
              </div>
            )}

            <div className="h-px bg-outline" />

            {/* Soundscape Selector */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[14px] font-medium text-on-surface">背景聲景</span>
                {soundscape !== 'silent' && (
                  <button
                    type="button"
                    onClick={togglePreview}
                    className="min-h-[34px] px-3 py-1 rounded-full bg-surface-container-high border border-outline text-[12px] font-medium text-on-surface hover:border-primary inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {previewPlaying ? (
                      <>
                        <Square className="w-3 h-3 text-primary fill-primary" aria-hidden="true" />
                        <span>停止試聽</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                        <span>試聽聲景</span>
                      </>
                    )}
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {SOUNDSCAPE_OPTIONS.map((opt) => {
                  const active = soundscape === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSoundscapeClick(opt.id)}
                      aria-pressed={active}
                      className={`min-h-[40px] px-4 py-2 rounded-full border text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-primary-container border-primary text-on-primary-container'
                          : 'bg-surface-container-high border-outline text-on-surface-variant hover:text-on-surface'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
              <p className="text-[12px] text-on-surface-variant">
                {SOUNDSCAPE_OPTIONS.find((s) => s.id === soundscape)?.description}
              </p>
            </div>
          </div>

          {/* Immersive Execution Preview Card */}
          <div className="rounded-[20px] bg-surface-container border border-outline p-5 flex flex-col items-center text-center gap-3 relative overflow-hidden">
            <span className="text-[12px] text-on-surface-variant">
              沉浸式執行畫面預覽
            </span>
            <div className="relative w-36 h-36 flex items-center justify-center my-1">
              <div className="absolute inset-2 rounded-full bg-primary/35 blur-2xl animate-breathe pointer-events-none" />
              <div className="relative w-28 h-28 rounded-full border border-outline bg-surface flex flex-col items-center justify-center gap-0.5 px-2">
                <span className="font-mono text-[28px] font-medium text-on-surface tabular-nums leading-none">
                  {activePreviewMins}:00
                </span>
                <span className="text-[12px] text-primary mt-1 truncate max-w-full">
                  {activeItem ? `${activeItem.kind}中` : '準備中'}
                </span>
              </div>
            </div>
            <p className="text-[13px] text-on-surface-variant">
              時間到將自動銜接下一項活動，無須緊盯螢幕
            </p>
          </div>

          {/* Start CTA */}
          <button
            type="button"
            onClick={handleStart}
            className="w-full min-h-[50px] px-6 py-3 rounded-[16px] bg-primary-container border border-primary/50 hover:border-primary text-on-primary-container text-[15px] font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" aria-hidden="true" />
            <span>立即開始這套儀式</span>
          </button>
        </div>
      </div>
    </div>
  );
}

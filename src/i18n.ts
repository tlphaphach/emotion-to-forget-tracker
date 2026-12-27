import type { IntensityLevel, Language, TriggerId } from './types';

export interface LocalizedCopy {
  documentTitle: string;
  appTitle: string;
  appSubtitle: string;
  navAriaLabel: string;
  navRelease: string;
  navVault: string;
  langToggleAriaLabel: string;
  signIn: string;
  signingIn: string;
  signOut: string;
  signedInAs: (label: string) => string;
  openInBrowser: string;
  authPopupNotice: string;
  authGenericError: string;
  saveError: string;
  loadError: string;
  deleteError: string;
  reflectionError: string;
  dismiss: string;
  composerHeading: string;
  composerLead: string;
  composerPlaceholder: string;
  composerLabel: string;
  intensityLabel: string;
  intensityHint: string;
  triggerLabel: string;
  charCounter: (count: number, max: number) => string;
  validationEmpty: string;
  validationTooLong: (max: number) => string;
  sealAndRelease: string;
  sealing: string;
  signInToSealHint: string;
  privacyNote: string;
  intensityNames: Record<IntensityLevel, string>;
  intensityDescriptions: Record<IntensityLevel, string>;
  triggers: Record<TriggerId, string>;
  ritualTitle: string;
  ritualSub: string;
  ritualBreathing: string;
  ritualWriteAnother: string;
  ritualVisitVault: string;
  affirmations: readonly string[];
  vaultHeading: string;
  vaultSubtitle: string;
  vaultSignedOutTitle: string;
  vaultSignedOutBody: string;
  vaultEmptyTitle: string;
  vaultEmptyBody: string;
  vaultWriteFirst: string;
  vaultLoading: string;
  vaultStatTotal: string;
  vaultStatTopTrigger: string;
  vaultStatAvgIntensity: string;
  vaultStatNone: string;
  filterAll: string;
  filterAriaLabel: string;
  sealedBadge: string;
  peekPrompt: string;
  peekButton: string;
  resealButton: string;
  reflectionLabel: string;
  reflectionPlaceholder: string;
  saveReflection: string;
  savingReflection: string;
  reflectionSaved: string;
  burnButton: string;
  burnConfirmPrompt: string;
  burnConfirmYes: string;
  burnCancel: string;
  burning: string;
  justNow: string;
  footerNote: string;
  intensityOutOfFive: (level: IntensityLevel) => string;
  vaultCountFiltered: (shown: number, total: number) => string;
}

export const COPY: Record<Language, LocalizedCopy> = {
  en: {
    documentTitle: 'Let It Go — Emotional Release Sanctuary',
    appTitle: 'Let It Go',
    appSubtitle: 'Write it down, seal it away, and leave it behind.',
    navAriaLabel: 'Primary navigation',
    navRelease: 'Release',
    navVault: 'Sealed Vault',
    langToggleAriaLabel: 'Switch language',
    signIn: 'Sign in with Google',
    signingIn: 'Signing in…',
    signOut: 'Sign out',
    signedInAs: (label) => `Signed in as ${label}`,
    openInBrowser: 'Open in Browser to Sign In',
    authPopupNotice:
      'Sign-in popup could not complete inside this preview. Open the page in a browser tab to continue.',
    authGenericError: 'Could not complete sign-in. Please try again.',
    saveError: 'Unable to seal this note right now. Please try again.',
    loadError: 'Unable to load your sealed vault right now.',
    deleteError: 'Unable to erase this entry right now. Please try again.',
    reflectionError: 'Unable to save your reflection right now. Please try again.',
    dismiss: 'Dismiss',
    composerHeading: 'Leave the heavy moment here',
    composerLead:
      'Pour out everything that bothered you. When you tap seal, it tucks safely out of sight so your mind can rest.',
    composerLabel: 'What made you upset?',
    composerPlaceholder: 'Say it plainly, without filtering… then let it go.',
    intensityLabel: 'How heated does it feel?',
    intensityHint: 'Pick the level closest to right now.',
    triggerLabel: 'What sparked it?',
    charCounter: (count, max) => `${count.toLocaleString()} / ${max.toLocaleString()}`,
    validationEmpty: 'Write a few words first so there is something to seal away.',
    validationTooLong: (max) => `Please keep this note under ${max.toLocaleString()} characters.`,
    sealAndRelease: 'Seal & Let It Go',
    sealing: 'Sealing away…',
    signInToSealHint: 'You will be asked to sign in with Google when sealing your first note.',
    privacyNote: 'Your notes stay private to your account and hidden until you choose to peek.',
    intensityNames: {
      1: 'Simmering',
      2: 'Frustrated',
      3: 'Heated',
      4: 'Boiling',
      5: 'Volcanic',
    },
    intensityDescriptions: {
      1: 'A small itch that will pass soon',
      2: 'Definitely annoying and draining',
      3: 'Strong heat — worth writing out',
      4: 'Very upset and needing space',
      5: 'Overflowing — let it out safely',
    },
    triggers: {
      work: 'Work',
      chores: 'Chores',
      husband: 'Husband',
      family: 'Family',
      errands: 'Traffic & Errands',
      tired: 'Just Tired',
      other: 'Other',
    },
    ritualTitle: 'Sealed away.',
    ritualSub: 'That moment is no longer yours to carry today.',
    ritualBreathing: 'Inhale gently… exhale slowly',
    ritualWriteAnother: 'Write another note',
    ritualVisitVault: 'Open Sealed Vault',
    affirmations: [
      "It's safely sealed away. You don't have to carry it anymore.",
      'Take one slow breath. Your peace matters more than that moment.',
      'You let yourself feel it honestly, and now you can set it down.',
      'Nothing needs to be replayed in your head tonight. Rest easy.',
      'That storm is tucked behind paper and wax. You are lighter already.',
      'Be gentle with yourself today — you handled a hard moment well.',
    ],
    vaultHeading: 'Sealed Vault',
    vaultSubtitle:
      'Everything you released rests quietly behind frost. Peek only if you want to reflect or erase it forever.',
    vaultSignedOutTitle: 'Your quiet vault is waiting',
    vaultSignedOutBody:
      'Sign in with Google to view the moments you have sealed away across all your devices.',
    vaultEmptyTitle: 'Your vault is peacefully empty',
    vaultEmptyBody:
      'Whenever something frustrates you, write it on the Release page and tuck it out of sight here.',
    vaultWriteFirst: 'Go to Release',
    vaultLoading: 'Gathering your sealed notes…',
    vaultStatTotal: 'Moments let go',
    vaultStatTopTrigger: 'Most common spark',
    vaultStatAvgIntensity: 'Average heat',
    vaultStatNone: '—',
    filterAll: 'All',
    filterAriaLabel: 'Filter sealed notes by trigger',
    sealedBadge: 'Sealed',
    peekPrompt: 'Sealed away — tap to peek',
    peekButton: 'Peek',
    resealButton: 'Re-seal',
    reflectionLabel: 'Gentle reflection',
    reflectionPlaceholder: 'Now that it has passed…',
    saveReflection: 'Save reflection',
    savingReflection: 'Saving…',
    reflectionSaved: 'Reflection saved',
    burnButton: 'Burn forever',
    burnConfirmPrompt: 'Erase this note permanently?',
    burnConfirmYes: 'Yes, erase it',
    burnCancel: 'Keep sealed',
    burning: 'Erasing…',
    justNow: 'Just now',
    footerNote: 'Private by design. Sealed until you decide otherwise.',
    intensityOutOfFive: (level) => `${level}/5`,
    vaultCountFiltered: (shown, total) =>
      shown === total ? `${total} sealed` : `Showing ${shown} of ${total} sealed`,
  },
  vi: {
    documentTitle: 'Gửi Lại & Quên Đi — Góc Nhỏ Bình Yên',
    appTitle: 'Gửi Lại & Quên Đi',
    appSubtitle: 'Viết hết ra đây, cất kín lại rồi quên luôn nhé.',
    navAriaLabel: 'Điều hướng chính',
    navRelease: 'Thả nhẹ',
    navVault: 'Hộp kín',
    langToggleAriaLabel: 'Đổi ngôn ngữ',
    signIn: 'Đăng nhập bằng Google',
    signingIn: 'Đang đăng nhập…',
    signOut: 'Đăng xuất',
    signedInAs: (label) => `Đang đăng nhập: ${label}`,
    openInBrowser: 'Mở trong trình duyệt để đăng nhập',
    authPopupNotice:
      'Cửa sổ đăng nhập không mở được trong khung xem trước này. Hãy mở trang ở tab trình duyệt riêng để tiếp tục.',
    authGenericError: 'Chưa thể hoàn tất đăng nhập. Em thử lại nhé.',
    saveError: 'Chưa thể cất lá thư này lúc này. Em thử lại nhé.',
    loadError: 'Chưa thể tải hộp kín của em lúc này.',
    deleteError: 'Chưa thể xóa ghi chép này lúc này. Em thử lại nhé.',
    reflectionError: 'Chưa thể lưu dòng suy ngẫm lúc này. Em thử lại nhé.',
    dismiss: 'Đóng',
    composerHeading: 'Để lại chuyện nặng lòng ở đây',
    composerLead:
      'Cứ viết hết những gì làm em bực ra nhé. Bấm cất lại rồi thì mọi thứ sẽ được che đi để lòng em nhẹ hơn.',
    composerLabel: 'Chuyện gì vừa làm em khó chịu?',
    composerPlaceholder: 'Cứ nói thật hết, không cần trau chuốt đâu… viết xong là quên luôn.',
    intensityLabel: 'Mức độ bực bội lúc này?',
    intensityHint: 'Chọn mức gần nhất với cảm giác của em.',
    triggerLabel: 'Chuyện này xuất phát từ đâu?',
    charCounter: (count, max) => `${count.toLocaleString('vi-VN')} / ${max.toLocaleString('vi-VN')}`,
    validationEmpty: 'Em viết vài dòng trước nhé rồi mình cất đi.',
    validationTooLong: (max) => `Em giữ ghi chép dưới ${max.toLocaleString('vi-VN')} ký tự nhé.`,
    sealAndRelease: 'Cất vào hộp kín & Quên đi',
    sealing: 'Đang niêm phong…',
    signInToSealHint: 'Lần đầu cất ghi chép, trang sẽ mời em đăng nhập bằng Google.',
    privacyNote: 'Mọi ghi chép đều riêng tư với tài khoản của em và được làm mờ cho tới khi em muốn xem lại.',
    intensityNames: {
      1: 'Hơi khó chịu',
      2: 'Bực bội',
      3: 'Nóng mặt',
      4: 'Tức điên',
      5: 'Bùng nổ',
    },
    intensityDescriptions: {
      1: 'Gợn nhỏ thôi, chút nữa là qua',
      2: 'Khá khó chịu và làm tụt năng lượng',
      3: 'Đang nóng rồi — viết ra cho nhẹ',
      4: 'Rất bực, cần khoảng lặng một chút',
      5: 'Tràn ly rồi — xả hết ra đây cho an toàn',
    },
    triggers: {
      work: 'Công việc',
      chores: 'Việc nhà',
      husband: 'Ông xã',
      family: 'Gia đình',
      errands: 'Ra ngoài',
      tired: 'Chỉ là mệt',
      other: 'Chuyện khác',
    },
    ritualTitle: 'Đã cất kỹ rồi.',
    ritualSub: 'Chuyện đó không còn phải nằm trong lòng em nữa.',
    ritualBreathing: 'Hít vào thật êm… thở ra thật chậm',
    ritualWriteAnother: 'Viết thêm lá khác',
    ritualVisitVault: 'Mở hộp kín',
    affirmations: [
      'Chuyện này đã được cất kỹ rồi. Em không cần mang theo trong lòng nữa nhé.',
      'Thở chậm một nhịp nhé. Sự bình yên của em quan trọng hơn chuyện đó nhiều.',
      'Em đã cho phép mình nói thật cảm xúc rồi, giờ nhẹ nhàng đặt xuống thôi.',
      'Đêm nay không cần nghĩ đi nghĩ lại nữa đâu. Nghỉ ngơi cho thật êm nhé.',
      'Cơn bực đã được niêm phong gọn gàng rồi. Lòng em đã nhẹ hơn một chút rồi đấy.',
      'Thương bản thân mình một chút nhé — em đã đi qua một khoảnh khắc không dễ dàng rồi.',
    ],
    vaultHeading: 'Hộp kín',
    vaultSubtitle:
      'Những chuyện em đã thả xuống đều nằm yên sau lớp kính mờ. Chỉ mở ra khi em thật sự muốn nhìn lại hoặc xóa hẳn.',
    vaultSignedOutTitle: 'Hộp kín bình yên đang chờ em',
    vaultSignedOutBody:
      'Đăng nhập bằng Google để xem lại những khoảnh khắc em đã cất đi trên mọi thiết bị.',
    vaultEmptyTitle: 'Hộp kín đang rất bình yên',
    vaultEmptyBody:
      'Mỗi khi có chuyện làm em bực, hãy viết bên trang Thả nhẹ rồi cất gọn vào đây nhé.',
    vaultWriteFirst: 'Sang trang Thả nhẹ',
    vaultLoading: 'Đang mở hộp kín…',
    vaultStatTotal: 'Lần đã buông bỏ',
    vaultStatTopTrigger: 'Lý do hay gặp',
    vaultStatAvgIntensity: 'Độ nóng trung bình',
    vaultStatNone: '—',
    filterAll: 'Tất cả',
    filterAriaLabel: 'Lọc ghi chép theo nguyên nhân',
    sealedBadge: 'Đã niêm phong',
    peekPrompt: 'Đã cất kín — chạm để xem lại',
    peekButton: 'Xem lại',
    resealButton: 'Cất kín lại',
    reflectionLabel: 'Dòng suy ngẫm nhẹ nhàng',
    reflectionPlaceholder: 'Giờ nguôi rồi, nghĩ lại thấy…',
    saveReflection: 'Lưu suy ngẫm',
    savingReflection: 'Đang lưu…',
    reflectionSaved: 'Đã lưu suy ngẫm',
    burnButton: 'Xóa vĩnh viễn',
    burnConfirmPrompt: 'Xóa hẳn ghi chép này mãi mãi?',
    burnConfirmYes: 'Đúng, xóa hẳn',
    burnCancel: 'Giữ lại trong hộp',
    burning: 'Đang xóa…',
    justNow: 'Vừa xong',
    footerNote: 'Riêng tư tuyệt đối. Cất kín cho tới khi em muốn mở lại.',
    intensityOutOfFive: (level) => `${level}/5`,
    vaultCountFiltered: (shown, total) =>
      shown === total ? `${total} ghi chép đã cất` : `Đang hiện ${shown}/${total} ghi chép`,
  },
};

export function detectInitialLanguage(): Language {
  if (typeof window === 'undefined') {
    return 'en';
  }
  const param = new URLSearchParams(window.location.search).get('lang');
  if (param === 'vi' || param === 'en') {
    return param;
  }
  const browserLang = window.navigator.language?.toLowerCase() ?? '';
  return browserLang.startsWith('vi') ? 'vi' : 'en';
}

export function syncLanguageInUrl(lang: Language): void {
  if (typeof window === 'undefined') {
    return;
  }
  const url = new URL(window.location.href);
  url.searchParams.set('lang', lang);
  window.history.replaceState(null, '', url.toString());
}

import AddLine from '@mingcute/react/core-regular/add'
import CheckLine from '@mingcute/react/core-regular/check'
import DeleteBackLine from '@mingcute/react/core-regular/delete-back'
import DownLine from '@mingcute/react/core-regular/down'
import DownloadLine from '@mingcute/react/core-regular/download-2'
import FingerTapLine from '@mingcute/react/core-regular/finger-tap'
import InformationLine from '@mingcute/react/core-regular/information'
import LeftLine from '@mingcute/react/core-regular/left'
import MailLine from '@mingcute/react/core-regular/mail'
import MapLine from '@mingcute/react/core-regular/map'
import QuestionLine from '@mingcute/react/core-regular/question'
import RightLine from '@mingcute/react/core-regular/right'
import SettingsLine from '@mingcute/react/core-regular/settings-3'
import SettingsHorizontalLine from '@mingcute/react/core-regular/settings-horizontal'
import SidebarRightLine from '@mingcute/react/core-regular/sidebar-right'
import UpLine from '@mingcute/react/core-regular/up'
import UserLine from '@mingcute/react/core-regular/user-3'
import VolumeLine from '@mingcute/react/core-regular/volume'
import CloseLine from '@mingcute/react/core-regular/close'
import DeleteLine from '@mingcute/react/core-regular/delete-2'
import SearchLine from '@mingcute/react/core-regular/search'
import PinLine from '@mingcute/react/core-regular/pin'
import AlarmLine from '@mingcute/react/core-regular/alarm-1'
import PlayLine from '@mingcute/react/core-regular/play'
import PauseLine from '@mingcute/react/core-regular/pause'
import RefreshLine from '@mingcute/react/core-regular/refresh-1'
import StarLine from '@mingcute/react/core-regular/star'
import EditLine from '@mingcute/react/core-regular/edit-2'
import RepeatLine from '@mingcute/react/core-regular/repeat'
import LocationLine from '@mingcute/react/core-regular/location'
import SendPlaneLine from '@mingcute/react/core-regular/send-plane'
import PinFill from '@mingcute/react/core-filled/pin'
import StarFill from '@mingcute/react/core-filled/star'
import SettingsFill from '@mingcute/react/core-filled/settings-3'
import SettingsHorizontalFill from '@mingcute/react/core-filled/settings-horizontal'
import UserFill from '@mingcute/react/core-filled/user-3'
import VolumeFill from '@mingcute/react/core-filled/volume'
import MapFill from '@mingcute/react/core-filled/map'
import DownloadFill from '@mingcute/react/core-filled/download-2'
import QuestionFill from '@mingcute/react/core-filled/question'
import InformationFill from '@mingcute/react/core-filled/information'
import MailFill from '@mingcute/react/core-filled/mail'
import SidebarRightFill from '@mingcute/react/core-filled/sidebar-right'

// كل أيقونات التطبيق من مكتبة MingCute. لكل أيقونة حالتان: Line عادةً، وFill عند الضغط أو عندما يكون المستخدم داخل ما تمثله.
// ملفاتها داخل التطبيق نفسه، فتعمل بدون إنترنت.
function line(Icon) {
  return function UiIcon({ size = 24, ...props }) {
    return <Icon size={size} aria-hidden="true" {...props} />
  }
}

// رسم الأيقونات المصمتة على شبكة 24. الأصناف في app.css:
// ink الحبر، وmark اللمسة الخردلية، وcut ما يُقص بلون الورقة، ومع line خطوط، وhalo فراغ حول الشكل
export function SolidSvg({ children, size = 24 }) {
  return (
    <svg className="solid-icon" width={size} height={size} viewBox="0 0 24 24" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  )
}

// أيقونات الشريط السفلي وعمود اللابتوب: بلون الحبر وحده، واللمسة الخردلية تظهر حين تكون في مكانها
function solidState(parts) {
  return function BarIcon({ size = 24, active = false }) {
    return (
      <span className="state-icon" data-active={active} aria-hidden="true">
        <SolidSvg size={size}>{parts}</SolidSvg>
      </span>
    )
  }
}

// سهم «أدواتي»: يرفع عمود الأدوات
export const ArrowUpIcon = solidState(<path className="ink-line" d="M4.5 15.8 12 8.3l7.5 7.5" strokeWidth="3.2" />)
export const MineIcon = solidState(
  <>
    <rect className="ink" x="12.8" y="3.2" width="8" height="8" rx="2.2" />
    <rect className="ink" x="3.2" y="3.2" width="8" height="8" rx="2.2" />
    <rect className="ink" x="12.8" y="12.8" width="8" height="8" rx="2.2" />
    <circle className="mark" cx="7.2" cy="16.8" r="4.1" />
  </>,
)
export const TuneIcon = solidState(
  <>
    <path className="ink-line" d="M3.5 7h17M3.5 17h17" strokeWidth="2.5" />
    <circle className="mark halo" cx="8.5" cy="7" r="3.2" strokeWidth="1.5" />
    <circle className="mark halo" cx="15.5" cy="17" r="3.2" strokeWidth="1.5" />
  </>,
)
export const TallyIcon = solidState(
  <>
    <rect className="ink" x="3.2" y="12" width="5" height="8.8" rx="1.6" />
    <rect className="mark" x="9.5" y="3.2" width="5" height="17.6" rx="1.6" />
    <rect className="ink" x="15.8" y="8" width="5" height="12.8" rx="1.6" />
  </>,
)
export const ShopIcon = solidState(
  <>
    <path className="ink" d="M5.9 7.5h12.2a1.6 1.6 0 0 1 1.6 1.4l1.1 9.8a2 2 0 0 1-2 2.2H5.2a2 2 0 0 1-2-2.2l1.1-9.8a1.6 1.6 0 0 1 1.6-1.4z" />
    <path className="ink-line" d="M8.3 7.5V6.7a3.7 3.7 0 0 1 7.4 0v.8" strokeWidth="2.2" />
    <path className="mark-line on-ink" d="M8.7 11.5a3.4 3.4 0 0 0 6.6 0" strokeWidth="2" />
  </>,
)
export const DayIcon = solidState(
  <>
    <circle className="mark" cx="12" cy="12" r="4.7" />
    <path className="ink-line" d="M12 2.6v1.9M12 19.5v1.9M2.6 12h1.9M19.5 12h1.9M5.4 5.4l1.3 1.3M17.3 17.3l1.3 1.3M18.6 5.4l-1.3 1.3M6.7 17.3l-1.3 1.3" strokeWidth="2.3" />
  </>,
)

// المكوّن المشترك للحالتين. الطبقتان فوق بعضهما فلا يتغير الحجم ولا المكان عند التبديل.
// active تعني أن المستخدم داخل ما تمثله الأيقونة، والضغط يتولاه CSS.
// scale: معامل بسيط لتوازن الأيقونة بصرياً مع بقية الأدوات
export function dual(LineIcon, FillIcon, scale = 1) {
  return function StateIcon({ size = 24, active = false }) {
    const pixels = Math.round(size * scale)
    return (
      <span className="state-icon" data-active={active} style={{ width: pixels, height: pixels }} aria-hidden="true">
        <LineIcon size={pixels} className="state-icon-line" />
        <FillIcon size={pixels} className="state-icon-fill" />
      </span>
    )
  }
}

export const GearIcon = dual(SettingsLine, SettingsFill)
export const SidebarIcon = dual(SidebarRightLine, SidebarRightFill)
export const PlusIcon = line(AddLine)
export const PersonIcon = dual(UserLine, UserFill)
export const BackIcon = line(RightLine)
export const SoundIcon = dual(VolumeLine, VolumeFill)
export const GuideIcon = dual(MapLine, MapFill)
export const ChevronUpIcon = line(UpLine)
export const DownloadIcon = dual(DownloadLine, DownloadFill)
export const CheckIcon = line(CheckLine)
export const ChevronDownIcon = line(DownLine)
export const HandIcon = line(FingerTapLine)
export const ChevronStartIcon = line(LeftLine)
export const SlidersIcon = dual(SettingsHorizontalLine, SettingsHorizontalFill)
export const HelpIcon = dual(QuestionLine, QuestionFill)
export const InfoIcon = dual(InformationLine, InformationFill)
export const MailIcon = dual(MailLine, MailFill)
export const BackspaceIcon = line(DeleteBackLine)
export const CloseIcon = line(CloseLine)
export const DeleteIcon = line(DeleteLine)
export const SearchIcon = line(SearchLine)
export const PinIcon = dual(PinLine, PinFill)
export const AlarmIcon = line(AlarmLine)
export const PlayIcon = line(PlayLine)
export const PauseIcon = line(PauseLine)
export const RefreshIcon = line(RefreshLine)
export const StarIcon = dual(StarLine, StarFill)
export const EditIcon = line(EditLine)
export const RepeatIcon = line(RepeatLine)
export const LocationIcon = line(LocationLine)
export const SendIcon = line(SendPlaneLine)

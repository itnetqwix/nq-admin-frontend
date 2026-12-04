import {
  Plus, X, Search, Pencil, Copy, RefreshCw, RotateCcw, Send, ExternalLink, Trash2,
  Eye, ChevronDown, ChevronRight, ChevronLeft, TriangleAlert, Inbox, Tag, Download,
  Calendar, Home, UserSearch, Save, Heart, History, ArrowDown, ArrowUp, Undo2, Info,
  User, Globe, Monitor, Clock, CloudUpload, Lightbulb, GripVertical, Megaphone, Check,
  Circle
} from 'lucide-react'

const MAP = {
  Add: Plus,
  Close: X,
  Search,
  Edit: Pencil,
  EditOutlined: Pencil,
  ContentCopy: Copy,
  ContentCopyOutlined: Copy,
  Refresh: RefreshCw,
  Replay: RotateCcw,
  ReplayCircleFilled: RotateCcw,
  Send,
  OpenInNew: ExternalLink,
  Delete: Trash2,
  DeleteOutline: Trash2,
  DeleteOutlineOutlined: Trash2,
  Visibility: Eye,
  ExpandMore: ChevronDown,
  ChevronRight,
  ChevronLeft,
  NavigateNext: ChevronRight,
  NavigateBefore: ChevronLeft,
  WarningAmber: TriangleAlert,
  WarningAmberOutlined: TriangleAlert,
  InboxOutlined: Inbox,
  LocalOfferOutlined: Tag,
  Download,
  DownloadOutlined: Download,
  FileDownloadOutlined: Download,
  EventNoteOutlined: Calendar,
  HomeOutlined: Home,
  PersonSearchOutlined: UserSearch,
  SaveAs: Save,
  FavoriteBorder: Heart,
  HistoryOutlined: History,
  KeyboardArrowDown: ArrowDown,
  KeyboardArrowUp: ArrowUp,
  Restore: Undo2,
  UndoOutlined: Undo2,
  InfoOutlined: Info,
  PersonOutline: User,
  Public: Globe,
  Devices: Monitor,
  Http: Globe,
  Schedule: Clock,
  CloudUploadOutlined: CloudUpload,
  LightbulbOutlined: Lightbulb,
  DragIndicator: GripVertical,
  CampaignOutlined: Megaphone,
  Check,
  CancelPresentation: X,
  PlayArrowRounded: ChevronRight,
  ToggleOn: Check,
  NoteAddOutlined: Plus,
  TimelineOutlined: History
}

export function muiIcon(name) {
  const Icon = MAP[name] || Circle
  return function MuiIcon({ fontSize = 18, sx, ...rest }) {
    const size = typeof fontSize === 'number' ? fontSize : 18
    return <Icon size={size} {...rest} />
  }
}

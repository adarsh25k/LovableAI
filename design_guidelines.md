# Lovable++ AI Design Guidelines

## Design Approach

**System-Based Approach** inspired by modern AI chat interfaces (ChatGPT, Linear, Cursor) with emphasis on productivity, information density, and seamless multi-model interaction. Focus on clean layouts, clear hierarchy, and efficient workflows.

## Core Design Principles

1. **Clarity First**: Every interface element serves a clear purpose
2. **Density with Breathing Room**: Information-rich but never cluttered
3. **Instant Feedback**: Real-time status indicators for all AI interactions
4. **Spatial Consistency**: Predictable layouts across all pages

## Typography System

**Font Family**: Inter (primary), JetBrains Mono (code)
- Display: text-4xl font-bold (page titles)
- Heading 1: text-2xl font-semibold (section headers)
- Heading 2: text-xl font-semibold (card headers, chat titles)
- Body: text-base font-normal (chat messages, descriptions)
- Small: text-sm (metadata, timestamps, labels)
- Code: font-mono text-sm (code blocks, API keys)

## Layout System

**Spacing Primitives**: Use 2, 4, 8, 12, 16 units consistently
- Component padding: p-4, p-6, p-8
- Section spacing: space-y-4, space-y-6, space-y-8
- Card gaps: gap-4, gap-6
- Margin: m-2, m-4, m-8

**Container Strategy**:
- Main content: max-w-7xl mx-auto px-4
- Chat area: max-w-4xl mx-auto
- Admin tables: w-full with responsive overflow
- Sidebar: w-64 fixed height

## Page Layouts

### Chat Interface (Main Page)
**Three-Column Layout**:
- Left Sidebar (w-64): Collapsible chat history, model selector at top, new chat button, pinned chats section
- Center Content (flex-1): Chat messages container with streaming responses, input box fixed at bottom, model avatar + name in header
- Right Panel (w-80, optional toggle): Current model info, token counter, latency display, export options

**Chat Message Structure**:
- User messages: Align right, max-w-2xl, p-4 rounded-lg
- AI messages: Align left, full-width, p-4 with model avatar (h-8 w-8)
- Typing indicator: Animated dots, height matches message padding

### Admin Dashboard (/admin)
**Dashboard Grid Layout**:
- Top Stats Bar: 4-column grid (grid-cols-4) showing total keys, active models, requests today, avg latency
- Main Content: 2-column grid (grid-cols-1 lg:grid-cols-3)
  - Left (col-span-2): API keys table with actions
  - Right (col-span-1): Quick actions panel + recent activity feed

**API Keys Table**:
- Headers: Model name, Provider, Status (toggle), Usage count, Actions
- Row height: min-h-16 with p-4
- Action buttons: Icon buttons (h-8 w-8) for edit, delete, rotate
- Status toggles: Switch component (h-6 w-12)

### Community Hub
**Masonry Grid Layout** (avoid generic hero):
- Featured projects: 2-column grid (md:grid-cols-2) with large cards (h-80)
- Project cards: 3-column grid (lg:grid-cols-3 md:grid-cols-2) with hover elevation
- Card structure: Image/preview (h-48), title (text-xl), description (text-sm line-clamp-3), metadata bar (flex items-center gap-4)
- Leaderboard sidebar: Fixed w-80 on desktop, full-width on mobile

### Code Playground
**Split-Panel Layout**:
- Editor (w-1/2): Monaco-style code editor with tabs for multiple files
- Output (w-1/2): Console output, preview iframe, or result display
- Top toolbar: Language selector, run button (prominent), clear output, share button

## Component Library

### Navigation
**Top Header** (h-16):
- Logo + app name (text-xl font-bold)
- Center: Model dropdown with avatar icons
- Right: Profile menu, settings icon, notifications bell

**Sidebar Navigation**:
- Section headers (text-xs uppercase tracking-wide font-semibold)
- Nav items: p-3 rounded-lg, flex items-center gap-3
- Active state: Distinct visual treatment
- Collapse toggle: Icon button at bottom

### Forms & Inputs
**Chat Input**:
- Textarea with auto-resize (min-h-12 max-h-40)
- Send button: Circular, positioned absolute right (h-10 w-10)
- Attachment button: Icon button left of input

**Admin Forms**:
- Input fields: h-12 px-4 rounded-lg with border
- Labels: text-sm font-medium mb-2
- Helper text: text-xs below input
- Action buttons: h-10 px-6 rounded-lg

### Cards
**Chat History Cards**: p-4 rounded-lg, hover:shadow-md, flex justify-between items-center
**Project Cards**: p-6 rounded-xl, aspect-video for previews
**Stat Cards**: p-6 rounded-lg, flex flex-col gap-2
**Analytics Cards**: p-8 rounded-xl with chart area (h-64)

### Data Display
**Tables**: 
- Header row: sticky top-0 with backdrop-blur
- Rows: hover:bg-opacity transition
- Cell padding: px-6 py-4
- Borders: border-b on rows

**Model Avatars**:
- Size: h-8 w-8 (chat) or h-12 w-12 (selection)
- Rounded: rounded-full
- Emoji/icon based: 🧠 (DeepSeek), 💻 (Qwen), 🎨 (Nous Hermes), 📘 (Llama), 🔍 (Research)

### Overlays & Modals
**Modal Structure**:
- Backdrop: fixed inset-0 backdrop-blur-sm
- Content: max-w-2xl mx-auto mt-20 p-8 rounded-2xl
- Close button: Absolute top-4 right-4

**Floating Action Button** (Start Chat):
- Fixed bottom-8 right-8
- h-14 w-14 rounded-full
- Shadow-xl with subtle pulse animation

### Feedback Elements
**Loading States**:
- Skeleton screens: h-4 w-full animate-pulse for text, h-48 for cards
- Streaming indicator: Gradient shimmer effect on typing
- Progress bars: h-1 rounded-full

**Notifications**:
- Toast position: fixed top-4 right-4
- Size: max-w-sm p-4 rounded-lg
- Auto-dismiss after 5s

## Animations

**Strategic Animation Use** (minimal):
- Sidebar expand/collapse: duration-200 ease-in-out
- Chat message entrance: Slide up with fade (duration-300)
- Typing indicator: Pulsing dots
- Modal entry: Scale from 0.95 to 1 with fade
- NO complex scroll animations or unnecessary motion

## Responsive Breakpoints

**Mobile (< 768px)**:
- Hide sidebar by default, overlay on toggle
- Stack admin dashboard to single column
- Full-width chat input
- Bottom navigation bar for main actions

**Tablet (768px - 1024px)**:
- Collapsible sidebar (icons only)
- 2-column layouts remain
- Reduced padding (p-4 instead of p-8)

**Desktop (> 1024px)**:
- Full three-column chat layout
- Expanded sidebars
- Multi-column admin dashboard

## Images

**No hero image needed** - This is a productivity tool, not marketing page. Focus on functional UI.

**Icon Usage**: Heroicons via CDN for all interface icons (outline for inactive, solid for active states)
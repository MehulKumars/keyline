# Parts

Every part in Kulfi UI, by kind. This list is written by `pnpm generate`. Under a part are the props of what it exports, without `className`, `children` and what the element or Base UI part takes. Install one with `npx shadcn@latest add MehulKumars/keyline/<name>`.

<!-- parts:start -->
### Components

**Actions**
- `action-bar`: Comes up when rows are selected: how many, what can be done with them, and a way out. Escape clears.
  - ActionBar: count, onClear, actions: {id, label, icon, onClick, disabled?}[], total?, onSelectAll?, busy?, position?: 'sticky'|'fixed'
- `button`: Starts an action. Seven variants, eight sizes, and a loading state that keeps its width.
  - Button: variant?: 'primary'|'secondary'|'outline'|'ghost'|'soft'|'destructive'|'link', size?: 'xs'|'sm'|'md'|'lg'|'icon-xs'|'icon-sm'|'icon'|'icon-lg', loading?
- `button-group`: Buttons joined into one shape: a main action with a menu beside it, back and forward, smaller and larger.
  - ButtonGroup: label, orientation?: 'horizontal'|'vertical'

**Assistant**
- `diff-view`: Added and removed lines of a text or a file, one under the other, with accept and reject for each change.
  - DiffView: hunks: {id, oldStart, newStart, lines: {type: 'same'|'added'|'removed', text}[], title?, decision?: 'accepted'|'rejected'}[], filename?, onAccept?, onReject?, onUndo?, wrap?
- `prompt-input`: The box a person writes to an assistant in: grows with the text, takes files, has room for a model or mode picker and turns Send into Stop while the answer is made.
  - PromptInput: onSend, running?, onStop?, value?, defaultValue?, onValueChange?, draftKey?, accept?, maxSize?, tools?, label?, placeholder?, disabled?, ref?
- `reasoning`: What an assistant thought before its answer, folded to one quiet line with the time it took.
  - Reasoning: thinking?, seconds?, defaultOpen?, open?, onOpenChange?
- `source-list`: Where an answer comes from: numbered links with the place and the words it rests on.
  - SourceList: sources: {title, href, from?, quote?}[], label?, limit?
- `tool-call`: One step an agent took: running, done or failed, with the input and output folded under it.
  - ToolCall: title, status: 'running'|'done'|'failed', detail?, time?, input?, output?, error?, defaultOpen?, open?, onOpenChange?

**Brand**
- `logo`: A mark and a name on one line, lined up and spaced the same way at every size.
  - Logo: size?: 'sm'|'md'|'lg'|'xl', tone?: 'brand'|'plain', mark, name, markOnly?

**Charts**
- `area-chart`: A total over time, optionally stacked into what it is made of.
  - AreaChart: label, data, x, series: {key, label}[], format?, height?, stacked?
- `bar-chart`: Amounts across categories or periods, side by side or stacked.
  - BarChart: label, data, x, series: {key, label}[], format?, height?, stacked?
- `bar-list`: Names ranked by an amount, with the rest added up in one row.
  - BarList: label, items: {name, value, href?}[], unit, limit?, format?
- `burn-up-chart`: Finished work against all there is and an even pace, day by day. Answers "will we be done in time?"
  - BurnUpChart: label, days: {label, scope, done?, started?, off?}[], unit?, height?
- `chart`: Themed wrapper for recharts: sizing, tooltip, legend, axis defaults, table fallback and empty state.
  - ChartTooltipContent: active?, payload?: {name?, value?, color?, payload?: {fill?}}[], label?, format?
  - ChartTooltip: format?, cursor?
  - ChartLegend: items: {label, value?}[]
  - ChartContainer: label, table: {head: string[], rows}, legend?, height?
- `chart-card`: A chart with the sentence it proves, a legend and a switch to the plain numbers.
  - ChartCard: title, description, table: {head: string[], rows}, legend?: {name, color}[], source?, loading?, as?: 'h2'|'h3'|'h4'
- `cohort-table`: Who came back, by when they joined, coloured by share.
  - CohortTable: label, cohorts: {name, size, kept: number[]}[], period, unit
- `donut-chart`: Shares of one total, with the total in the middle.
  - DonutChart: label, data: {name, value}[], format?, totalLabel?, height?
- `funnel`: Steps people go through, with the loss between them said in words.
  - Funnel: label, steps: {name, value, lost?, reached?}[], unit, format?
- `heatmap`: Activity per day as a calendar of weeks.
  - Heatmap: label, data: {date, value}[], unit
- `line-chart`: Change over time for up to five series.
  - LineChart: label, data, x, series: {key, label}[], format?, height?
- `range-chart`: The usual range as a band, with today's line on top.
  - RangeChart: label, data: {x, low, high, value?}[], current?, usual?, format?, height?
- `ring`: One share of one whole, with the figure inside.
  - Ring: label, value, total, name, restName, format?, size?
- `scatter-chart`: One dot per thing on two measures, with the few that matter named.
  - ScatterChart: label, points: {name, x, y, group?}[], xLabel, yLabel, named?: string[], formatX?, formatY?, height?
- `small-multiples`: The same little line for many names on one scale, with one in colour.
  - SmallMultiples: label, x: string[], series: {name, data: number[]}[], highlight?, format?
- `sparkline`: A tiny line of a series with a hover readout, drawn without a chart library.
  - Sparkline: data: number[], label, format?, range?
- `timeline-chart`: Spans on lanes, with zoom, for jobs that overlap and projects over weeks.
  - TimelineChart: label, spans: {name, lane, start, end, state?: 'done'|'planned'|'failed'}[], formatTime, formatLength, tick, now?: {at, name}

**Data**
- `data-table`: A table people work in: sort by any column, one text filter, selection with bulk actions, column choice, pages, loading and empty states. Has its own search box, so do not put a Filter bar above it.
  - DataTable: columns, rows, getRowId, label, loading?, pageSize?, bulkActions?, empty?
- `item`: A list row with picture, title, description, facts and actions. For people, files, settings and search results.
  - Item: render?, variant?: 'default'|'comfortable'
- `row-list`: Rows under headings that fold, made for the keyboard: J and K move, X selects, Shift selects on, Enter opens.
  - RowList: label, sections, getKey, getLabel, renderRow, onOpen?, selected?: string[], onSelectedChange?, active?, onActiveChange?, keys?: 'page'|'self', defaultClosed?: string[], hideHeadings?, rowClassName?
- `stat`: One figure with its label, what changed and an optional sparkline.
  - Stat: label, value, change?: {text, direction: 'up'|'down'|'flat', tone?: 'good'|'bad'|'neutral'}, data?: number[]
- `stepper`: Where the person is in a short series of steps, across or down.
  - Stepper: steps: {title, description?}[], current, orientation?: 'horizontal'|'vertical'
- `table`: A plain table to read and compare. Sorting and selecting rows: Data table.
  - Table: containerClassName?
  - TableHead: numeric?
  - TableCell: numeric?
- `timeline`: Events in order, with time, icon and detail.
  - TimelineItem: title, time?, dateTime?, icon?, tone?
- `tree`: A file tree with full keyboard support.
  - Tree: items: {id, name}[], label, defaultExpanded?: string[], selected?, defaultSelected?, onSelect?

**Developer**
- `build-steps`: The steps of one run with their times and folded output. The step that failed is open and can be retried.
  - BuildSteps: steps: {id, name, state: 'waiting'|'running'|'done'|'failed'|'skipped', seconds?, output?, note?}[], onRetry?
- `file-tree-diff`: The files a change touches, in their folders, with lines added and removed and which ones were viewed.
  - FileTreeDiff: files: {path, change: 'added'|'changed'|'removed'|'moved', added, removed, from?, viewed?}[], value?, defaultValue?, onValueChange?, label?
- `install-command`: One command in tabs for npm, pnpm, yarn and bun, or your own tools. The choice is remembered for every other command.
  - InstallCommand: package?, dev?, commands?, storageKey?
- `json-view`: Data as a tree that folds, with search over keys and values, paths to copy, and long lists and texts cut short.
  - JsonView: value, name?, defaultDepth?, searchable?
- `key-values`: Edits names with hidden values, takes a pasted .env file, and says which name is double or not allowed.
  - KeyValues: label, value: {id, name, value}[], onValueChange, disabled?
- `log-viewer`: Thousands of log lines with levels, search from hit to hit, wrapping, line ranges to copy and following the end.
  - LogViewer: lines: {text, time?, level?: 'debug'|'info'|'warn'|'error'}[], label, live?, defaultWrap?, empty?
- `resizable-panels`: Two panels with a line between them to drag or move with the arrow keys. It can fold and remembers its size.
  - ResizablePanels: label, orientation?: 'horizontal'|'vertical', defaultSize?, min?, max?, collapsible?, storageKey?, onSizeChange?
- `terminal`: A recorded session as text: prompt, command and output, where copy takes only the commands.
  - Terminal: steps: {command?, output?, tone?: 'default'|'success'|'warning'|'error', prompt?}[], title?, prompt?, replay?

**Display**
- `avatar`: A person or team as a picture or initials, alone or in a group with an overflow count.
  - Avatar: name, src?, size?
  - AvatarGroup: max?, total?, size?
- `badge`: A short label for a state or a count, quiet by default, in six tones.
  - Badge: variant?: 'neutral'|'brand'|'success'|'warning'|'destructive'|'info', dot?
- `card`: A panel for one thing that stands on its own. Not for wrapping sections, and not for rows of a list.
  - CardTitle: as?: 'h2'|'h3'|'h4'|'div'
- `code-block`: Source with a filename, copy, wrap toggle and marked lines.
  - CodeBlock: code, filename?, highlight?: number[], defaultWrap?
- `copy-button`: Copies a value, turns into a tick and tells screen readers.
- `description-list`: Names and values of one record, as rows or a grid.
  - DescriptionList: layout?: 'rows'|'grid'
  - DescriptionItem: term
- `loop-video`: A silent clip that repeats, plays only while on screen, can be stopped, and stays still for people who asked for less movement.
  - LoopVideo: src, label, poster?, showButton?
- `prose`: Article typography for plain tags: headings, lists, tables, code, figures, quotes and footnotes on one steady rhythm.
  - Prose: size?, face?: 'sans'|'display'
- `separator`: A hairline between groups, across or down.

**Feedback**
- `alert`: A message that stays in the page until it is solved. After a click: Toast.
  - Alert: variant?, icon?
- `empty`: The state of a list or screen with nothing in it: what will be here and the first step.
  - EmptyTitle: as?: 'h1'|'h2'|'h3'|'h4'|'div'
- `meter`: How much of a limit is used, such as storage or seats, turning amber then red with words.
  - Meter: label, format?, warnAt?, dangerAt?, warnText?, dangerText?
- `progress`: A bar for a task that is running. A limit being used up: Meter.
  - Progress: label?, showValue?
- `skeleton`: Grey shapes with a shimmer that hold the layout while content loads.
  - Skeleton: shape?: 'block'|'text'|'circle', lines?
- `spinner`: A small ring for short waits of unknown length.

**Forms**
- `calendar`: A month of days that picks one date or a range, with full keyboard support.
- `checkbox`: A tick box for yes or no, with a mixed state.
- `color-picker`: Pick any colour by eye with an area and a hue strip, type its code, or click a saved one. Opacity if you need it.
  - ColorPicker: value?, defaultValue?, onValueChange?, alpha?, saved?: {name, hex}[], label?
- `combobox`: A list people search by typing, for one choice or several shown as chips.
- `date-picker`: A date field that takes typed text or a pick from a calendar.
- `field`: A label, help text and error around one control, plus field sets for related ones.
  - FieldLabel: hint?
- `file-drop`: Drag and drop or click to choose files, with reasons for rejected ones and a list with progress.
  - FileList: files: {id, name, size, progress?, error?}[], onRemove?
- `form`: A form that names each problem under its field and focuses the first after submit.
- `inline-edit`: Text that is changed where it stands: a title or a note. Enter keeps it, Escape takes it back, and it grows with the words.
  - InlineEdit: value, onValueChange, label, multiline?, allowEmpty?
- `input`: A single line of text.
- `input-group`: An input with an icon, unit or button inside one outline.
- `label`: The words that name a control outside a Field.
- `number-field`: An exact number with step buttons and a label you can drag.
- `otp-field`: Separate boxes for a one-time code, filled by typing or pasting.
- `password-field`: A password box with show and hide, and an optional length and variety hint.
- `picker`: A short searchable list that any button can open, for changing one fact about something: who, which stage, which labels.
- `radio-group`: One choice out of two to six, all visible at once, as plain radios or cards.
  - RadioCard: value, title, description?, aside?, disabled?
- `rating`: One to five stars to choose with mouse or arrow keys, and a version to read in half steps.
  - Rating: label, value?, defaultValue?, onValueChange?, max?, words?: string[], name?, required?, disabled?
  - RatingValue: value, max?, size?
- `select`: Pick one from about 5 to 15 fixed options. Fewer: Radio group. Long or searched: Combobox.
  - SelectTrigger: placeholder?
  - SelectGroupLabel: + SelectPrimitive props
- `slider`: Drag to set a rough number or a range.
- `switch`: An on or off setting. It applies at once, except inside Settings section, where the save bar covers every change.
- `tag-input`: A field for several short words or addresses the person makes up. Takes a pasted list and says why something was refused.
  - TagInput: value?: string[], defaultValue?: string[], onValueChange?, check?, max?, name?, aria-label?, placeholder?, disabled?
- `textarea`: Several lines of text in a box that grows as you type.
- `toggle`: A button that stays pressed.
  - Toggle: size?: 'sm'|'md'
- `toggle-group`: A segmented control for two to five views or ranges of the same content. Whole panels: Tabs.
  - ToggleGroupItem: value

**Media**
- `audio-player`: Sound with its shape drawn as bars. Click or use the arrows to jump, and choose the speed.
  - AudioPlayer: src, title, detail?, peaks: number[], length?
- `carousel`: Slides in a row that snap into place, with buttons and a dot for each. It never moves by itself.
  - Carousel: label, slideClassName?, slideLabels?: string[]
- `image-crop`: Choose the part of a picture to keep by dragging, pinching or with the keys, in a fixed shape. Comes with a function that cuts the file.
  - ImageCrop: src, alt, ratio?, round?, defaultValue?: {x, y, zoom}, onValueChange?, maxZoom?
- `video-player`: A film with sound and its own controls under the picture: play, scrub with a time label, volume, captions, speed, full screen and keys.
  - Scrubber: time, length, onSeek, label?
  - SpeedMenu: speed, speeds?: number[], onSpeedChange, container?
  - VideoPlayer: src, title, captions?: {src, lang, label}, ratio?

**Navigation**
- `accordion`: Several headings that open to show their answer. On a website for questions: the block Questions.
- `breadcrumb`: The path to this page, with the middle folded into a menu when it is long.
  - Breadcrumb: items: {label, href}[], max?
- `collapsible`: One block that can be shown or hidden, such as advanced options.
- `command`: A search box over actions, inline or as a Ctrl K palette. An action can open a list of its own.
  - Command: groups: {label, items: {value, label, icon?, shortcut?, keywords?: string[], hint?, checked?, onSelect?, page?}[]}[], placeholder?, empty?, context?, startAt?: {groups: {label, items}[], placeholder?, empty?}, onRun?, onQueryChange?
  - CommandDialog: groups: {label, items: {value, label, icon?, shortcut?, keywords?: string[], hint?, checked?, onSelect?, page?}[]}[], placeholder?, empty?, context?, startAt?: {groups: {label, items}[], placeholder?, empty?}, onRun?, onQueryChange?, open?, onOpenChange?, trigger?, hotkey?, title?
- `kbd`: A keyboard key, drawn as a key.
- `link`: A text link, inline or quiet, with an optional mark for leaving the site.
  - Link: render?, external?, variant?: 'inline'|'quiet'
- `menubar`: The row of menus at the top of an editor, such as File, Edit and View, with shortcuts, ticks and submenus.
  - MenubarTrigger: + DropdownMenuTrigger props
  - MenubarContent: + DropdownMenuContent props
- `navigation-menu`: Panels of links that open from a website header. Up to five plain links: Site header alone.
- `pagination`: Page numbers with previous and next, shortened on phones.
  - Pagination: page, count, onPageChange?, hrefFor?
- `scroll-area`: A scrolling box with a thin bar that appears when needed.
  - ScrollArea: viewportClassName?, orientation?: 'vertical'|'horizontal'|'both', fade?, label?
- `shortcut-sheet`: Every keyboard shortcut of the screen under its heading, opened with ?. It reads useHotkeys, so it is never out of date.
  - Keys: keys
  - ShortcutList: hotkeys?: {keys, label?, group?, run, disabled?, anywhere?}[]
  - ShortcutSheet: open?, onOpenChange?, hotkey?, title?, hotkeys?: {keys, label?, group?, run, disabled?, anywhere?}[]
- `sidebar`: Only the navigation at the side of an app, with groups that fold and rows that hold others. With top bar, search and phone version: App shell.
  - SidebarProvider: defaultCollapsed?, storageKey?
  - Sidebar: label?
  - SidebarGroup: label?, collapsible?, defaultOpen?, action?
  - SidebarSub: label, icon, defaultOpen?, action?
  - SidebarItem: render?, icon, count?, active?, action?
- `tabs`: Two to six panels of one thing at the same level, with an indicator that slides.
- `toolbar`: A row of controls for the thing you are working on, one stop for Tab.

**Overlays**
- `alert-dialog`: A confirmation that must be answered before anything is lost.
- `context-menu`: The right-click or long-press menu of an object.
- `dialog`: A window over the page for one short decision or up to five fields. Deleting: Alert dialog. Longer: Sheet.
  - DialogContent: showClose?
- `drawer`: A bottom sheet for phones that follows the finger. On a desk: Sheet or Dropdown menu.
- `dropdown-menu`: A list of actions or view settings under a button, with shortcuts, ticks and submenus.
- `popover`: A small floating panel tied to the button that opened it.
- `preview-card`: A peek at where a link goes, shown on hover.
  - PreviewCardContent: side, align, sideOffset
- `sheet`: A panel from the side for details or a longer form, with the page still in view. On phones for quick actions: Drawer.
- `toast`: A short message in the corner after an action, with Undo. Goes away by itself, so never for errors in a form.
  - Toaster: limit?
- `tooltip`: A short label that appears on hover or keyboard focus.
  - TooltipTrigger: ref?
  - TooltipContent: side, align, sideOffset, shortcut?

**Phone**
- `action-sheet`: Choices for one thing from the bottom of a phone, with the destructive one apart and a cancel button.
  - ActionSheetContent: + DrawerContent props, title, description?, media?, cancel?
  - ActionSheetItem: icon?, description?, destructive?
- `fab`: The one main action of a phone screen, in reach of the thumb and never under the keyboard.
  - Fab: + Button props, icon, label, scroller?, aboveTabBar?
- `grouped-list`: Settings rows with a value, a switch or a chevron, in groups with a note that explains them.
  - GroupedList: title?, note?, loading?
  - GroupedListItem: icon?, description?, value?, render?, onClick?, chevron?, destructive?, pending?, disabled?
  - GroupedListSwitch: icon?, description?, + Switch props
- `pull-refresh`: A scrolling screen that fetches again when pulled down, and says so when that fails.
  - PullRefresh: onRefresh, busy?, failed?, ref?
- `safe-area`: Padding that keeps content clear of the notch and the home bar, and a phone frame for previews.
  - SafeArea: edge?, min?
  - PhoneFrame: time?
- `screen-header`: A large screen title that shrinks into the bar as you scroll, with back and one action.
  - ScreenHeader: title, description?, backLabel?, onBack?, action?
- `swipe-row`: A list row that slides aside to show its actions, with the same actions in a menu.
  - SwipeRow: label, actions: {label, icon, tone?: 'default'|'destructive', onSelect}[], defaultOpen?
- `tab-bar`: The three to five places of a phone app at the bottom, with counts, that can step aside while reading.
  - TabBar: value?, onValueChange?, onReselect?, scroller?
  - TabBarItem: render?, value, icon, label, badge?, badgeLabel?

**Writing**
- `annotation`: Notes in the margin, level with the words they are about. Pointing at or focusing one lights up the other and draws a line between them. On a phone the notes follow the text.
  - Annotated: notes: {id, author?, body}[], label?
  - AnnotationMark: note
- `markdown`: Shows Markdown that people or models wrote: headings, lists, tasks, tables, code and callouts. HTML in the text is shown as text and never run.
  - Markdown: size?, face?: 'sans'|'display', source, topHeading?, idPrefix?, onSourceChange?, renderCode?, images?
- `markdown-editor`: A text field for Markdown with a toolbar, shortcuts and a live preview. Side by side when there is room, one at a time on a phone. Undo works for every button.
  - MarkdownEditor: value, onValueChange, label?, placeholder?, disabled?, emptyPreview?, footer?, preview?
- `mention-input`: A growing text field where @ names a person and # names a thing. The list opens at the caret and is worked with the arrow keys. The value stays plain text.
  - MentionInput: ref?, value, onValueChange, sources: {trigger: '@'|'#'|'/'|':', name, items: {id, label, detail?, icon?, keywords?}[]}[], most?
- `reactions`: A few short answers under a message, counted, with who gave them. Choosing the same one again takes it back.
  - Reactions: kinds: {id, label, icon}[], reactions: {kind, people: string[], mine?}[], onToggle, disabled?
- `save-status`: One line that says whether the work is safe: saved, saving, offline, changed by someone else, or not saved. Quick saves do not make it blink.
  - SaveStatus: state: 'saved'|'saving'|'offline'|'conflict'|'error', action?: {label, onClick}
- `version-history`: The saved versions of a text by day, with who and when. Shows what each one changed, compares any two, and brings an old one back.
  - VersionHistory: versions: {id, at, author, text, name?}[], onRestore?, now?, loading?, empty?

### Motion

**Lists**
- `expand-card`: A list item grows into its own detail view and shrinks back to its place. Escape closes it.
  - ExpandCard: open?, onOpenChange?
  - ExpandCardPicture: ratio, radius?
- `layout-switch`: The same items as a list, a grid or a board. Each one moves to its new place, so nobody loses the one they were looking at.
  - LayoutSwitch: view: 'list'|'grid'|'board', items, getKey, groups?: {id, name}[], getGroup?, renderItem
- `presence-list`: A list where items arrive, leave and close the gap, so a change is easy to follow.
- `reorder-list`: A list sorted by dragging a handle or with the arrow keys, and it says where the item went.
  - ReorderList: items, onReorder, onSettle?, getKey, getLabel, label, itemClassName?
- `stack-cards`: A deck with one card in front. Swipe, arrow keys or buttons turn to the next one and bring the last one back.
  - StackCards: label, index?, defaultIndex?, onIndexChange?

**Pictures and pages**
- `compare`: Two versions of the same picture or screen with a line you drag between them. Works with keys and touch.
  - Compare: before, after, beforeLabel?, afterLabel?, defaultValue?
- `cursor-preview`: A list of links that shows the picture of a row in the free space beside it, level with the pointer. Without that space the pictures stand in the rows.
  - CursorPreview: side?: 'left'|'right', gap?, previewClassName?
  - CursorPreviewItem: href, preview
- `flow-lines`: Lines between things on the page with something travelling along them, told in the order it happens. It rests after two rounds.
  - FlowLines: flows: {from, to, after?}[], rounds?
- `fold-out`: A folded sheet with a cover. The panels behind it open like a map: sideways where there is room, downwards on a phone.
  - FoldOut: openLabel, closeLabel, defaultOpen?, unfolds?, panelClassName?
- `page-transition`: Changes the route while the picture and title both pages share travel to their new place. Instant where that is not possible.
  - PageShared: name, as?: 'picture'|'title'
- `print-in`: A picture arrives as print dots that swell from left to right until they close. Once.
  - PrintIn: duration?, delay?, dot?
- `scroll-progress`: A thin line at the top that shows how much of an article is read.
- `scroll-steps`: A drawing that stays in view and changes with the step being read. A plain numbered list without scripts.
  - ScrollSteps: steps: {title, text}[], drawing
- `ticker`: A row that runs on without an end. It stops under the pointer, with focus and with its button, and stands still when everything fits.
  - Ticker: label, speed?, gapClassName?
- `tilt-frame`: A picture that leans two or three degrees towards the pointer. Still on touch and with reduced motion.
- `zoom-image`: A picture in a text that grows out of its place to fill the window, then goes closer with wheel, pinch, tap or keys.
  - ZoomImage: name, full?, caption?, most?

**Rare moments**
- `confetti`: A short handful of paper trimmings in the colours of the theme, for one real success.
  - Confetti: count?, colors?: string[], fire
- `draw-in`: The lines of an svg are drawn once with one pen, in order, and labels appear when the pen gets there.
  - DrawIn: duration?, delay?
- `product-tour`: Lights up real parts of the screen one after the other. Arrow keys, Back, skip, and it opens by itself only once.
  - ProductTour: open, onClose, stops: {target, title, text}[], room?, doneLabel?
- `stamp`: A rubber stamp comes down on a document and leaves uneven ink: Approved, Paid, Copy.
  - Stamp: note?, tone?: 'brand'|'success'|'destructive', turn?, lands?

**State changes**
- `async-button`: A button for work that takes time. It waits, then says in its own place that it worked or that it did not, and never changes its width.
- `auto-height`: A box that follows the height of its content smoothly when the content changes.
- `dock`: A row of tools that grow under the pointer, so small pictures can be told apart. Arrow keys move inside it.
  - DockItem: label, active?, render?
- `hold-button`: Runs only after being held down for a second, with a fill that shows how far you are.
  - HoldButton: onConfirm, duration?, size?, hint?, done?
- `slide-confirm`: Slide a handle to the end to confirm. It waits there while the work runs and goes back when it fails.
  - SlideConfirm: onConfirm, working?, done, failed?, disabled?
- `swap`: Crossfades between two or more icons or short words in one place, without changing the width.
  - Swap: value, states, align?: 'start'|'center'|'end'
- `theme-toggle`: Switches between light and dark. Dark comes down over the page like a blind, light raises it.
  - ThemeToggle: + Button props
- `timed-undo`: The action waits a few seconds in plain sight and can be stopped, then it really happens.
  - TimedUndo: onRun, onStop?, label, delay?, stopLabel?, nowLabel?

**Words and numbers**
- `correction`: A pen strikes out the old words in a sentence and writes the new ones after them. Both stay readable.
  - Correction: from, to, delay?
- `elastic-type`: A few large words whose letters grow heavier under the pointer. Every letter keeps its place, so the line never moves.
  - ElasticType: as?, weights?, reach?
- `flap-text`: Text on split flaps like a departure board. Each flap turns forward to its new letter, from left to right.
  - FlapText: length?, pace?
- `flip-digits`: A countdown to a real date on split flaps. It says what happens at zero and never starts again.
  - FlipDigits: to, onZero?
- `in-register`: A headline or one-colour drawing whose two loose colours slide over each other and find their place, then the black goes on top. Once.
  - InRegister: as?, duration?, delay?
- `number-roll`: Digits turn to a new value in the direction of the change, with fixed widths.
  - NumberRoll: value, format?, locale?, duration?
- `reveal`: One entrance for the top of a page: the words of the headline rise once, then the rest. The text is there without JavaScript.
  - RevealText: as?, step?, delay?
  - Reveal: delay?
- `scroll-ink`: One long sentence whose words take on ink as it is scrolled through.
  - ScrollInk: as?, faint?

### Backgrounds

**Drawn**
- `contours`: Height lines of an invented landscape, like on a walking map. Every seed is another place.
  - Contours: tone?: 'quiet'|'brand'|'ink', calm?: 'none'|'left'|'right'|'top'|'bottom', density?, seed?
- `crop-marks`: What a printer leaves around a sheet: cutting marks, targets and a strip of test colours.
  - CropMarks: bleed?, targets?, bar?, tone?: 'quiet'|'ink'
- `dimensions`: Dimension lines that measure what is inside them and write down its real size, in pixels or your unit.
  - Dimensions: format?, sides?: 'both'|'width'|'height', tone?: 'quiet'|'brand'
- `guilloche`: The woven rosette of a banknote or certificate. Two layers turn against each other as the pointer crosses, so the weave shimmers.
  - Guilloche: tone?: 'quiet'|'brand'|'ink', calm?: 'none'|'left'|'right'|'top'|'bottom', seed?, at?: 'center'|'left'|'right'
- `halftone`: A printed tone made of dots you can see. It stands still and swells a little under the pointer.
  - Halftone: tone?: 'quiet'|'brand'|'ink', calm?: 'none'|'left'|'right'|'top'|'bottom', dot?, seed?, most?
- `hatching`: The hatches of a section drawing: plain, steel, brick, wool, earth and concrete.
  - Hatching: tone?: 'quiet'|'brand'|'ink', calm?: 'none'|'left'|'right'|'top'|'bottom', material?, density?, seed?
- `keylines`: Construction guides: a circle, a square and two rectangles of exactly equal area, with tangents and centre lines. Also draws itself around a logo or button.
  - Keylines: tone?: 'quiet'|'brand'|'ink', calm?: 'none'|'left'|'right'|'top'|'bottom', size?, at?, density?, draw?

**Surfaces**
- `relief`: Rings pressed into paper without ink, lit from the side by a slowly moving light. WebGL, with plain paper as the fallback.
  - Relief: tone?, density?, rings?, seed?, at?, depth?

### Illustrations

**Empty**
- `empty-folder`: An open folder, and a moth flying out of it.
  - EmptyFolderArt: title?
- `empty-inbox`: A letter tray with nothing in it but a bird on top.
  - EmptyInboxArt: title?
- `first-project`: A sheet of paper with the first line on it and a pencil.
  - FirstProjectArt: title?
- `no-results`: A magnifying glass next to a dashed outline of what is not there.
  - NoResultsArt: title?
- `nothing-yet`: A pot with a name tag in it, and nothing growing so far.
  - NothingYetArt: title?

**Good moments**
- `all-done`: A finished list with a round stamp on it.
  - AllDoneArt: title?
- `message-sent`: A letter with a stamp and a fresh postmark.
  - MessageSentArt: title?
- `payment-received`: A card reader with a tick on it, and the receipt coming out.
  - PaymentReceivedArt: title?
- `trash-emptied`: A bin turned over, and the last ball of paper that fell out.
  - TrashEmptiedArt: title?

**Patterns**
- `pattern-tiles`: Six quiet repeating patterns for covers: shingles, parquet, basket, quarters, knit and paving.
  - PatternTiles: pattern?, tone?, size?

**Scenes**
- `game-shelf-scene`: A shelf with cartridges, a boxed game and a handheld with a level left on.
  - GameShelfScene: title?
- `lecture-desk-scene`: A desk with an open notebook, some of it marked, a lamp, books and a cup of pens.
  - LectureDeskScene: title?
- `shop-front-scene`: A small shop at evening. The window, the door and the street lamp are lit.
  - ShopFrontScene: title?
- `workbench-scene`: A bench with a plank and a plane on it, a vice, and a saw, a mallet and a set square on the wall.
  - WorkbenchScene: title?

**System**
- `locked`: A closed padlock.
  - LockedArt: title?
- `not-found`: A signpost whose two signs are blank.
  - NotFoundArt: title?
- `offline`: A plug and a socket that are not connected.
  - OfflineArt: title?
- `reading-file`: A sheet with a pair of glasses halfway down. The lines below them are not read yet.
  - ReadingFileArt: title?
- `something-broke`: A pencil snapped in two.
  - SomethingBrokeArt: title?
- `under-repair`: A striped barrier with two lamps.
  - UnderRepairArt: title?
- `waiting-approval`: A sheet with an open ring where the stamp will go, and the stamp beside it.
  - WaitingApprovalArt: title?

### Blocks (page sections)

**App**
- `activity-feed`: Who did what to one thing, by day, with comments and a box to write one. Answers "what happened here while I was away?"
  - ActivityFeed: events: {id, who?, avatar?, icon?, what, time, dateTime?, day, comment?}[], onComment?, onOlder?, you?
- `agenda`: Today from top to bottom with a line for now: what is on, how long it has left, what comes next and where the free time is. Then the next days in short.
  - Agenda: events: {id, title, start, end, allDay?, place?, detail?, action?}[], now?, onOpen?, ahead?, locale?, empty?, loading?
- `app-shell`: The frame of a tool: sidebar, top bar with breadcrumb and search, and one content area that scrolls. Answers "where am I and where else can I go?"
  - AppShell: name, mark?, nav: {label?, items: {id, label, icon, href, count?}[]}[], footerNav?: {id, label, icon, href, count?}[], current, onNavigate?, crumbs: {label, href}[], commands?: {label, items: {value, label, icon?, shortcut?, keywords?: string[], hint?, checked?, onSelect?, page?}[]}[], actions?, scroll?: 'page'|'panes', defaultCollapsed?
- `billing`: The plan and its price, the next charge, usage against limits and invoices. Answers "what do I pay, when, and am I close to a limit?"
  - Billing: plan: {name, price, includes?}, next?, usage, invoices: {id, date, amount, status: 'paid'|'due'|'failed', href}[], onChangePlan, onChangePayment, failed?
- `board`: Columns of cards that move by dragging, with the keyboard or through a menu. Answers "what stage is everything in, and what is stuck?"
  - Board: columns: {id, title, icon?, limit?}[], cards, onMove, renderCard, onAdd?, onOpen?, renderMenu?, label, heading?: 'h2'|'h3'
- `chat`: A conversation with an assistant: streaming answers, code, numbered sources, stop, copy and retry, and a box that grows. Answers "what does it say, and where is that from?"
  - Chat: messages: {id, role: 'person'|'assistant', text, sources?: {title, href, from?}[], files?: {id, name}[], error?}[], status?: 'idle'|'waiting'|'streaming', onSend, onStop, onRetry?, waitingLabel?, empty?, suggestions?: string[], placeholder?, footer?, accept?, openSource?
- `danger-zone`: Actions that cannot be taken back, each with what it costs and a window to confirm. Answers "what will I lose if I press this?"
  - DangerZone: actions: {id, title, description, label, consequences?: string[], typeToConfirm?, onConfirm, blocked?}[], title?
- `edit-grid`: A table to type in. Arrow keys move, typing replaces, ranges copy and paste as in any spreadsheet, and cells that are wrong say why. Undo works.
  - EditGrid: label, columns: {id, header, width?, numeric?, locked?, check?}[], rows, onRowsChange, canAddRows?, addLabel?, empty?, loading?
- `file-browser`: Files in a folder as a list or a grid, with path, order and choosing several. Answers "where is that file?"
  - FileBrowser: path: {label, href}[], files: {id, name, kind, size, bytes?, changed, changedAt?, preview?}[], onOpen, onPath, actions?, toolbar?, defaultView?: 'list'|'grid', empty?, loading?
- `filter-bar`: Search, filters as removable chips, order and saved views for one list. Answers "how do I get to just the ones I care about?"
  - FilterBar: fields: {id, label, options: {value, label}[]}[], sorts: {value, label}[], value: {query, filters, sort}, onValueChange, views?: {id, name, value: {query, filters, sort}}[], onSaveView?, count?, searchLabel?
- `filter-builder`: Conditions as sentences that can be changed in place: "State is any of Lent out, Being repaired". With a function that applies them.
  - FilterBuilder: fields: {id, label, icon?, options: {value, label, icon?, hint?, keywords?: string[], disabled?}[]}[], value: {field, not?, values: string[]}[], onValueChange, trigger?, open?, onOpenChange?, actions?
- `integrations`: Other services that work with this one: what broke first, then what is connected and as whom, then what could be. Disconnect says what stops.
  - Integrations: items: {id, name, mark, does, status: 'off'|'on'|'attention', account?, last?, problem?, stops?: string[], keeps?, blocked?}[], onConnect, onDisconnect, onSettings?, empty?, loading?
- `leaderboard`: Places by score. Equal scores share a place, and someone far down still sees their own place, their neighbours and how far the next one is.
  - Leaderboard: title, entries: {id, name, score, src?, detail?}[], you?, top?, format?, periods?: {value, label}[], period?, onPeriodChange?, note?, empty?, loading?
- `members`: People with access, their roles, open invitations and a window to invite more. Answers "who can see this, and who can change it?"
  - Members: members: {id, name?, email, avatar?, role, status: 'active'|'pending', seen, you?, locked?}[], roles: {value, label, about}[], onInvite, onRole, onRemove, onResend, title?, inviteNote?, note?
- `month-view`: Events in a month. Long ones run across the days, a full day opens to show all of it, and arrow keys move by day. On a phone the chosen day is a list below.
  - MonthView: month, onMonthChange, events: {id, title, start, end, allDay?, detail?, tone?: 'mine'|'neutral'|'busy'}[], onOpen?, lines?, now?, weekStartsOn?, locale?
- `notifications`: A bell with a count and a panel, grouped by day, with read and unread. Answers "did something happen that concerns me?"
  - Notifications: items: {id, title, detail?, time, group, read, href?, media?}[], onRead, onReadAll, onOpen?, footer?, defaultOpen?
- `overview`: What needs a person first, then one leading figure with its history, then the other figures as lines. Answers "do I have to do something today?"
  - Overview: attention: {id, tone, title, detail?, action?}[], attentionTitle?, clear?, lead, figures: {label, value, note?}[], figuresTitle?, loading?
- `page-header`: Title, state, facts and actions of one page. Actions move into a menu when space is short. Answers "what is this and what can I do with it?"
  - PageHeader: title, badge?, meta?, primary?: {label, icon?, onClick?, destructive?, disabled?}, actions?: {label, icon?, onClick?, destructive?, disabled?}[], tabs?, as?: 'h1'|'h2'
- `phone-stage`: Screens of a phone app next to each other in frames, each one live. On a real phone the first screen fills it.
  - PhoneStage: screens: {label, render}[]
- `record-detail`: One record: its content, short facts beside it and its history below. Answers "what is the state of this one, and how did it get there?"
  - RecordDetail: header, facts: {title?, items: {label, value}[]}[], activity?, activityTitle?
- `roadmap`: Projects over weeks and months as bars that can be dragged, made longer or moved with the arrow keys. Answers "what overlaps, and what comes next?"
  - Roadmap: label, sections: {id, title?, rows: {id, name, start, end, progress?, marks?, color?}[]}[], zoom?: 'month'|'quarter'|'year', onChange?, onOpen?, renderSide?, today?, locale?, heading?: 'h2'|'h3'
- `settings-section`: Sections with their topic on the left and controls on the right. A bar with Save appears only when something changed. Answers "how do I change this, and is it saved?"
  - SettingsForm: changes, onSave, onDiscard
  - SettingsSection: title, description?, id?
  - SettingsRow: label, description?, htmlFor?
- `setup-checklist`: The tasks of the first days, with the next one open. Answers "what is left before this really works for me?"
  - SetupChecklist: tasks: {id, title, description?, action?, done}[], title?, finished?, onDismiss?
- `split-inbox`: A list and the open item side by side, read with the up and down keys. On a phone it is two steps. Answers "what is new, and what does it say?"
  - SplitInbox: items: {id, from, title, preview?, time, unread?, media?, badge?}[], selected, onSelect, detail, label, toolbar?, empty?, placeholder?, loading?, opened?, onKey?
- `survey`: Questions one at a time or on one page, with progress, a way back and a way to stop and go on another day.
  - Survey: questions, layout?: 'steps'|'page', saved?, onSave?, onSend, sendLabel?, thanks
- `usage`: What is used of a plan against how far the month is, when it starts again, the day it runs out at this pace, and what happens then.
  - Usage: plan, from, reset, items: {id, label, used, limit, format?, atLimit, stays?, parts?: {label, amount}[]}[], onChangePlan?, now?, locale?, loading?

**App flows**
- `api-keys`: Keys for programs: made with a name, limits and an end date, shown whole once, then listed with last use and a way to stop them. Answers "what has access, and is it still needed?"
  - ApiKeys: keys: {id, name, hint, scopes: string[], created, lastUsed?, expires?, by?}[], scopes: {value, label, about, writes?}[], onCreate, onRevoke, now?, title?, note?, loading?, defaultOpen?
- `audit-log`: Who did what, when and from where across a whole workspace, by day, with search, filters, what it was before, and an export. Answers "who changed this?"
  - AuditLog: entries: {id, at, who: {name, kind?: 'person'|'key'|'system'}, action, did, changes?: {field, before?, after?}[], from?}[], actions: {value, label}[], title?, kept?, timeZone?, onExport?, loading?, defaultFilter?: {query, filters, sort}
- `delete-account`: Leaving for good: a copy first, what goes and what stays, a typed confirmation and days to change your mind. Answers "what do I lose, and can I still come back?"
  - DeleteAccount: account, lost: string[], stays?: string[], blockers?: {id, title, action}[], graceDays?, today, onExport, onDelete, onKeep, scheduledFor?
- `export-dialog`: Which rows, which columns and which kind of file, with the size before you press. Large files come by email. Answers "what exactly will be in this file?"
  - ExportDialog: noun, scopes: {value, label, rows}[], columns: {key, label, width?, sensitive?}[], formats: {value, label, about, weight?}[], email, most?, onExport, trigger?, defaultOpen?
- `import-wizard`: A CSV file becomes rows: columns are matched by guess, bad rows are fixed in place, and the result says what was skipped and why. Answers "how do I bring my list with me?"
  - ImportWizard: fields: {key, label, required?, aliases?: string[], check?}[], noun, onImport, after?, title?, defaultFile?: {name, text}, defaultStep?: 'columns'|'rows'
- `invite-accept`: The page behind an invitation link: who asks, where and as what, with an answer for the wrong account, no account, and a link that ran out or was used. Answers "what am I joining, and as whom?"
  - InviteAccept: invite: {place, mark?, from, email, role, about?, expires, state?: 'open'|'used'|'withdrawn'}, account?, now?, onAccept, onDecline, onSignIn, onAskAgain, enter?
- `passkey-setup`: Making a passkey and looking after the ones there are: names, last use, removal, and a guard for the only way in. Answers "how do I stop typing a password, and what if I lose this phone?"
  - PasskeySetup: passkeys: {id, name, added, used?, synced?}[], onCreate, onRename, onRemove, otherWays?, supported?
- `plan-change`: Moving to another plan: what is paid today, what it costs later, and what goes away on a smaller one. Answers "what happens to my money and my things if I press this?"
  - PlanChange: plans: {id, name, price, about, includes: string[], limits?}[], current, period: {start, end}, today, usage?: {key, used, over}[], currency?, locale?, every?, paysWith?, onChange, defaultPlan?, defaultProblem?, title?
- `share-dialog`: One thing shared with people by email and role, and with a link that has limits and an end. Answers "who can open this right now?"
  - ShareDialog: subject, people: {id, name?, email, avatar?, role, pending?}[], roles: {value, label}[], url, link: {on, role, days}, onLink, onInvite, onRole, onRemove, linkLocked?, trigger?, defaultOpen?
- `two-factor-setup`: Turning on codes from a phone: scan, type one code to prove it works, keep the recovery codes. Later it shows how many are left and turns off with a last code. Answers "how do I lock my account without locking myself out?"
  - TwoFactorSetup: product, account, onStart, onConfirm, onStop, onNewCodes, active?: {codesLeft}, defaultStep?: 'off'|'scan'|'codes'|'on'|'stop', defaultSecret?: {qr, key}, defaultCodes?: string[]
- `webhooks`: Addresses that hear about events: how each is doing, a test message, and the last attempts with what was sent and what came back. Answers "why did my server not hear about it?"
  - Webhooks: hooks: {id, url, events: string[], on, attempts: {id, event, at, status, took?, body?, answer?, test?, retry?}[]}[], onTest, onResend, onToggle, add?, defaultOpen?, title?, loading?

**Booking**
- `booking-summary`: One booked time with the hour as the largest thing, where to go, what it costs and until when it can be changed. Answers "what exactly am I agreeing to?"
  - BookingSummary: what, start?, minutes, timeZone, where, prices: {label, amount}[], change, action?, media?, waiting?, currency?, locale?
- `slot-picker`: A day, then a time from what is still free, always with whose clock it is. Answers "when can I come?"
  - SlotPicker: title?, slots: {start, note?, price?}[], value?, onValueChange, timeZone, place, length?, loading?, currency?, locale?
- `week-view`: Seven days side by side with a line for now. Arrow keys move between events and days, and on a phone it is a list by day. Answers "what is on this week, and where is a gap?"
  - WeekView: week, onWeekChange, events: {id, title, start, end, detail?, tone?: 'mine'|'neutral'|'busy'}[], onOpen?, hours?, now?, weekStartsOn?, locale?

**Company**
- `invoice`: One invoice with tax worked out per rate, open, paid or overdue. It prints on A4 without buttons and in dark on white from every theme.
  - Invoice: number, from: {name, address: string[], taxId?}, to: {name, address: string[], taxId?}, issued, due, paid?, lines: {what, detail?, quantity, price, tax}[], currency?, locale?, taxName?, payTo?: {label, value}[], actions?, overdue?, note?

**Developer**
- `api-reference`: One endpoint: method, path and parameters beside the request in several languages and every answer it can give. Answers "what do I send, and what comes back?"
  - ApiReference: title, description?, method: 'GET'|'POST'|'PUT'|'PATCH'|'DELETE', path, baseUrl?, parameters?: {name, type, in: 'path'|'query'|'header'|'body', required?, description, default?, options?: string[]}[], requests, responses: {status, title, body?}[], headingLevel?

**Discussion**
- `comment-thread`: One conversation about one thing: replies, editing, delete with undo, and resolve. A resolved thread folds to its first comment.
  - CommentThread: comments: {id, author: {name, src?}, body, at, edited?, mine?, after?}[], about?, resolved?, onResolvedChange?, onReply?, onEdit?, onDelete?, undoFor?, now?, loading?

**Game**
- `dialogue-box`: Talk in a game: typed letter by letter, finished with a press, with answers to choose from.
  - DialogueBox: lines: {id, who?, text, portrait?, to?, choices?: {label, to}[]}[], start?, speed?, onEnd?, onChoice?
- `game-hero`: The game fills the window, with title, where to get it, a plain content warning and a sound switch that starts off. Answers: do I want to be in this place?
  - GameHero: title, logo?, line, media?, trailer?: {video, length?}, platforms: {label, href, icon, note?}[], release?, maker?, warning?, sound?, onSound?, tone?: 'dark'|'page'
- `game-menu`: A main or pause menu for a game, with values that left and right change. Works with keyboard, mouse and gamepad.
  - GameMenu: title, label, items: {label, hint?, disabled?}[], onClose?, autoFocus?
- `game-settings`: Picture, sound, controls and accessibility of a game in two steps beside a live preview. Works with a gamepad alone.
  - GameSettings: sections: {id, label, hint?, settings: {id, label, hint?}[]}[], values, onChange, defaults, preview?, onClose?, title?, autoFocus?
- `hud-bars`: Health, stamina, supplies and counts over a game, driven by numbers. What was just lost stays visible for a moment.
  - HudBar: label, value, max?, tone?, parts?, low?, icon?, showValue?
  - HudCount: label, value, max?, spare?, icon?
  - Hud: lower?, lowerRight?, upper?, upperRight?
- `inventory-grid`: What the player carries, in places that can be rearranged by dragging, with keys, a gamepad or a tap. The chosen thing is explained beside it.
  - InventoryGrid: items, onChange, columns?, label?, actions?, onClose?
- `key-bindings`: Every action of a game with up to two keys. Listens for the new key, asks when it is taken, and resets one or all.
  - KeyBindings: actions: {id, label, group?}[], value, onChange, defaults
- `level-select`: All levels as a winding path for a phone or a list with pictures: stars, best times, the next one, and what opens the locked ones.
  - LevelStars: stars
  - LevelSelect: levels: {id, name, line?, done?, stars?, best?, needs?, picture?}[], onPlay, layout?: 'path'|'list', label?, autoFocus?
- `loading-screen`: Covers the wait for a level with where you are going, progress counted from real jobs, tips you turn yourself, and a start that waits for you.
  - LoadingScreen: title, line?, value, step?, ready?, onStart?, failed?, help?, onRetry?, tips?: string[], media?
- `media-strip`: Screenshots and clips in one row that runs off the edge, each opening large. Answers: what does it look like when I play?
  - MediaStrip: title, items: {label, media?, large?, kind?: 'picture'|'clip', length?}[]
  - ArtToCome: label?, note?, seed?
- `objective-tracker`: What to do now, in the corner of a game: one aim, its steps, counts and distance, with changes read out.
  - ObjectiveTracker: title, steps: {id, label, done?, count?, optional?, away?}[], brief?
- `platform-links`: Where to get it, with the store's mark and what the press does. Answers: can I play this on what I have?
  - PlatformLinks: links: {label, href, icon, note?}[], layout?: 'row'|'list'
- `release-timeline`: The way to release on one line: done, now, later. Answers: is this alive, and when can I have it?
  - ReleaseTimeline: title, milestones: {when, title, text?, state: 'done'|'now'|'next'}[]
- `result-screen`: The end of a round, won or lost: what happened, one number to compare, and the next step one press away.
  - ResultScreen: outcome: 'won'|'lost', title, line?, score?: {label, value, compared?}, facts?: {label, value}[], actions, share?: {text, url?}, autoFocus?
- `save-slots`: Saved games as rows with a picture, the place, time played and date. Asks before it writes over or deletes one.
  - SaveSlots: slots: {id, save?: {place, picture?, played, when, auto?, broken?}}[], mode: 'save'|'load', onPick, onDelete?, onClose?, title?, note?
- `subtitles`: Speech and described noises over a game, with four sizes, three backgrounds, speaker names and the side a noise comes from.
  - Subtitles: cues: {id, who?, text, sound?, from?: 'left'|'right'}[], size?, background?, names?, sounds?

**Learning**
- `algorithm-view`: A row of values with named pointers that moves exactly as the algorithm does, one step at a time. Answers: why does this work?
  - AlgorithmView: title, steps: {say, items: {id, value}[], pointers?, look?: number[], settled?: number[], out?: number[]}[], every?, start?
- `certificate`: A certificate that says what the person did and can do, with a number to check it. Prints on one sheet of A4, across. Answers: is this real, and what does it stand for?
  - Certificate: issuer, person, course, shown: string[], date, locale?, check: {id, url}, signed?: {name, role, signature?}, actions?
- `code-exercise`: A task, an editor to write the answer in, and checks that report back in sentences. Hints come one at a time, the solution after trying. Answers: did I get it, and if not, where do I look?
  - CodeEditor: value, onValueChange, onRun?, badLine?, indent?
  - CodeExercise: title, task, starter, defaultCode?, onCodeChange?, run, hints?, solution?, explanation?, solutionAfter?, filename?, indent?, onSolved?, after?
- `course-map`: The topics of a course drawn as a path, with lines that show which topic opens which. On a phone it is a list that says the same in words. Answers: where am I, and what does this lead to?
  - CourseMap: topics: {id, title, href, state: 'done'|'current'|'open'|'locked', needs?: string[], length?}[], label?
- `flash-cards`: One question at a time, answered from memory, then graded by the person, with the day it comes back on each button. Answers: do I still know this?
  - FlashCards: title, cards: {id, front, back, source?: {title, href}}[], comesBack, onGrade?, after?
- `progress-card`: What someone can do now, in sentences, with the work that proves it and what comes next. Answers: am I getting anywhere?
  - ProgressCard: skills: {can, proof?: {title, href}, when?}[], next?: {will, left?, title, href}, show?, allHref?
- `quiz-result`: What a finished quiz says about each topic: what to read again, with the answer given and the right one, and what already sits. Answers: what do I do with this result?
  - QuizResult: quiz, topics: {title, lesson: {title, href, length?}, asked, missed: {question, yours, right, why?}[]}[], next?: {title, href}, onRetry?
- `step-through`: Walks through code one line at a time, with a sentence, the value of every variable and a drawing beside it. Play, back, forward and arrow keys. Answers: what does the computer do here?
  - StepControls: steps
  - StepThrough: title, code, steps: {line, say, values?, output?}[], draw?, every?, start?

**Reading**
- `article-header`: Title, summary and the facts of an article, with an optional wide picture. Answers: is this worth my next ten minutes?
  - ArticleHeader: title, summary?, author?: {name, href?, src?}, date, dateTime, updated?, readingTime?, topic?: {label, href}, media?, caption?
- `article-list`: Posts by date in one straight column, with one post put forward. Answers: what is new, and where do I start?
  - ArticleList: title, titleAs?: 'h1'|'h2', description?, featured?, posts: {title, href, summary?, date, dateTime?, readingTime?, topic?}[], action?
- `changelog-entry`: One release: version and date stay on the left, what changed for people on the right. Answers: what is different since last time?
  - ChangelogEntry: version, date, dateTime, title, media?, changes?: {kind, items}[]
- `docs-layout`: Docs screen with all pages on the left, one page of text, its sections on the right and search on top.
  - DocsLayout: brand, nav: {title, pages: {title, href}[]}[], current, title, description?, toc?: {id, label, level?}[], onSearch?, actions?, previous?: {title, href}, next?: {title, href}, editHref?
- `exercise`: One question with an answer to pick or write, a hint, and a reason when it is wrong. Quiz runs several in a row.
  - Exercise: question, onDone?, after?
  - Quiz: title?, questions, after?, onFinish?
- `lesson-layout`: A whole screen for one lesson: course outline and progress on the left, the text, and an exercise or notes on the right.
  - LessonLayout: course: {title, href}, outline: {title, lessons: {title, href, state: 'done'|'current'|'open'|'locked', length?}[]}[], title, goal?, aside?, asideLabel?, complete?, previous?: {title, href}, next?: {title, href}, actions?
- `table-of-contents`: The sections of a page, with the one being read marked. A side list on wide screens, a sticky menu bar on phones.
  - TableOfContents: items: {id, label, level?}[], title?, as?: 'auto'|'list'|'menu'

**Shop**
- `basket`: What is about to be bought: amounts, taking out with undo, and the total. Works on a page and in a sheet. Answers "what am I paying, and for what?"
  - Basket: lines: {id, name, detail?, price, quantity, max?, media?, href?}[], onLinesChange, title?, delivery?, note?, action, emptyAction?, currency?, locale?
- `checkout`: Contact, delivery and payment on one page, with the order always in view. Card fields are a slot for the payment provider. Answers "what do you need from me, and what will it cost in the end?"
  - Checkout: title?, lines: {id, name, detail?, price, quantity, max?, media?, href?}[], deliveries: {value, label, when, price, noAddress?}[], payment, onOrder, postcode?: {label, pattern, example}, note?, currency?, locale?
- `order-status`: An order after it was placed: when it arrives as a large sentence, what happens now, and how far it has come. Answers "where is it, and do I have to do something?"
  - OrderStatus: title, now, steps: {title, time?, dateTime?, detail?}[], current, trouble?, facts?: {label, value}[], action?
- `product-detail`: One thing for sale: large pictures, which one, what it costs, when it comes, and adding it to the basket. Answers "is this the right one, and when do I have it?"
  - ProductDetail: name, line, price, priceNote?, pictures: {id, label, media}[], options?: {id, label, values}[], delivery, onAdd, basketAction?, headingLevel?: 'h1'|'h2', currency?, locale?
- `product-list`: Everything for sale, with the shop's favourites larger until someone filters or sorts. Answers "what do you have, and what would you pick?"
  - ProductList: title?, products: {id, name, href, price, line?, media, featured?, note?, is?}[], filters?: {id, label, options: {value, label}[]}[], nouns?, currency?, locale?

**Showcase**
- `case-section`: One decision told as problem, choice and result, beside a picture that can be compared before and after. Answers: how does this person think?
  - CaseSection: title, problem, decision, result, compare?: {before, after, beforeLabel?, afterLabel?, defaultValue?}, media?, caption?, side?: 'left'|'right'
- `contact-panel`: One address set large, what to write, when an answer comes, and the time where you are. Answers: how do I reach you, and when will I hear back?
  - ContactPanel: title, email, note?, channels?: {label, handle, href, use?}[], timeZone?, place?
- `experience-list`: Jobs or studies with the years in one column. Answers: where has this person learned their trade?
  - ExperienceList: title, items: {period, role, place, href?, summary?, points?}[]
- `person-intro`: Who someone is and what they make, as one large sentence, with availability and how to reach them. Answers: is this the person I need, and are they free?
  - PersonIntro: name, does, about?, availability?: {open, text}, email?, links?: {label, href}[], portrait?
- `project-grid`: Work as pictures of uneven sizes, with a name under each. Answers: what does the work look like?
  - ProjectGrid: title?, projects: {name, href, line?, media, size?: 'full'|'wide'|'half'|'third'}[]
- `project-hero`: The finished thing, large and first, with its name and the facts under it. Answers: what is this, and what was your part in it?
  - ProjectHero: title, summary, facts?: {name, value}[], media, actions?
- `project-index`: Projects as a list of large names, with the picture of the one you point at beside it. Answers: what has this person made, and which one do I open?
  - ProjectIndex: title, projects: {name, href, line, note?, media}[]

**Sign in**
- `onboarding-steps`: A short set-up, one question at a time, with progress, back and skip. Shows what the answers are making.
  - OnboardingSteps: steps: {id, title, description?, content, optional?, action?}[], onFinish, onStep?, finishLabel?, preview?, defaultStep?
- `reset-password`: Two halves: asking for a link by email, and choosing the new password the link opens. Answers "I cannot get in, what now?"
  - ResetPassword: onSend, defaultEmail?, validFor?, signInHref?, defaultSent?
  - NewPassword: onSave, email, expired?, onRequestLink?, onDone?, minLength?
- `sign-in`: Asks for the email first, then only for the password or the code that account needs. Answers "how did I sign in here again?"
  - SignIn: onEmail, onPassword, onCode?, onSendCode?, providers?: {id, label, icon?}[], onProvider?, lastUsed?, forgotHref?, title?, description?, footer?, defaultEmail?, defaultStep?: 'email'|'password'|'code', defaultProblem?: {message, field?: 'email'|'password'}
- `sign-up`: An email and a password with its rule shown while typing. Answers "how much do you want from me before I can start?"
  - SignUp: onSubmit, providers?: {id, label, icon?}[], onProvider?, title?, description?, submitLabel?, terms?, footer?, minLength?, defaultProblem?: {message, field?: 'email'|'password'}
- `verify-code`: Boxes for a one-time code that send themselves, with a countdown for a new one. Answers "where is my code and what if it does not work?"
  - VerifyCode: sentTo, onVerify, onResend, onChangeAddress?, title?, length?, resendAfter?, defaultProblem?: {reason: 'wrong'|'expired', message?}

**Site**
- `announcement-bar`: One sentence of news above the header, with a link and a way to close it that is remembered. Answers "did something change that matters to me?"
  - AnnouncementBar: link?: {label, href}, remember?
- `closing-action`: The call to action before the footer: the one action again, what happens after the click, and a line for each reason people wait.
  - ClosingAction: title, action, after, doubts?: {worry, answer}[]
- `comparison`: A table that sets your product against the way people do it today. On phones two columns stack under each row label, and more scroll with the labels staying put. Answers "why would I change?"
  - Comparison: title, intro?, columns: string[], rows: {label, values}[], fair?
- `feature-index`: Every feature as a dense list in groups, one line each. Answers "does it have the thing I need?"
  - FeatureIndex: title, intro?, groups: {title, items: {name, detail}[]}[]
- `feature-pair`: One feature with two thirds of the width and a picture, and two smaller ones beside it. Answers "what is the main thing, and what else comes with it?"
  - FeaturePair: title?, main, others
- `feature-story`: One feature told in three to five moments, with a picture that stays in place and changes with the paragraph in view. Answers "how would this go for me?"
  - FeatureStory: title, intro?, parts: {title, body, picture}[]
- `gallery`: Pictures in mixed sizes that open large in a window, with arrow keys to go on. Answers "what does it really look like?"
  - Gallery: title?, pictures: {title, note?, picture, large?, size?}[]
- `hero-demo`: An opening where the working product is the hero: one line above it, a live slot that takes most of the screen, and the action at the bottom right. Answers "what does it do?" by letting people do it.
  - HeroDemo: title, detail?, action
- `hero-media`: An opening filled edge to edge by a picture or video, with the words in the part of it that is calm. Answers "what does it feel like?"
  - HeroMedia: media, title, action?, facts?: string[], calm?, tone?: 'page'|'dark'
- `hero-statement`: An opening made of one long sentence in very large type that says exactly what the thing does, across the whole width, with the details and the action under a line. One thing from the sentence can stand on that line: a drawing, an object, a live value. Answers "is this for me?"
  - HeroStatement: statement, action?, standing?
- `how-it-works`: Real numbered steps on one line, each with a picture of what you see. Answers "what do I have to do?"
  - HowItWorks: title, steps: {title, body, picture}[]
- `logo-row`: Names or marks in one quiet, static row with a line that says what they have to do with you. Answers "does it work with what I have?"
  - LogoRow: label, items
- `newsletter`: One field for an email address, beside a plain description of what arrives and how often. Handles sending, errors and thanks. Answers "how do I hear more without signing up?"
  - Newsletter: title, onSubscribe, submit?, primary?, done?, promise?
- `pricing`: Plans as columns of one table, with a monthly and yearly switch and a plain list of what is not included. With one plan it becomes one large price. Answers "what will it cost me in the end?"
  - Pricing: title, intro?, plans: {name, suits, monthly, yearly?, action}[], rows: {label, values}[], notIncluded?: string[], currency?, yearlyNote?, as?: 'h1'|'h2'
- `questions`: The FAQ of a website: questions on the right, title and a way to ask the rest on the left.
  - Questions: title, contact?, items: {question, answer}[], open?
- `quote`: A testimonial: one real sentence from one real person, set large.
  - Quote: name, about?, picture?, source?
- `site-footer`: The end of a website: one large quiet closing line or your mark, and only the links there really are. Answers "is there anything else, and who is behind this?"
  - SiteFooter: closing?, links: {label, href, external?}[], note?
- `site-header`: The bar at the top of a website: logo, a few links and one action, with a menu sheet on phones. Answers "where am I and where can I go?"
  - SiteHeader: logo, home?, homeLabel, links: {label, href, current?}[], action?, extra?, sticky?
- `specs`: Facts as a two-column table of names and values, under a drawing if there is one. Answers "will it fit, and what does it need?"
  - Specs: title, picture?, facts: {name, value}[], action?
- `team`: A list of the people, with large names, what they do and what to ask them. Answers "who will I be dealing with?"
  - Team: title, intro?, people: {name, role, about?, picture?, contact?: {label, href}}[]

**System**
- `cookie-notice`: Asks before storing anything that needs a yes. No and yes have the same size and colour, and one press each.
  - CookieNotice: title?, text, purposes: {id, name, text}[], onChoice?, storageKey?, place?: 'corner'|'page'
- `error-page`: When something broke: what it means for the person's work, what to try, and an id to send. Answers: did I lose anything?
  - ErrorPage: title, kept?, steps?, onRetry?, retryLabel?, retrying?, actions?, code?, contact?
- `maintenance`: Closed on purpose for a while, with the time it opens as the largest thing, and what still works. Answers: when can I come back?
  - Maintenance: title, until?, late?, works?, stopped?, contact?
- `missing-page`: Says which address is missing, works out which page was meant from the spelling, and leaves one way home.
  - MissingPage: path?, pages?: {label, href}[], home?: {label, href}, title?, search?, report?, media?
- `offline-notice`: A small bar while there is no connection, that says what is safe and leaves by itself when it is back.
  - OfflineNotice: text?, backText?, offline?

### Pages (whole screens)

**App pages**
- `chat-page`: An assistant that answers from documents. Earlier conversations on the left, and the passage behind a number opens beside the answer.
  - ChatPage: content?, state?: 'ready'|'loading'|'empty'|'error', defaultPassage?
- `dashboard-page`: A tool that watches scheduled jobs: what broke, how the day went, then every job with its last runs. Filters, a panel per job and run now all work.
  - DashboardPage: content?, state?: 'ready'|'loading'|'empty'|'error', defaultOpen?, onAddJob?
- `inbox-page`: Support mail in two panes with replies, done and undo, made to be worked through with the keyboard.
  - InboxPage: content?, state?: 'ready'|'loading'|'empty'|'error', onRetry?, onReply?
- `monitor-page`: A wall of live readings to be seen from across the room. Only what is in trouble is loud. Filled in for the tanks of a brewery cellar.
  - MonitorPage: content?, state?: 'ready'|'loading'|'empty'|'error'
- `phone-app`: Three connected screens of a small consumer app with a bottom bar, a drawer that follows the finger, and a profile screen with settings. Filled in for planning a shared dinner.
  - PhoneApp: content?, state?: 'ready'|'loading'|'empty'|'error'
  - PhoneScreens: content?
- `search-page`: Results across everything a workspace holds, grouped by kind, with the words marked. Filters, arrow keys, and a guess when a word is misspelt.
  - SearchPage: content?, defaultQuery?, state?: 'ready'|'loading'|'error', onRetry?
- `settings-page`: Settings in topics with one bar that saves them all, plus people, billing and deleting. Validation, failed saving, loading and error included.
  - SettingsPage: content?, defaultTab?, state?: 'ready'|'loading'|'error', onSave?, onInvite?, onResend?

**Booking**
- `booking-page`: A place that rents something by the hour: the room itself, then free times with the price beside them, then what is there. Drawn for Jamun in the dark.
  - BookingPage: onBook?

**Company pages**
- `about-page`: Who makes it, why it exists and how they work, told in the first person with one large opening sentence. Answers "are these people I want to rely on?"
- `contact-page`: Asks what people need first, gives the quickest answer to that, and shows a form only where a form helps. Answers "how do I reach the right person?"
  - ContactPage: about?, onSend?
- `help-page`: Search first, then the few things most people ask with their short answer, then every topic. Search also finds the words people use for a thing. Answers "how do I fix this now?"
  - HelpPage: search?
- `legal-page`: Terms or a privacy policy that people can find their way in: a short version beside each clause, a list of clauses that follows the reader, and dated changes on top. Answers "what am I agreeing to, and what changed?"
- `pricing-page`: A whole pricing page: one table of plans, a list of costs the price leaves out and who gets them, and the questions people have before paying. Answers "what will this really cost me?"
- `status-page`: Says in one sentence if it works right now, then each service, then past incidents told plainly. The sentence is worked out from the services. Answers "is it broken, or is it me?"
  - StatusPage: services?: {name, does, state: 'working'|'slow'|'down', now?}[], checked?
- `waitlist-page`: One field, and a dated list of what happens after it. The drawing shows the place being taken. Answers "what am I signing up for, and when?"
  - WaitlistPage: onJoin?

**Game**
- `game-page`: The site of one game: a night scene with a lamp that follows the pointer, a talk you can play, pictures, plan, and what a careful buyer asks.
- `press-kit-page`: Facts, texts to copy in three lengths, pictures to download, what is allowed, and who answers.

**Landing pages**
- `landing-app`: A landing page for a friendly phone app: the app in front of the thing it is about, one story of using it, what it means at home, one price. Drawn for Rose.
- `landing-launch`: A landing page for an event or an open source launch: one very large sentence on a full screen of brand colour, posters, a programme and the practical facts. Drawn for Mango.
  - LandingLaunch: onSubscribe?
- `landing-tool`: A landing page for a developer or work tool that opens with the tool working, then shows how to set it up, what it checks and how it compares. Drawn for Pista.

**Learning pages**
- `course-page`: The page of one course: what you will be able to build, the outline with how long it takes, and the first lesson open to try right there.
- `practice-page`: A list of problems with search and filters beside the problem that is open, with its editor and checks. On a phone it is one after the other.

**Phone pages**
- `phone-camera`: Takes one picture for one purpose: explains, asks for the camera, then retake or use. Works with the real camera of a browser.
  - PhoneCamera: title, reason?, hint?, scene?, state?: 'ask'|'opening'|'live'|'taken'|'blocked'|'used', onUse?, onClose?
- `phone-detail`: One thing with its picture, facts and a choice of days. The action and its price stay at the bottom, under the thumb.
  - PhoneDetail: content?, days?: string[], sent?, onBack?, onAsk?
- `phone-onboarding`: Three first steps in which the person does the real thing. What they pick appears in the picture at the top and stays there.
  - PhoneOnboarding: content?, step?, plants?: string[], onDone?
- `phone-paywall`: What is free, what is paid, and the days on which money moves. Closing and staying free are as easy as paying.
  - PhonePaywall: content?, state?: 'offer'|'buying'|'declined'|'nothing-to-restore'|'bought', plan?, onBuy?, onRestore?, onClose?
- `phone-profile`: One person: who they are, their year in one figure with its months, and the latest. Your own page can be edited, others followed.
  - PhoneProfile: person: {name, place, about?, months: number[], sightings: {id, bird, place, when, first?}[], following?}, own?, onSave?, frame?
- `phone-screenshots`: A gallery that finds pictures by the words in them, with groups, related words and choosing many. The search box sits where the thumb is.
  - PhoneScreenshots: content?, state?: 'ready'|'loading'|'empty', search?, chosen?: string[], frame?
- `phone-search`: Recent words, results from the first letter and filters in a drawer. When filters hide everything it names the one to remove.
  - PhoneSearch: content?, search?, filters?, loading?, onBack?, onPick?, frame?

**Reading**
- `article-page`: A long article with its facts, a wide drawing, sections beside the text, code, a table, footnotes and two more to read.
- `changelog-page`: All releases of a product, newest first, with a picture for the ones that matter and a feed to follow.
- `docs-page`: One page of documentation: all pages on the left, text with code and options, sections on the right, search with Ctrl K.
- `lesson-page`: One lesson of a course with the outline and progress, a working model inside the text, and questions beside it.

**Shop**
- `shop-page`: A small shop that opens with one product you can buy straight away, then says what it believes in and shows the rest. The basket opens in a sheet. Drawn for Mango.
  - ShopPage: onCheckout?
  - CoatHook: finish?: 'raw'|'painted'|'zinc', ground?
  - CoatHookSide: height?

**Showcase**
- `case-study-page`: One project told through its decisions, each beside a picture that can be compared before and after.
- `open-source-page`: The front page of a repository: one line on what it does, the install command, and the tool working right there.
- `portfolio-page`: A personal site in two forms: PortfolioPage for work told in words, GamePortfolioPage for games and films that have to be seen.
  - HouseScene: label?
  - HallScene: label?
  - StairScene: label?
  - TracksScene: label?
  - BoatScene: label?
- `resume-page`: A résumé on the web that prints cleanly on one A4 page, black on white in every theme.

**Sign in**
- `sign-in-page`: The form beside one plain sentence, with something useful to read without an account underneath. Filled in for a rehearsal room booker.

**System**
- `not-found-page`: A whole 404 page with a drawing, the page that was probably meant, and a way to report the link.
  - NotFoundPage: path?

### Hooks

**Hooks**
- `use-box`: The width, height and corner radius of an element, kept up to date.
- `use-gamepad`: Turns gamepad buttons and the left stick into up, down, left, right, confirm, back and menu.
- `use-hotkeys`: Single keys, combinations and two keys after each other such as G then I. Quiet while someone types or a dialog is open.
- `use-now`: The time now, kept up to date, and nothing until the page is in the reader's own browser. Keeps Next and Astro pages free of hydration errors.
- `use-theme`: Light, dark or system mode and the theme name, saved, and shared between components and tabs.

### Helpers

**App flows**
- `csv`: Reads and writes CSV text, and hands the person a text file.

**Helpers**
- `app-link`: Makes every part open pages with your router, so the page does not reload. Without a provider the links are normal links.
  - LinkProvider: component?, navigate?
- `button-variants`: The class names of Button, for links that look like buttons in server files and in Astro.
- `chart-base`: What the hand-drawn charts share: figure with table and empty state, one tab stop with arrow keys, axes and readout.
  - ChartFigure: label, table?: {head: string[], rows}, empty?
  - ChartPlot: label, count, at, onAt, say, start?
  - ChartAxes: xTicks: {at, text}[], yTicks: {at, text}[], height
  - ChartReadout: x, y, title, rows: {name, value, color?}[], note?
  - ChartDot: x, y, color?
- `cn`: Joins class names, later ones win. Knows Kulfi UI's own utilities.
- `illustration`: The frame and the rules of the illustration set: line weight, one brand plate that slips by 4 units, and a pale ground.
  - Illustration: title?, ground, plate
- `money`: Writes a price the way its country does, and adds amounts up in whole cents so that no sum is a cent off.
- `motion`: Shared easings, springs, enter and exit timings, and a capped stagger for Motion.
- `run-code`: Runs JavaScript a person typed against example cases, in a worker with a time limit, and answers in sentences.
- `scene`: The wide sheet of the illustration set, 3 to 1, with the same lines, colour and slip.
  - Scene: title?, plate
- `surface`: What all backgrounds share: colour roles, calm sides for text, and random numbers that repeat for the same seed.
- `theme-script`: One line of script for the head that sets light or dark before the first paint.
- `unwired`: The sentence a form shows when its handler was left out. Names the missing prop in development and never claims success.

**Overlays**
- `menu-styles`: Class names shared by the dropdown and context menus.
<!-- parts:end -->

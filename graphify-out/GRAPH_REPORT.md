# Graph Report - myverein-mobile  (2026-12-30)

## Corpus Check
- 543 files · ~317,356 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 4, .example 1, .conf 1)

## Summary
- 3392 nodes · 12400 edges · 171 communities (130 shown, 41 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 101 edges (avg confidence: 0.85)
- Token cost: 478,208 input · 0 output

## Graph Freshness
- Built from commit: `952a425f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- pushLogic.ts
- api.ts
- apiErrorMessage
- LanguageContext Provider
- Repo Orchestration Workflow
- SessionsSection
- lucide-react-native
- react-native
- formSchema.ts
- MemberCardView.tsx
- BallotDetailView.tsx
- Guest mode gating rationale (CLAUDE.md)
- EventSheet.tsx
- EventParticipation.tsx
- CreateClubScreen.tsx
- App.tsx Root Component
- ApplicationReviewSheet.tsx
- SetupChecklist.tsx
- ward.ts
- PaletteProvider.tsx
- LanguageProvider
- ApiError
- TermineTab.tsx
- outreach.ts
- FormRenderer.tsx
- OrteTab.tsx
- AuthProvider.tsx
- readWithMigration
- today.render.test.tsx
- Better Auth Mobile Template
- credentials.ts
- ActiveClubProvider.tsx
- media.ts
- usePrivacyCenter.ts
- ErrorBoundary.tsx
- useOwnMembership
- react-native-keyboard-controller dependency
- react
- HelpersSheet.tsx
- MemberCustomFields.tsx
- today.ts
- LoginSignupTranslation.ts
- MyApplicationsStatus.tsx
- useThemeColors
- NativeWind
- react-native-keyboard-controller
- _template_better-auth-backend
- Website globals.css theme variables
- ConfirmationModal
- CalendarManageSheet.tsx
- TimeSheet.tsx
- README testing and CI section
- Logo Component (RN)
- notification.welcome.* keys
- Navbar
- LPJ ITS App Icon
- MehrScreen.tsx
- MaterialTab.tsx
- ConfirmationInputModal
- SetupPinModal
- SettingsDropdownOption
- SettingsSwitchOption
- dependencies
- Button
- Android Icon Background (Adaptive Icon Layer)
- Android Adaptive Icon Foreground
- Android Icon Monochrome (Adaptive Icon Layer)
- Better-Auth Mobile Favicon (LPJ ITS)
- ExitRequestSection
- ProfilTab.tsx
- ProfileModulesScreen.tsx
- NAV_ITEMS array
- SettingsScreen component
- useLanguage hook
- AcknowledgementDetailView.tsx
- MembersTab.tsx
- _template_website-view-only
- _template_website-view-only
- appLockStorage
- AsyncStorage
- REGION_ALIASES map
- useAvailabilityHints.ts
- RidesSheet.tsx
- attendance.ts
- Navbar.tsx
- FormSheet
- DateTimeField
- package.json
- documents.ts
- useEvents.ts
- Orchestration
- shared.tsx
- AppNavigator.tsx
- EventActions.tsx
- check-i18n.cjs
- CalendarFeedsSheet.tsx
- useScopedResource
- Markdown.tsx
- ClubLinkForm.tsx
- devDependencies
- MemberDetailSheet.tsx
- IntroModal.test.tsx
- memberPhoto.ts
- RequestConfirmationCard.tsx
- AttendanceSheet.tsx
- WriteTouchable
- ClubLinksSection
- useDocuments.ts
- supportedLanguageIds
- ExternalAccessProvider.tsx
- JoinClubScreen
- useConsents.ts
- clubDeletion.ts
- App.tsx
- ci.yml
- TeamHoursSheet.tsx
- Language type
- resolutionCorrection.ts
- Theming (Light/Dark + Status Bars)
- AppNavigator
- nativewind
- useMeetingDetail.ts
- useNotifications / useNotificationMutations hooks
- AppNavigator component
- ChildrenCustomFields.tsx
- supportedLanguages.ts
- useClubInbox.ts
- eventDays.ts
- PaletteProvider
- LegalTranslation Module
- AppLockScreen
- scripts
- compilerOptions
- assemblyScreens.render.test.tsx
- ConsentsSection
- useNotificationPreferences.ts
- AuthProvider
- eslint.config.mjs
- withOptionalHardwareFeatures.js
- kalenderCommand.ts
- Guest mode
- EventsTranslation.ts
- Adding a new API request
- AssemblyTranslation.ts
- DocumentsTranslation.ts
- GeneralTranslation.ts
- useNotificationText
- NotificationTranslation.ts
- OutreachTranslation.ts
- PageLayoutTranslation.ts
- PrivacyTranslation.ts
- StandorteTranslation.ts
- TreffenTranslation.ts
- createSerialQueue
- memoryStore
- typography.ts
- Architecture
- Getting started
- jest
- NativeWind actually wired up (design decision)
- nativewind-env.d.ts
- expo-web-browser@~57.0.2
- react-native-qrcode-svg
- apiFetch() wrapper
- README: adding a new API request
- tailwind.config.js theme.extend.colors

## God Nodes (most connected - your core abstractions)
1. `useLanguage hook` - 377 edges
2. `react` - 298 edges
3. `useThemeColors()` - 257 edges
4. `react-native` - 206 edges
5. `apiFetch()` - 157 edges
6. `Button()` - 124 edges
7. `apiErrorMessage()` - 121 edges
8. `lucide-react-native` - 89 edges
9. `ApiError` - 88 edges
10. `Surface()` - 86 edges

## Surprising Connections (you probably didn't know these)
- `rn-reviewer Subagent` --semantically_similar_to--> `CI Workflow`  [INFERRED] [semantically similar]
  .claude/agents/rn-reviewer.md → .github/workflows/ci.yml
- `RequireAuth` --rationale_for--> `Guest-first navigation (design decision)`  [EXTRACTED]
  src/auth/RequireAuth.tsx → README.md
- `LanguageProvider` --references--> `ADR-010 (app.json as Canonical Identity File)`  [EXTRACTED]
  src/contexts/translation/LanguageContext.tsx → README.md
- `NotificationsScreen` --conceptually_related_to--> `Guest-first navigation pattern`  [EXTRACTED]
  src/screens/NotificationsScreen.tsx → README.md
- `RequireAuth` --references--> `CLAUDE.md guest mode conventions`  [EXTRACTED]
  src/auth/RequireAuth.tsx → CLAUDE.md

## Import Cycles
- 2-file cycle: `src/lib/api.ts -> src/lib/clubWriteGuard.ts -> src/lib/api.ts`

## Hyperedges (group relationships)
- **Android Adaptive Icon (background/foreground/monochrome layers)** — asset_android_icon_background, asset_android_icon_foreground, asset_android_icon_monochrome [INFERRED 0.85]
- **LPJ IT-Solutions Mark Across App Surfaces** — asset_icon, asset_splash_icon, asset_favicon [INFERRED 0.85]
- **Mobile Dev Orchestration Subagents** — rnuidev_agent, rnstatenavdev_agent, rnreviewer_agent [EXTRACTED 1.00]

## Communities (171 total, 41 thin omitted)

### Community 0 - "pushLogic.ts"
Cohesion: 0.06
Nodes (77): expo-notifications, PushDeepLinkRouter(), ANDROID_CHANNELS, AnnouncementLookup, CalendarTabHint, decidePushNavigation(), environmentLimit(), isPushTargetStale() (+69 more)

### Community 1 - "api.ts"
Cohesion: 0.04
Nodes (48): @testing-library/react-native, apiFetchMock, event, trainer, apiFetchMock, apiFetchMock, LINKS, apiFetchMock (+40 more)

### Community 2 - "apiErrorMessage"
Cohesion: 0.07
Nodes (33): AuthProvider.changePassword, AuthProvider.deleteAccount, AuthProvider.disableTwoFactor, AuthProvider.enableTwoFactor, AuthProvider.scheduleSessionRefetch (internal), AuthProvider.signIn, AuthProvider.verifyTwoFactor, joinOnline() (+25 more)

### Community 3 - "LanguageContext Provider"
Cohesion: 0.22
Nodes (13): config, VerifyPinModal, ComponentTranslation Module, GeneralTranslation Module, LanguageContext Provider, LoginSignupTranslation Module, ModalTranslation Module, PageLayoutTranslation Module (+5 more)

### Community 4 - "Repo Orchestration Workflow"
Cohesion: 0.18
Nodes (10): CI Workflow, Orchestration Workflow, graphify, rn-reviewer subagent, rn-state-nav-dev subagent, rn-ui-dev subagent, Testing and CI, rn-reviewer Subagent (+2 more)

### Community 5 - "SessionsSection"
Cohesion: 0.13
Nodes (16): Guest-first navigation pattern, authClient (Better Auth client instance), AuthProvider.listSessions, AuthProvider.revokeSession, AuthProvider.updateProfile, IntroModal, DebugSection, ProfileSection (+8 more)

### Community 6 - "lucide-react-native"
Cohesion: 0.08
Nodes (53): lucide-react-native, BallotListView(), OUTCOME_TONE, Row(), ArchiveBrowser(), Props, ChipSelector(), DocumentRow() (+45 more)

### Community 7 - "react-native"
Cohesion: 0.06
Nodes (51): react-native, Chip, Action(), WardContactsSection(), AbsenceSection(), day(), period(), AbsenceSheet() (+43 more)

### Community 8 - "formSchema.ts"
Cohesion: 0.07
Nodes (69): handleSubmit(), AUTOSAVE_DELAY_MS, PickedPhoto, SaveOutcome, SaveState, apiFetchMock, useFormSubmission(), createDraft() (+61 more)

### Community 9 - "MemberCardView.tsx"
Cohesion: 0.07
Nodes (56): Props, MemberCardPanel(), Initials(), LocalPhoto(), MemberCardView(), monogram(), Notice(), Props (+48 more)

### Community 10 - "BallotDetailView.tsx"
Cohesion: 0.06
Nodes (53): BallotDetailView(), Election(), ElectionData, FAILURE_KEY, OptionRow(), PHASE_TONE, Props, Result() (+45 more)

### Community 11 - "Guest mode gating rationale (CLAUDE.md)"
Cohesion: 0.26
Nodes (9): DashboardScreen, HomeScreen, LoginScreen, NotificationsScreen, RequireAuth, SettingsScreen, useRequireAuth, NotificationCard (+1 more)

### Community 12 - "EventSheet.tsx"
Cohesion: 0.08
Nodes (50): ColorChip(), allDayStart(), atHour(), CancelPreviewCard(), EventSheet(), handleSave(), template(), validate() (+42 more)

### Community 13 - "EventParticipation.tsx"
Cohesion: 0.09
Nodes (38): Button(), EventParticipation(), GuestLinkCard(), create(), revoke(), run(), PartySizeStepper(), SubjectRegistration() (+30 more)

### Community 14 - "CreateClubScreen.tsx"
Cohesion: 0.08
Nodes (44): handleSubmit(), CLAIMED_ROLES, ClaimedRole, ClubRegistration, DOCUMENT_KINDS, DocumentKind, isEditableStatus(), LEGAL_FORMS (+36 more)

### Community 15 - "App.tsx Root Component"
Cohesion: 0.25
Nodes (9): App Root Component, App.tsx Root Component, LanguageContext Test Suite, package.json Dependency Manifest, KeyboardAwareScreen Component, Navbar Component, PaletteCustomEditor Component, languagePreferenceStorage Module (+1 more)

### Community 16 - "ApplicationReviewSheet.tsx"
Cohesion: 0.09
Nodes (44): ApplicationReviewSheet(), decide(), showImage(), DecisionOutcome, formatDateTime(), formatDay(), Hint(), Props (+36 more)

### Community 17 - "SetupChecklist.tsx"
Cohesion: 0.09
Nodes (41): ProgressBar(), SetupChecklist(), acknowledge(), hide(), run(), StepRow(), StepRowProps, setupAnswer() (+33 more)

### Community 18 - "ward.ts"
Cohesion: 0.08
Nodes (35): Button(), WardEventsSection(), answer(), Props, WardSwitcher(), confirmWithdraw(), submit(), changeStart() (+27 more)

### Community 19 - "PaletteProvider.tsx"
Cohesion: 0.08
Nodes (41): AnchorKey, Mode, PaletteCustomEditor(), commitColor(), PaletteCustomEditorProps, toOpaqueHex(), blend(), channel() (+33 more)

### Community 20 - "LanguageProvider"
Cohesion: 0.06
Nodes (30): ClubDeletionScheduledContext, setup(), wrap(), wrap(), wrap(), wrap(), LanguageProvider, wrapper() (+22 more)

### Community 21 - "ApiError"
Cohesion: 0.07
Nodes (21): KEY_ELIGIBLE_STATUSES, keyErrorKey(), application, mockReview, apiFetchMock, apiFetchMock, pageOf(), row() (+13 more)

### Community 22 - "TermineTab.tsx"
Cohesion: 0.07
Nodes (31): Props, Props, EventSheetTarget, formatTimeRange(), ParticipationLine(), Props, RsvpControl(), RsvpProps (+23 more)

### Community 23 - "outreach.ts"
Cohesion: 0.09
Nodes (35): Props, ContactLine(), ClubSearchPhase, useClubSearch(), unwrapList(), AssignmentPhase, assignmentPhase(), canSearchClubs() (+27 more)

### Community 24 - "FormRenderer.tsx"
Cohesion: 0.10
Nodes (33): CheckBox(), CredentialField(), FieldShell(), FormRenderer(), renderField(), FormRendererHandle, FormRendererProps, inputClass() (+25 more)

### Community 25 - "OrteTab.tsx"
Cohesion: 0.11
Nodes (29): Input(), LinkForm(), LocationForm(), useDeleteConfirm(), WifiForm(), InfoLine(), LocationCard(), LocationDetail() (+21 more)

### Community 26 - "AuthProvider.tsx"
Cohesion: 0.11
Nodes (22): useRequireAuth Hook, App Lock PIN Storage (SecureStore), Better Auth Client Instance, AuthClient, backendUrl, websiteUrl, AuthContext, AuthContextType (+14 more)

### Community 27 - "readWithMigration"
Cohesion: 0.11
Nodes (33): clearAppLockPin(), setAppLockPin(), clearStoredActiveClubId(), getStoredActiveClubId(), setStoredActiveClubId(), getStoredApplyClubSlug(), setStoredApplyClubSlug(), setLanguage() (+25 more)

### Community 28 - "today.render.test.tsx"
Cohesion: 0.09
Nodes (36): ACKABLE, ALL_REQUIRED_CUSTOM, api, Probe(), REQUIRED_OPTIONAL, bump(), ClubSetupStatus, emit() (+28 more)

### Community 29 - "Better Auth Mobile Template"
Cohesion: 0.08
Nodes (26): ADR-009 (RTL/Arabic Future Scope), ADR-010 (app.json as Canonical Identity File), _template_better-auth-backend, _template_website-view-only, _template_better-auth-website, Adding a new popup, Better Auth Mobile Template, code:ts (const insets = useSafeAreaInsets();) (+18 more)

### Community 30 - "credentials.ts"
Cohesion: 0.10
Nodes (32): ExpiryBadge(), formatCredentialDate(), Chip(), CredentialOverview(), formatDate(), OverviewFailure, useCredentialOverview(), CredentialOverviewField (+24 more)

### Community 31 - "ActiveClubProvider.tsx"
Cohesion: 0.11
Nodes (34): ActiveClubContext, ActiveClubContextValue, ActiveClubProvider(), MyClub, buildQuery(), ClubMemberCategory, ClubMemberDepartment, ClubMemberFilters (+26 more)

### Community 32 - "media.ts"
Cohesion: 0.11
Nodes (26): DocumentToOpen, clear, doc, download, share, useDocumentOpen(), apiErrorFromResponse(), assertClubWritable() (+18 more)

### Community 33 - "usePrivacyCenter.ts"
Cohesion: 0.13
Nodes (25): DataRightsSection(), confirmErasure(), SECTION_KEYS, DpaHintCard(), PrivacyCard(), ClubPrivacyNotice, clubQuery(), useClubPrivacyNotice() (+17 more)

### Community 34 - "ErrorBoundary.tsx"
Cohesion: 0.17
Nodes (9): expo-localization, isSupportedLanguage(), detectSystemLanguage(), REGION_ALIASES, ErrorBoundary, ErrorBoundaryProps, ErrorBoundaryState, TEXTS (+1 more)

### Community 35 - "useOwnMembership"
Cohesion: 0.15
Nodes (31): react-native-safe-area-context, @react-navigation/native-stack, useActiveClub(), AssemblyDetailView(), Props, CheckInSection(), TermHint(), Badge() (+23 more)

### Community 36 - "react-native-keyboard-controller dependency"
Cohesion: 0.67
Nodes (3): babel-preset-expo reanimated/worklets auto-detection (re-enabled), react-native-keyboard-controller dependency, react-native-reanimated dependency

### Community 37 - "react"
Cohesion: 0.05
Nodes (65): App (root component), ADR-0010, react, AuthProvider.cancelTwoFactor, AuthProvider.resendVerificationEmail, AuthProvider.signUp, KeyboardAwareScreen, KeyboardAwareScreenProps (+57 more)

### Community 38 - "HelpersSheet.tsx"
Cohesion: 0.13
Nodes (27): HelpersSheet(), act(), renderShift(), LinkButton(), timeRange(), TONE, useEventHelpers(), DETAIL_KEYS (+19 more)

### Community 39 - "MemberCustomFields.tsx"
Cohesion: 0.15
Nodes (27): MemberCustomFields(), handleSave(), Props, CustomFieldsStatus, FieldsResponse, useMemberCustomFields(), CredentialExpiry, credentialSummary() (+19 more)

### Community 40 - "today.ts"
Cohesion: 0.11
Nodes (23): Props, useClubSearch(), useToday(), body, Hero, pickHero(), event, asArray() (+15 more)

### Community 41 - "LoginSignupTranslation.ts"
Cohesion: 0.22
Nodes (7): translations merged table, LoginSignupTranslation table, Translation, ADR-0009, SettingsTranslation table, Translation, ADR-0009

### Community 42 - "MyApplicationsStatus.tsx"
Cohesion: 0.14
Nodes (26): clubLabel(), forWhom(), MyApplicationsStatus(), Props, ClubFormPhase, ClubFormState, useClubForm(), SubmittedResult (+18 more)

### Community 43 - "useThemeColors"
Cohesion: 0.07
Nodes (38): useNavigationTheme, AnswerList(), MeetingInvitees(), Props, ResolutionCorrection(), AgendaMinutes(), ErrorRetry(), MeetingDetail() (+30 more)

### Community 46 - "_template_better-auth-backend"
Cohesion: 0.67
Nodes (3): _template_better-auth-backend, _template_better-auth-mobile (this app), _template_better-auth-website

### Community 49 - "CalendarManageSheet.tsx"
Cohesion: 0.11
Nodes (25): Props, CalendarCard(), confirmDelete(), departmentName(), grantLabel(), run(), CalendarManageSheet(), handleCreate() (+17 more)

### Community 50 - "TimeSheet.tsx"
Cohesion: 0.16
Nodes (27): LinkButton(), Props, TimeSheet(), discard(), run(), saveEnd(), useTimeTracking(), canDeleteEntry() (+19 more)

### Community 56 - "MehrScreen.tsx"
Cohesion: 0.12
Nodes (23): useAuth hook, MyCardEntry(), MyDocumentsEntry(), useExternalAccess(), CLUB_START_ROUTES, GuardianStartRedirect(), useWardsContext(), useClubSetup() (+15 more)

### Community 57 - "MaterialTab.tsx"
Cohesion: 0.14
Nodes (27): ConditionChip(), DAMAGE_STATUSES, DAMAGE_TONES, DamageReportPhoto(), DamageReportRow(), InfoRow(), ItemCard(), LOAN_TONES (+19 more)

### Community 62 - "dependencies"
Cohesion: 0.07
Nodes (30): dependencies, expo-camera@~57.0.6, expo-constants@~57.0.10, expo-device@~57.0.1, expo-file-system@~57.0.7, expo-image-picker@~57.0.19, expo-localization@~57.0.2, expo-network@~57.0.1 (+22 more)

### Community 63 - "Button"
Cohesion: 0.14
Nodes (22): DEFAULT_ROW, Props, RowState, VerfuegbarkeitTab(), WEEKDAY_KEYS, PushNotice(), ActionSheet(), Banner() (+14 more)

### Community 68 - "ExitRequestSection"
Cohesion: 0.11
Nodes (23): ExitRequestSection(), closeSheet(), confirmWithdraw(), mapError(), noticeHint(), ExitAnswers(), ExitRequestsQueue(), handleDecision() (+15 more)

### Community 69 - "ProfilTab.tsx"
Cohesion: 0.10
Nodes (25): Draft, EMPTY_DRAFT, FieldErrors, NAME_FIELD_KEYS, ProfilTab(), handleSave(), textInput(), Props (+17 more)

### Community 70 - "ProfileModulesScreen.tsx"
Cohesion: 0.16
Nodes (24): CatalogData, CatalogFailure, useProfileModules(), EditableBy, VisibleTo, audienceKey(), canToggleModule(), CatalogGroup (+16 more)

### Community 72 - "SettingsScreen component"
Cohesion: 0.10
Nodes (15): AuthProvider.signOut, ConfirmationInputModal component, openURL(), Button, ConfirmationModal(), ConfirmationModalProps, SettingsDropdownOption(), openURL() (+7 more)

### Community 73 - "useLanguage hook"
Cohesion: 0.09
Nodes (49): ClubDocumentReader(), AcknowledgementsEntry(), ArchiveEntry(), CardCheckEntry(), NoClubChoices(), Props, ContactList(), Fact() (+41 more)

### Community 74 - "AcknowledgementDetailView.tsx"
Cohesion: 0.15
Nodes (23): AcknowledgementDetailView(), answer(), ask(), Props, STATUS_KEY, ACK_PAGE_SIZE, AcknowledgementDecision, AckPage (+15 more)

### Community 75 - "MembersTab.tsx"
Cohesion: 0.15
Nodes (17): ConnectionErrorScreen(), ConnectionErrorScreenProps, ConnectionStatus, DocsLink(), Props, FilterChip(), OfflineNotice(), MembersTab() (+9 more)

### Community 82 - "useAvailabilityHints.ts"
Cohesion: 0.15
Nodes (17): AvailabilityHints(), Props, apiFetchMock, mount(), props, HINT_DEBOUNCE_MS, Result, apiFetchMock (+9 more)

### Community 83 - "RidesSheet.tsx"
Cohesion: 0.16
Nodes (21): EMPTY_DRAFT, LinkButton(), RidesSheet(), renderRide(), run(), submitOffer(), createRideBody(), DETAIL_KEYS (+13 more)

### Community 84 - "attendance.ts"
Cohesion: 0.17
Nodes (22): AttendanceSyncProblem, detailsCode(), make(), mountLoaded(), useEventAttendance(), applyChange(), applyPending(), AttendanceCorrection (+14 more)

### Community 85 - "Navbar.tsx"
Cohesion: 0.15
Nodes (21): Navbar, TAB_BAR_HEIGHT, TAB_META, TabBar(), TabBarItem, TabBarProps, ExternalStartRedirect(), mockAccess (+13 more)

### Community 86 - "FormSheet"
Cohesion: 0.15
Nodes (20): eligibleKeyMembers(), holderName(), HistoryRow(), IssueKeySheet(), KeysSection(), nameOf(), ReturnKeySheet(), TextField() (+12 more)

### Community 87 - "DateTimeField"
Cohesion: 0.14
Nodes (20): handleAddException(), KINDS, Props, SheetBody(), Chip(), clampDate(), DateTimeField(), openPicker() (+12 more)

### Community 88 - "package.json"
Cohesion: 0.09
Nodes (22): better-auth@^1.7.7, @better-auth/expo@^1.7.7, expo-linking@~57.0.5, expo-system-ui@~57.0.2, react-dom@^19.2.3, react-native-reanimated@4.5.1, react-native-screens@~4.26.0, react-native-svg@15.15.4 (+14 more)

### Community 89 - "documents.ts"
Cohesion: 0.15
Nodes (19): openGenerated(), run(), share(), acknowledgementDocumentPath(), archiveDownloadPath(), ArchiveFolder, CardPdfLayout, cardPdfPath() (+11 more)

### Community 90 - "useEvents.ts"
Cohesion: 0.15
Nodes (19): MeetingManageSection(), changeStatus(), confirmDelete(), run(), EventRange, SeriesChange, SeriesRemoval, useEventMutations() (+11 more)

### Community 91 - "Orchestration"
Cohesion: 0.29
Nodes (6): Available subagents in this repo, code:tsx (<RequireAuth>), code:tsx (const { requireAuth } = useRequireAuth();), Graphify, Guest mode, Orchestration

### Community 92 - "shared.tsx"
Cohesion: 0.17
Nodes (19): InventoryItemForm(), handleDelete(), handleSubmit(), Props, handleSubmit(), centsToEuroInput(), parseCoordinate(), parseEuroToCents() (+11 more)

### Community 93 - "AppNavigator.tsx"
Cohesion: 0.16
Nodes (14): @react-navigation/native, RequireAuth, RequireAuthProps, ImprintScreen(), LegalDocumentLayout(), ADR-0009, PrivacyPolicyScreen(), TermsOfServiceScreen() (+6 more)

### Community 97 - "EventActions.tsx"
Cohesion: 0.16
Nodes (18): ActionButton(), EventActions(), EventSubSheetKind, HelpersAction(), RidesAction(), useEventRides(), BOARD, canOnEvent() (+10 more)

### Community 98 - "check-i18n.cjs"
Cohesion: 0.10
Nodes (16): cache, errors, fs, info, load(), loadModule(), merged, missingOther (+8 more)

### Community 99 - "CalendarFeedsSheet.tsx"
Cohesion: 0.21
Nodes (15): ActionButton(), CalendarFeedsSheet(), create(), revoke(), rotate(), run(), NewLinkCard(), useCalendarFeeds() (+7 more)

### Community 100 - "useScopedResource"
Cohesion: 0.17
Nodes (16): Props, Absence, AbsenceKind, AbsenceSubject, basePath(), ClubAbsence, itemPath(), useAbsences() (+8 more)

### Community 101 - "Markdown.tsx"
Cohesion: 0.19
Nodes (17): BlockView(), columnWidths(), HEADING_CLASS, Markdown(), plainLength(), renderInline(), TableView(), cell() (+9 more)

### Community 102 - "ClubLinkForm.tsx"
Cohesion: 0.21
Nodes (17): ClubLinkForm(), handleDelete(), handleSubmit(), run(), Props, ClubLinkInput, parseLinks(), useClubLinks() (+9 more)

### Community 103 - "devDependencies"
Cohesion: 0.10
Nodes (20): devDependencies, babel-preset-expo@^57.0.4, jest@^29.7.0, jest-expo@~57.0.4, @react-native/jest-preset@0.86.2, tailwindcss@^3.4.19, test-renderer@^1.2.0, @testing-library/react-native@^14.0.1 (+12 more)

### Community 104 - "MemberDetailSheet.tsx"
Cohesion: 0.21
Nodes (16): Props, initialsOf(), MemberAvatar(), Props, categoryLabel(), formatDay(), Heading(), MemberDetailSheet() (+8 more)

### Community 105 - "IntroModal.test.tsx"
Cohesion: 0.26
Nodes (13): tabBarClearance(), AcceptTosModal(), hasAcceptedTos(), setTosAccepted(), FirstRunGate(), maybeShowIntro(), IntroModal(), OPTIONAL (+5 more)

### Community 106 - "memberPhoto.ts"
Cohesion: 0.19
Nodes (14): expo-image-picker, handleSubmitDamage(), Options, Translate, useImageUpload(), ALLOWED_TYPES, Translate, useMemberPhoto() (+6 more)

### Community 107 - "RequestConfirmationCard.tsx"
Cohesion: 0.19
Nodes (12): Props, GenerationOutcome, newIdempotencyKey(), sleep(), useDocumentGeneration(), useGenerationTemplates(), GenerationJob, GenerationTemplate (+4 more)

### Community 108 - "AttendanceSheet.tsx"
Cohesion: 0.16
Nodes (11): AttendanceSheet(), Badge(), EntryRow(), STATUS_STYLE, StatusButtons(), ATTENDANCE_REASON_MAX, ATTENDANCE_STATUSES, GUEST_NAME_MAX (+3 more)

### Community 109 - "WriteTouchable"
Cohesion: 0.24
Nodes (13): Check(), MeetingAttendance(), edit(), handleSave(), WriteTouchable(), applyAttendanceEdit(), ATTENDANCE_DEFAULTS, AttendanceEdit (+5 more)

### Community 110 - "ClubLinksSection"
Cohesion: 0.15
Nodes (13): LinkRow(), WifiCard(), IconButton(), ClubLinksSection(), move(), open(), MoveButton(), SectionHeader() (+5 more)

### Community 111 - "useDocuments.ts"
Cohesion: 0.16
Nodes (10): Props, ARCHIVE_PAGE_SIZE, ArchiveDocument, ArchivePage, MemberDocumentsSubject, PersonalDocument, apiFetchMock, useArchiveDocuments() (+2 more)

### Community 112 - "supportedLanguageIds"
Cohesion: 0.14
Nodes (10): authored, FormsTranslation, Translation, supportedLanguageIds, authored, Translation, VereinTranslation, authored (+2 more)

### Community 113 - "ExternalAccessProvider.tsx"
Cohesion: 0.21
Nodes (12): ExternalAccessContext, ExternalAccessProvider(), ExternalAccessValue, FALLBACK, apiFetchMock, wrapper(), ExternalMe, ExternalRole (+4 more)

### Community 114 - "JoinClubScreen"
Cohesion: 0.15
Nodes (7): childWarningKey(), JoinClubScreen(), confirmWithdraw(), doWithdraw(), handleLoad(), handleSubmitted(), openClub()

### Community 115 - "useConsents.ts"
Cohesion: 0.18
Nodes (11): Props, ConsentResult, ConsentsData, ConsentState, ConsentSubject, ConsentView, apiFetchMock, self (+3 more)

### Community 116 - "clubDeletion.ts"
Cohesion: 0.23
Nodes (11): useClubDeletion(), cancelErrorKey(), ClubDeletionOrigin, ClubDeletionState, ClubDeletionStatus, deletionPendingDate(), isClubDeletionPendingError(), isoOrNull() (+3 more)

### Community 117 - "App.tsx"
Cohesion: 0.18
Nodes (10): App(), expo-navigation-bar@~57.0.2, expo-status-bar@~57.0.1, react-native-gesture-handler@~2.32.0, react-native-keyboard-controller@1.21.9, expo-navigation-bar, expo-status-bar, react-native-gesture-handler (+2 more)

### Community 118 - "ci.yml"
Cohesion: 0.15
Nodes (12): jobs, mobile, runs-on, steps, name, on, run, uses (+4 more)

### Community 119 - "TeamHoursSheet.tsx"
Cohesion: 0.32
Nodes (9): MonthSwitch(), Props, MyHoursSheet(), Props, Props, TeamHoursSheet(), formatDuration(), formatEuro() (+1 more)

### Community 120 - "Language type"
Cohesion: 0.15
Nodes (10): ComponentTranslation, Translation, ADR-0009, authored, KalenderTranslation, Translation, LanguageContextType, NavigationTranslation (+2 more)

### Community 121 - "resolutionCorrection.ts"
Cohesion: 0.23
Nodes (11): buildResolutionCorrection(), count(), isValidVoteCount(), MAX_VOTES, ResolutionCorrectionBody, ResolutionDraft, ResolutionDraftError, ResolutionFields (+3 more)

### Community 122 - "Theming (Light/Dark + Status Bars)"
Cohesion: 0.18
Nodes (9): ADR-008 (No WCAG Contrast Enforcement), Android Adaptive Icon — Background Layer, Android Adaptive Icon — Foreground Layer, Android Adaptive Icon — Monochrome Layer, Favicon, App Icon, Splash Icon, facebook/react-native#56034 (+1 more)

### Community 123 - "AppNavigator"
Cohesion: 0.29
Nodes (7): AppLockGate, AppNavigator, RequireAuth, Dashboard Screen, Home Screen, useRequireAuth, _template_mobile-view-only

### Community 124 - "nativewind"
Cohesion: 0.18
Nodes (8): config, { getDefaultConfig }, { withNativeWind }, expo@^57.0.12, nativewind@^4.2.1, expo, nativewind, ADR-0008

### Community 125 - "useMeetingDetail.ts"
Cohesion: 0.25
Nodes (10): Props, Props, AttendanceEntry, AttendanceRow, DetailData, MeetingInvitee, MeetingResolution, OverlapCandidate (+2 more)

### Community 126 - "useNotifications / useNotificationMutations hooks"
Cohesion: 0.22
Nodes (10): apiFetch hook convention, apiFetch<T>, authClient (Better Auth Expo client), _template_better-auth-backend, Better Auth Mobile Template, _template_better-auth-website, useNotifications / useNotificationMutations hooks, ADR-0006 (+2 more)

### Community 127 - "AppNavigator component"
Cohesion: 0.27
Nodes (5): CLAUDE.md guest mode conventions, README architecture overview, checkBackendHealth(), AppNavigator component, handleRetryConnection()

### Community 128 - "ChildrenCustomFields.tsx"
Cohesion: 0.36
Nodes (6): ChildCard(), ChildrenCustomFields(), mockRenders, childName(), MyChild, useMyChildren()

### Community 129 - "supportedLanguages.ts"
Cohesion: 0.20
Nodes (7): MitteilungenTranslation, Translation, ModalTranslation, Translation, ADR-0009, supportedLanguages, ADR-0009

### Community 130 - "useClubInbox.ts"
Cohesion: 0.24
Nodes (7): INBOX_PAGE_SIZE, InboxMessage, listeners, notifyInboxChanged(), apiFetchMock, ADR-0006, useClubInbox()

### Community 131 - "eventDays.ts"
Cohesion: 0.40
Nodes (7): allDayRange(), dayKey(), eventDayKeys(), EventSpan, formatEventRange(), isMultiDay(), startOfDay()

### Community 132 - "PaletteProvider"
Cohesion: 0.22
Nodes (7): appSettingsStorage.ts (sibling module), PaletteProvider, palettes.ts Module, palettes registry, paletteStorage persistence, themePreferenceStorage.ts (sibling module), tailwind.config.js Theme Tokens

### Community 133 - "LegalTranslation Module"
Cohesion: 0.25
Nodes (8): LegalTranslation Module, supportedLanguages registry, AcceptTosModal, ImprintScreen, LegalDocumentLayout, PrivacyPolicyScreen, TermsOfServiceScreen, tosAcceptanceStorage

### Community 134 - "AppLockScreen"
Cohesion: 0.31
Nodes (6): getAppLockPin(), AppLockGate, AppLockGateProps, AppLockScreen(), handleChangeText(), press()

### Community 135 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, android, check:i18n, ios, lint, start, test, typecheck (+1 more)

### Community 136 - "compilerOptions"
Cohesion: 0.22
Nodes (8): expo/tsconfig.base, compilerOptions, baseUrl, ignoreDeprecations, paths, strict, types, extends

### Community 137 - "assemblyScreens.render.test.tsx"
Cohesion: 0.22
Nodes (7): apiFetchMock, card, meeting, mockClubState, Mode, nav, screens

### Community 138 - "ConsentsSection"
Cohesion: 0.39
Nodes (5): ConsentsSection(), confirmRevoke(), run(), consentActions(), consentBadgeKey()

### Community 139 - "useNotificationPreferences.ts"
Cohesion: 0.32
Nodes (5): NotificationPreferences, PreferenceCategory, PreferenceChannel, apiFetchMock, useNotificationPreferences()

### Community 140 - "AuthProvider"
Cohesion: 0.29
Nodes (6): AppLockGate, AppNavigator, AuthProvider, expo-secure-store, NavigationContainer, twoFactor() backend plugin

### Community 141 - "eslint.config.mjs"
Cohesion: 0.33
Nodes (5): eslintConfig, eslint@^9.39.5, eslint-config-expo@^57.0.0, eslint, eslint-config-expo

### Community 142 - "withOptionalHardwareFeatures.js"
Cohesion: 0.33
Nodes (3): { withAppBuildGradle }, OPTIONAL_FEATURES, { withAndroidManifest }

### Community 143 - "kalenderCommand.ts"
Cohesion: 0.40
Nodes (4): KalenderCommandKind, PendingCommand, queueCommand(), run()

### Community 144 - "Guest mode"
Cohesion: 0.40
Nodes (5): Adding a protected screen, code:tsx (<RequireAuth>), code:tsx (const { requireAuth } = useRequireAuth();), code:tsx (<RootStack.Screen name="Billing">), Guest mode

### Community 146 - "Adding a new API request"
Cohesion: 0.50
Nodes (4): Adding a new API request, code:ts (apiFetch<{ data: Profile }>('/profile/me');), code:ts (export function useWidgets() {), code:ts (export function useWidgetMutations() {)

### Community 149 - "GeneralTranslation.ts"
Cohesion: 0.50
Nodes (3): GeneralTranslation, Translation, ADR-0009

### Community 150 - "useNotificationText"
Cohesion: 0.67
Nodes (4): t() translation function, NotificationTranslation Module, NotificationItem type, useNotificationText()

### Community 151 - "NotificationTranslation.ts"
Cohesion: 0.50
Nodes (3): NotificationTranslation, Translation, ADR-0009

### Community 152 - "OutreachTranslation.ts"
Cohesion: 0.50
Nodes (3): authored, OutreachTranslation, Translation

### Community 153 - "PageLayoutTranslation.ts"
Cohesion: 0.50
Nodes (3): PageLayoutTranslation, Translation, ADR-0009

### Community 155 - "StandorteTranslation.ts"
Cohesion: 0.50
Nodes (3): authored, StandorteTranslation, Translation

### Community 156 - "TreffenTranslation.ts"
Cohesion: 0.50
Nodes (3): authored, Translation, TreffenTranslation

### Community 159 - "typography.ts"
Cohesion: 0.50
Nodes (3): tabular, tone, type

### Community 160 - "Architecture"
Cohesion: 0.67
Nodes (3): Architecture, code:mermaid (flowchart TD), code:block3 (src/)

### Community 161 - "Getting started"
Cohesion: 0.67
Nodes (3): code:block1 (npm install), Getting started, Scripts

### Community 162 - "jest"
Cohesion: 0.67
Nodes (3): jest, preset, testTimeout

## Ambiguous Edges - Review These
- `ErrorBoundary` → `AppNavigator Component`  [AMBIGUOUS]
  src/error/ErrorBoundary.tsx · relation: conceptually_related_to
- `PageLayoutTranslation Module` → `SettingsTranslation Module`  [AMBIGUOUS]
  src/contexts/translation/PageLayoutTranslation.ts · relation: shares_data_with
- `Guest Mode (Browse-First Navigation)` → `_template_better-auth-website`  [AMBIGUOUS]
  CLAUDE.md · relation: conceptually_related_to

## Knowledge Gaps
- **104 isolated node(s):** `ADR-0009`, `ADR-0009`, `ADR-0010`, `ADR-0009`, `ADR-0009` (+99 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 961 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **41 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `pushLogic.ts`, `api.ts`, `lucide-react-native`, `react-native`, `formSchema.ts`, `MemberCardView.tsx`, `BallotDetailView.tsx`, `EventSheet.tsx`, `EventParticipation.tsx`, `CreateClubScreen.tsx`, `ApplicationReviewSheet.tsx`, `SetupChecklist.tsx`, `ward.ts`, `PaletteProvider.tsx`, `LanguageProvider`, `ApiError`, `TermineTab.tsx`, `outreach.ts`, `FormRenderer.tsx`, `OrteTab.tsx`, `AuthProvider.tsx`, `today.render.test.tsx`, `credentials.ts`, `ActiveClubProvider.tsx`, `media.ts`, `usePrivacyCenter.ts`, `ErrorBoundary.tsx`, `useOwnMembership`, `HelpersSheet.tsx`, `MemberCustomFields.tsx`, `today.ts`, `MyApplicationsStatus.tsx`, `useThemeColors`, `CalendarManageSheet.tsx`, `TimeSheet.tsx`, `MehrScreen.tsx`, `MaterialTab.tsx`, `dependencies`, `Button`, `ExitRequestSection`, `ProfilTab.tsx`, `ProfileModulesScreen.tsx`, `SettingsScreen component`, `useLanguage hook`, `AcknowledgementDetailView.tsx`, `MembersTab.tsx`, `useAvailabilityHints.ts`, `RidesSheet.tsx`, `attendance.ts`, `Navbar.tsx`, `FormSheet`, `DateTimeField`, `package.json`, `useEvents.ts`, `shared.tsx`, `AppNavigator.tsx`, `EventActions.tsx`, `CalendarFeedsSheet.tsx`, `useScopedResource`, `Markdown.tsx`, `ClubLinkForm.tsx`, `MemberDetailSheet.tsx`, `IntroModal.test.tsx`, `memberPhoto.ts`, `RequestConfirmationCard.tsx`, `AttendanceSheet.tsx`, `WriteTouchable`, `useDocuments.ts`, `ExternalAccessProvider.tsx`, `useConsents.ts`, `clubDeletion.ts`, `App.tsx`, `TeamHoursSheet.tsx`, `useMeetingDetail.ts`, `useNotifications / useNotificationMutations hooks`, `ChildrenCustomFields.tsx`, `useClubInbox.ts`, `AppLockScreen`, `assemblyScreens.render.test.tsx`, `useNotificationPreferences.ts`?**
  _High betweenness centrality (0.168) - this node is a cross-community bridge._
- **What connects `ADR-0009`, `ADR-0009`, `ADR-0010` to the rest of the system?**
  _104 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `pushLogic.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06478578892371996 - nodes in this community are weakly interconnected._
- **Why does `useLanguage hook` connect `useLanguage hook` to `pushLogic.ts`, `apiErrorMessage`, `SessionsSection`, `lucide-react-native`, `react-native`, `formSchema.ts`, `MemberCardView.tsx`, `BallotDetailView.tsx`, `EventSheet.tsx`, `EventParticipation.tsx`, `CreateClubScreen.tsx`, `ApplicationReviewSheet.tsx`, `SetupChecklist.tsx`, `ward.ts`, `LanguageProvider`, `TermineTab.tsx`, `outreach.ts`, `FormRenderer.tsx`, `OrteTab.tsx`, `credentials.ts`, `usePrivacyCenter.ts`, `useOwnMembership`, `react`, `HelpersSheet.tsx`, `MemberCustomFields.tsx`, `MyApplicationsStatus.tsx`, `useThemeColors`, `CalendarManageSheet.tsx`, `TimeSheet.tsx`, `MehrScreen.tsx`, `MaterialTab.tsx`, `Button`, `ExitRequestSection`, `ProfilTab.tsx`, `ProfileModulesScreen.tsx`, `SettingsScreen component`, `AcknowledgementDetailView.tsx`, `MembersTab.tsx`, `useAvailabilityHints.ts`, `RidesSheet.tsx`, `Navbar.tsx`, `FormSheet`, `DateTimeField`, `useEvents.ts`, `shared.tsx`, `AppNavigator.tsx`, `EventActions.tsx`, `CalendarFeedsSheet.tsx`, `ClubLinkForm.tsx`, `MemberDetailSheet.tsx`, `IntroModal.test.tsx`, `RequestConfirmationCard.tsx`, `AttendanceSheet.tsx`, `WriteTouchable`, `ClubLinksSection`, `JoinClubScreen`, `TeamHoursSheet.tsx`, `AppLockScreen`, `ConsentsSection`, `useNotificationText`?**
  _High betweenness centrality (0.144) - this node is a cross-community bridge._
- **Should `api.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.03967168262653899 - nodes in this community are weakly interconnected._

### Low-confidence Hints
_AMBIGUOUS edges — the extractor was unsure. Verify before acting on these._

- **What is the exact relationship between `ErrorBoundary` and `AppNavigator Component`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._
- **What is the exact relationship between `PageLayoutTranslation Module` and `SettingsTranslation Module`?**
  _Edge tagged AMBIGUOUS (relation: shares_data_with) - confidence is low._
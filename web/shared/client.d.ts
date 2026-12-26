export type AdminWorkDto = {
  id: string;
  title: string;
  image_filename: null | string;
  image_path: null | string;
  image_center_y: number;
  raw_metadata: string;
  metadata: null | WorkMetadata;
  title_mappings: TitleMappingDto[];
  index: null | {
    record_count: number;
  };
  staffs: {
    task: string;
    name: string;
    personId: string;
    metadata: any;
  }[];
  casts: {
    role: string;
    name: string;
    personId: string;
    metadata: any;
  }[];
};
export type AuthResult = {
  sessionKey: string;
  expiryMs: null | number;
};
export type CategoryDto = {
  id: string;
  name: string;
};
export type CompanyDto = {
  id: string;
  name: string;
  works?: {
    id: string;
    title: string;
  }[];
  metadata: any;
};
export type DatePrecision = 'YEAR_MONTH' | 'DATE' | 'DATE_TIME';
export type PersonDto = {
  id: string;
  name: string;
  metadata: any;
  staffs?: PersonWorkDto[];
  casts?: PersonWorkDto[];
};
export type PersonWorkDto = {
  workId: string;
  workTitle: string;
  roleOrTask: string;
};
export type RatingSummary = {
  rating: number;
  recordCount: number;
};
export type Schedule = {
  date?: null | string;
  datePrecision?: null | DatePrecision;
  broadcasts?: null | string[];
};
export type SearchResultItem = {
  id: number;
  title: string;
  recordCount: number;
};
export type SourceType = 'MANGA' | 'ORIGINAL' | 'LIGHT_NOVEL' | 'GAME' | 'FOUR_KOMA' | 'VISUAL_NOVEL' | 'NOVEL';
export type StatusType = 'WATCHING' | 'FINISHED' | 'INTERESTED' | 'SUSPENDED';
export type TitleMappingDto = {
  id: string;
  title: string;
  record_count: number;
};
export type UnratedRecord = {
  id: string;
  title: string;
};
export type UserDto = {
  id: string;
  name: string;
  dateJoined: number;
  categories: null | CategoryDto[];
  recordCount: null | number;
  historyCount: null | number;
  isTwitterConnected: null | boolean;
};
export type UserSerializerOptions = {
  categories?: boolean;
  stats?: boolean;
  twitter?: boolean;
};
export type WorkMetadata = {
  version: number;
  title?: null | string;
  periods?: null | string[];
  studios?: null | string[];
  source?: null | SourceType;
  website?: null | string;
  namuRef?: null | string;
  jaWikipediaRef?: null | string;
  annId?: null | string;
  durationMinutes?: null | number;
  schedules?: null | { [key: string]: Schedule };
};

export interface Client<TOptions = any> {
  call(path: "/api/admin/auth/Login/authenticate", params: {
    username: string;
    password: string;
  }, options?: TOptions): Promise<{
    sessionKey: string;
    expiryMs: null | number;
  }>
  call(path: "/api/admin/v1/clearCache", params: {}, options?: TOptions): Promise<boolean>
  call(path: "/api/admin/v1/CompanyDetail/", params: {
    id: string;
  }, options?: TOptions): Promise<CompanyDto>
  call(path: "/api/admin/v1/CompanyDetail/rename", params: {
    id: string;
    name: string;
  }, options?: TOptions): Promise<CompanyDto>
  call(path: "/api/admin/v1/CompanyList/", params: {}, options?: TOptions): Promise<CompanyDto[]>
  call(path: "/api/admin/v1/CompanyMergeForm/merge", params: {
    id: string;
    otherCompanyId: string;
  }, options?: TOptions): Promise<CompanyDto>
  call(path: "/api/admin/v1/getCompanies", params: {}, options?: TOptions): Promise<CompanyDto[]>
  call(path: "/api/admin/v1/getCurrentUser", params: {}, options?: TOptions): Promise<UserDto>
  call(path: "/api/admin/v1/PersonDetail/", params: {
    id: string;
  }, options?: TOptions): Promise<PersonDto>
  call(path: "/api/admin/v1/PersonDetail/rename", params: {
    id: string;
    name: string;
  }, options?: TOptions): Promise<PersonDto>
  call(path: "/api/admin/v1/PersonList/", params: {
    page?: number;
  }, options?: TOptions): Promise<PersonDto[]>
  call(path: "/api/admin/v1/PersonListTransliterationCheck/", params: {
    period: string;
  }, options?: TOptions): Promise<{
    personId: string;
    name: string;
    recommendedTransliteration: null | string;
    count: number;
  }[]>
  call(path: "/api/admin/v1/PersonListTransliterationCheck/bulkRename", params: {
    id: string;
    name: string;
  }[], options?: TOptions): Promise<boolean>
  call(path: "/api/admin/v1/TitleAutosuggest/search", params: {
    query: string;
  }, options?: TOptions): Promise<SearchResultItem[]>
  call(path: "/api/admin/v1/WorkAddForm/createWork", params: {
    title: string;
    namuRef: null | string;
    period: null | string;
  }, options?: TOptions): Promise<AdminWorkDto>
  call(path: "/api/admin/v1/WorkDetail/", params: {
    id: string;
  }, options?: TOptions): Promise<AdminWorkDto>
  call(path: "/api/admin/v1/WorkDetail/addTitleMapping", params: {
    workId: string;
    title: string;
  }, options?: TOptions): Promise<AdminWorkDto>
  call(path: "/api/admin/v1/WorkDetail/crawlImage", params: {
    workId: string;
    options: {
      source: 'ann';
      annId: string;
    } | {
      source: 'url';
      url: string;
    };
  }, options?: TOptions): Promise<AdminWorkDto>
  call(path: "/api/admin/v1/WorkDetail/deleteTitleMapping", params: {
    workId: string;
    titleMappingId: string;
  }, options?: TOptions): Promise<boolean>
  call(path: "/api/admin/v1/WorkDetail/editMetadata", params: {
    workId: string;
    rawMetadata: string;
  }, options?: TOptions): Promise<AdminWorkDto>
  call(path: "/api/admin/v1/WorkDetail/importAnnMetadata", params: {
    workId: string;
    annId: string;
  }, options?: TOptions): Promise<AdminWorkDto>
  call(path: "/api/admin/v1/WorkDetail/setPrimaryTitle", params: {
    workId: string;
    primaryTitleMappingId: string;
  }, options?: TOptions): Promise<AdminWorkDto>
  call(path: "/api/admin/v1/WorkDetail/update", params: {
    workId: string;
    blacklisted?: boolean;
    imageCenterY?: number;
  }, options?: TOptions): Promise<AdminWorkDto>
  call(path: "/api/admin/v1/WorkImport/createWork", params: {
    title: string;
    metadata: WorkMetadata;
  }, options?: TOptions): Promise<AdminWorkDto>
  call(path: "/api/admin/v1/WorkList/", params: {
    orphans?: boolean;
    offset?: number;
  }, options?: TOptions): Promise<{
    id: string;
    title: string;
    record_count: number;
  }[]>
  call(path: "/api/admin/v1/WorkList/delete", params: {
    workId: string;
  }, options?: TOptions): Promise<boolean>
  call(path: "/api/admin/v1/WorkMergeForm/merge", params: {
    workId: string;
    otherWorkId: string;
    forceMerge: boolean;
  }, options?: TOptions): Promise<AdminWorkDto>
  call(path: "/api/internal/v1/session/migrate", params: {
    sessionKey?: string;
  }, options?: TOptions): Promise<{
    sessionKey: string;
    expiryMs: number;
  }>
  call(path: "/api/v5/getCurrentUser", params: {
    options?: UserSerializerOptions;
  }, options?: TOptions): Promise<UserDto>
  call(path: "/api/v5/LoginForm/authenticate", params: {
    username: string;
    password: string;
    persistent: boolean;
  }, options?: TOptions): Promise<AuthResult>
  call(path: "/api/v5/ManageRating/", params: {}, options?: TOptions): Promise<{
    ratingSummaries: RatingSummary[];
    unratedRecordCount: number;
  }>
  call(path: "/api/v5/ManageRating/getUnratedRecords", params: {
    cursor: null | string;
  }, options?: TOptions): Promise<{
    data: UnratedRecord[];
    nextCursor: null | string;
  }>
  call(path: "/api/v5/resolveSlug", params: {
    slug: string;
  }, options?: TOptions): Promise<{
    type: null | 'USER';
  }>
  call(path: "/api/v5/Settings/changePassword", params: {
    oldPassword: string;
    newPassword: string;
  }, options?: TOptions): Promise<{
    ok: boolean;
  }>
  call(path: "/api/v5/Settings/createBackup", params: {}, options?: TOptions): Promise<{
    downloadUrl: string;
  }>
  call(path: "/api/v5/Settings/disconnectTwitter", params: {}, options?: TOptions): Promise<{
    ok: boolean;
  }>
  call(path: "/api/v5/Signup/createAccount", params: {
    username: string;
    password1: string;
    password2: string;
  }, options?: TOptions): Promise<{
    authResult: AuthResult;
  }>
  call(path: "/api/v5/Typeahead/search", params: {
    query: string;
  }, options?: TOptions): Promise<SearchResultItem[]>
  call(path: "/api/v5/Typeahead/suggest", params: {
    query: string;
  }, options?: TOptions): Promise<SearchResultItem[]>
  call(path: "/api/v5/UserFeed/", params: {
    username: string;
  }, options?: TOptions): Promise<{
    user: UserDto;
    entries: {
      id: string;
      title: string;
      statusType: StatusType;
      status: string;
      comment: string;
      updatedAt: number;
    }[];
  }>
}
